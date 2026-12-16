package cn.tiecheng.atlas;

import android.util.JsonReader;
import android.util.JsonToken;
import android.util.JsonWriter;
import java.io.*;
import java.net.HttpURLConnection;
import java.net.URI;
import java.nio.ByteBuffer;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.*;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.zip.*;

/**
 * User-initiated download of the CC BY 4.0 Chinese Railway GTFS feed.
 * Trust only GitHub's release metadata for this repository. The payload is
 * verified before opening and no archive entry is ever extracted to disk.
 */
final class ScheduleUpdate10 {
    private static final String REPO="wensimehrp/chinese-railway-gtfs";
    private static final String API="https://api.github.com/repos/"+REPO+"/releases/";
    private static final String DOWNLOAD="https://github.com/"+REPO+"/releases/download/";
    private static final String FILE="output_gtfs.zip";
    private static final String[] TABLES={"feed_info.txt","calendar_dates.txt","trips.txt","stops.txt","stop_times.txt"};
    private static final int MAX_ZIP=165*1024*1024, MAX_TEXT=10000000;
    private static final AtomicBoolean busy=new AtomicBoolean();
    private volatile HttpURLConnection active;
    private volatile boolean closed;
    private long deadline;

    static void clearExpired(File cache){
        File[] old=cache.listFiles((dir,name)->name.matches("tc-gtfs-[0-9]+\\.tmp"));
        if(old!=null)for(File f:old)if(f.lastModified()<System.currentTimeMillis()-3600000L)f.delete();
    }
    void close(){
        closed=true;
        HttpURLConnection c=active;
        if(c!=null)new Thread(c::disconnect,"tc-gtfs-close").start();
    }
    void request(File cache,RailData10.Callback cb){
        if(closed||!busy.compareAndSet(false,true)){cb.reply("");return;}
        new Thread(()->{
            File temp=null;
            String result="";
            try{
                deadline=System.nanoTime()+TimeUnit.SECONDS.toNanos(260);
                Asset asset=latest();
                check();
                if(cache.getUsableSpace()<asset.size+8*1024*1024L)throw new IOException();
                temp=File.createTempFile("tc-gtfs-",".tmp",cache);
                download(asset,temp);
                check();
                result=tables(temp);
            }catch(Exception|OutOfMemoryError ignored){
                // The installed schedule is never modified by a failed update.
            }finally{
                if(temp!=null)temp.delete();
                busy.set(false);
            }
            if(!closed)cb.reply(result);
        },"tc-gtfs").start();
    }

    private void check()throws IOException{
        if(closed||Thread.currentThread().isInterrupted()||System.nanoTime()-deadline>0)throw new IOException();
    }
    private HttpURLConnection open(URI url,String accept)throws IOException{
        check();
        HttpURLConnection c=(HttpURLConnection)url.toURL().openConnection();
        c.setConnectTimeout(12000);c.setReadTimeout(20000);
        c.setUseCaches(false);c.setInstanceFollowRedirects(false);
        c.setRequestProperty("User-Agent","TiechengRailAtlas/0.10");
        c.setRequestProperty("Accept",accept);
        c.setRequestProperty("Accept-Encoding","identity");
        active=c;
        return c;
    }
    private Asset latest()throws IOException{
        HttpURLConnection c=open(URI.create(API+"latest"),"application/vnd.github+json");
        try{
            check();
            if(c.getResponseCode()!=200)throw new IOException();
            try(Reader r=new InputStreamReader(new RailData10.Limited(c.getInputStream(),deadline),StandardCharsets.UTF_8)){
                return metadata(r);
            }
        }finally{active=null;c.disconnect();}
    }
    static final class Asset {
        String url,name,digest;
        long size,id;
        boolean valid(String tag){
            return tag!=null&&tag.matches("gtfs-[0-9]{8}-[0-9]{6}")&&FILE.equals(name)&&
                (DOWNLOAD+tag+"/"+FILE).equals(url)&&id>0&&size>0&&size<MAX_ZIP&&
                digest!=null&&digest.matches("sha256:[a-f0-9]{64}");
        }
        boolean redirect(URI uri){
            return url.equals(uri.toString())||
                ("https".equals(uri.getScheme())&&"release-assets.githubusercontent.com".equals(uri.getRawAuthority())
                 &&uri.getRawPath().startsWith("/github-production-release-asset/")&&uri.getRawFragment()==null);
        }
    }
    static Asset metadata(Reader input)throws IOException{
        String tag=null;
        Asset selected=null;
        try(JsonReader r=new JsonReader(input)){
            r.beginObject();
            while(r.hasNext()){
                switch(r.nextName()){
                    case "tag_name":tag=r.nextString();break;
                    case "draft":case "prerelease":if(r.nextBoolean())throw new IOException();break;
                    case "assets":
                        r.beginArray();
                        while(r.hasNext()){
                            Asset asset=new Asset();
                            r.beginObject();
                            while(r.hasNext()){
                                String key=r.nextName();
                                if(r.peek()==JsonToken.NULL){r.nextNull();continue;}
                                switch(key){
                                    case "name":asset.name=r.nextString();break;
                                    case "browser_download_url":asset.url=r.nextString();break;
                                    case "id":asset.id=r.nextLong();break;
                                    case "size":asset.size=r.nextLong();break;
                                    case "digest":asset.digest=r.nextString();break;
                                    default:r.skipValue();
                                }
                            }
                            r.endObject();
                            if(FILE.equals(asset.name)){
                                if(selected!=null)throw new IOException();
                                selected=asset;
                            }
                        }
                        r.endArray();break;
                    default:r.skipValue();
                }
            }
            r.endObject();
            if(selected==null||!selected.valid(tag)||r.peek()!=JsonToken.END_DOCUMENT)throw new IOException();
        }
        return selected;
    }
    private void download(Asset asset,File temp)throws Exception{
        URI location=URI.create(API+"assets/"+asset.id);
        for(int i=0;i<4;i++){
            HttpURLConnection c=open(location,"application/octet-stream");
            try{
                check();
                int status=c.getResponseCode();
                if(status==301||status==302||status==303||status==307||status==308){
                    location=URI.create(c.getHeaderField("Location"));
                    if(!asset.redirect(location))throw new IOException();
                    continue;
                }
                if(status!=200)throw new IOException();
                long length=c.getContentLengthLong();
                if(length>=0&&length!=asset.size)throw new IOException();
                try(InputStream in=c.getInputStream();OutputStream file=new FileOutputStream(temp)){
                    copyVerified(in,file,asset);
                }
                return;
            }finally{active=null;c.disconnect();}
        }
        throw new IOException();
    }
    void copyVerified(InputStream in,OutputStream out,Asset asset)throws Exception{
        byte[] chunk=new byte[65536];
        MessageDigest hash=MessageDigest.getInstance("SHA-256");
        long received=0;
        int n;
        while((n=in.read(chunk))!=-1){
            check();
            received+=n;
            if(received>asset.size)throw new IOException();
            hash.update(chunk,0,n);
            out.write(chunk,0,n);
        }
        if(received!=asset.size)throw new IOException();
        StringBuilder digest=new StringBuilder("sha256:");
        for(byte b:hash.digest())digest.append(Character.forDigit((b>>4)&15,16)).append(Character.forDigit(b&15,16));
        if(!asset.digest.equals(digest.toString()))throw new IOException();
    }
    String tables(File file)throws IOException{
        StringWriter buffer=new StringWriter();
        try(ZipFile zip=new ZipFile(file);JsonWriter writer=new JsonWriter(buffer)){
            if(zip.size()>128)throw new IOException();
            Map<String,ZipEntry> entries=new HashMap<>();
            Set<String> wanted=new HashSet<>(Arrays.asList(TABLES));
            Enumeration<? extends ZipEntry> all=zip.entries();
            int remaining=MAX_TEXT;
            while(all.hasMoreElements()){
                ZipEntry entry=all.nextElement();
                if(!wanted.contains(entry.getName()))continue;
                if(entries.put(entry.getName(),entry)!=null||entry.isDirectory()||
                    entry.getSize()<1||entry.getSize()>remaining)throw new IOException();
                remaining-=(int)entry.getSize();
            }
            if(entries.size()!=TABLES.length)throw new IOException();
            writer.beginObject();
            for(String key:TABLES){
                check();
                ZipEntry entry=entries.get(key);
                byte[] bytes=new byte[(int)entry.getSize()];
                try(DataInputStream in=new DataInputStream(zip.getInputStream(entry))){
                    in.readFully(bytes);
                    if(in.read()!=-1)throw new IOException();
                }
                CRC32 crc=new CRC32();
                crc.update(bytes);
                if(crc.getValue()!=entry.getCrc())throw new IOException();
                String text=StandardCharsets.UTF_8.newDecoder().decode(ByteBuffer.wrap(bytes)).toString();
                if(text.indexOf('\0')>=0)throw new IOException();
                writer.name(key).value(text);
                if(buffer.getBuffer().length()>MAX_TEXT+2000000)throw new IOException();
            }
            writer.endObject();
        }
        return buffer.toString();
    }
}
