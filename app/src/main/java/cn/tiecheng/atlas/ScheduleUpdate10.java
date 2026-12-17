package cn.tiecheng.atlas;

import android.util.JsonReader;
import android.util.JsonToken;
import android.util.JsonWriter;
import java.io.*;
import java.net.HttpURLConnection;
import java.net.URI;
import java.net.URL;
import java.nio.ByteBuffer;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.StandardCopyOption;
import java.security.DigestOutputStream;
import java.security.MessageDigest;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;
import java.time.format.ResolverStyle;
import java.util.*;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.zip.*;

/**
 * Explicit downloads or opted-in updates of the CC BY 4.0 Chinese Railway GTFS feed.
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
    private static final int[] TABLE_LIMITS={4096,900000,1400000,400000,7500000};
    private static final DateTimeFormatter RELEASE_TIME=DateTimeFormatter.ofPattern("'gtfs-'uuuuMMdd-HHmmss",Locale.ROOT)
        .withResolverStyle(ResolverStyle.STRICT);
    private static final AtomicBoolean busy=new AtomicBoolean();
    private static final String BASE="tc-schedule11-base.zip";
    static final class WifiUnavailable extends IOException{}
    interface Transport{
        void check() throws IOException;
        HttpURLConnection connect(URL url) throws IOException;
    }
    private Transport network;
    private volatile HttpURLConnection active;
    private volatile Asset offered;
    private static final class NoSpace extends IOException {}
    private volatile boolean closed;
    private long deadline;

    static void clearExpired(File cache){
        File[] old=cache.listFiles((dir,name)->name.matches("tc-gtfs-[0-9]+\\.tmp"));
        if(old!=null)for(File f:old)if(f.lastModified()<System.currentTimeMillis()-3600000L)f.delete();
    }
    static boolean clearCache(File cache){
        if(!busy.compareAndSet(false,true))return false;
        try{
            File f=new File(cache,BASE);
            return !f.exists()||f.delete();
        }finally{busy.set(false);}
    }
    void close(){
        closed=true;
        HttpURLConnection c=active;
        if(c!=null)new Thread(c::disconnect,"tc-gtfs-close").start();
    }
    // Each check binds the next download to one release on this WebView.
    // Re-read GitHub's metadata before requesting any archive bytes.
    void run(File cache,String digest,Transport policy,boolean reuse,RailData10.Callback cb){
        if(closed||digest==null||!busy.compareAndSet(false,true)){cb.reply("");return;}
        new Thread(()->{
            File temp=null;
            String result="";
            try{
                network=policy;
                deadline=System.nanoTime()+TimeUnit.SECONDS.toNanos(260);
                Asset expected=offered;
                offered=null;
                if(!digest.isEmpty()&&(expected==null||!expected.digest.equals(digest)))throw new IOException();
                Asset asset=latest();
                check();
                if("".equals(digest)){
                    offered=asset;
                    result=asset.info();
                }else{
                    if(asset.id!=expected.id||asset.size!=expected.size||!asset.tag.equals(expected.tag)
                            ||!asset.digest.equals(digest))throw new IOException();
                    File base=new File(cache,BASE);
                    if(cache.getUsableSpace()<asset.size+8*1024*1024L)throw new NoSpace();
                    temp=File.createTempFile("tc-gtfs-",".tmp",cache);
                    long reused=0;
                    if(reuse&&base.isFile())reused=incremental(asset,temp,base);
                    else download(asset,temp);
                    check();
                    String values=tables(temp);
                    check();
                    boolean cached=false;
                    if(reuse)try{
                        Files.move(temp.toPath(),base.toPath(),StandardCopyOption.ATOMIC_MOVE,StandardCopyOption.REPLACE_EXISTING);
                        cached=true;
                    }catch(IOException ignored){/* A cache failure does not invalidate the verified download. */}
                    result="{\"meta\":"+asset.info()+",\"cached\":"+cached+",\"reused\":"+reused+",\"tables\":"+values+"}";
                }
            }catch(WifiUnavailable wait){
                result="{\"wifi\":false}";
            }catch(NoSpace full){
                result="{\"error\":\"space\"}";
            }catch(Exception|OutOfMemoryError ignored){
                // The installed schedule is never modified by a failed update.
            }finally{
                if(temp!=null)temp.delete();
                network=null;
                busy.set(false);
            }
            if(!closed)cb.reply(result);
        },"tc-gtfs").start();
    }

    private void check()throws IOException{
        if(closed||Thread.currentThread().isInterrupted()||System.nanoTime()-deadline>0)throw new IOException();
        if(network!=null)network.check();
    }
    private HttpURLConnection open(URI url,String accept)throws IOException{
        check();
        HttpURLConnection c=network==null?(HttpURLConnection)url.toURL().openConnection():network.connect(url.toURL());
        c.setConnectTimeout(12000);c.setReadTimeout(20000);
        c.setUseCaches(false);c.setInstanceFollowRedirects(false);
        c.setRequestProperty("User-Agent","TiechengRailAtlas/0.11");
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
        String url,name,digest,tag;
        long size,id;
        String info(){
            // tag and digest are constrained to ASCII digits, a-f, hyphen and colon.
            return "{\"tag\":\""+tag+"\",\"digest\":\""+digest+"\",\"size\":"+size+"}";
        }
        boolean valid(String tag){
            if(tag==null||!tag.matches("gtfs-20[0-9]{6}-[0-9]{6}"))return false;
            try{LocalDateTime.parse(tag,RELEASE_TIME);}catch(DateTimeParseException invalid){return false;}
            return FILE.equals(name)&&
                (DOWNLOAD+tag+"/"+FILE).equals(url)&&id>0&&size>=100&&size<MAX_ZIP&&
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
        Set<String> fields=new HashSet<>();
        try(JsonReader r=new JsonReader(input)){
            r.beginObject();
            while(r.hasNext()){
                String field=r.nextName();
                if(!fields.add(field))throw new IOException();
                switch(field){
                    case "tag_name":tag=r.nextString();break;
                    case "draft":case "prerelease":if(r.nextBoolean())throw new IOException();break;
                    case "assets":
                        r.beginArray();
                        while(r.hasNext()){
                            Asset asset=new Asset();
                            Set<String> attributes=new HashSet<>();
                            r.beginObject();
                            while(r.hasNext()){
                                String key=r.nextName();
                                if(!attributes.add(key))throw new IOException();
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
            if(!fields.contains("draft")||!fields.contains("prerelease")||selected==null
                    ||!selected.valid(tag)||r.peek()!=JsonToken.END_DOCUMENT)throw new IOException();
            selected.tag=tag;
        }
        return selected;
    }
    // A release is a ZIP, not a separately signed patch. The large compressed
    // shapes.txt can often be reused unchanged, including across different
    // release dates. Local ZIP headers only suggest reusable bytes. No bytes
    // enter the importer until the reconstructed ZIP matches GitHub SHA-256.
    private static final class Shape{
        long offset,packed,plain,crc;
        boolean same(Shape other){
            return other!=null&&packed==other.packed&&plain==other.plain&&crc==other.crc;
        }
    }
    private static Shape shape(File archive)throws IOException{
        try(RandomAccessFile file=new RandomAccessFile(archive,"r")){
            for(int i=0;i<32&&file.getFilePointer()+30<file.length();i++){
                if(file.readInt()!=0x504b0304)return null;
                file.skipBytes(2);
                int flags=Short.reverseBytes(file.readShort())&65535;
                int method=Short.reverseBytes(file.readShort())&65535;
                if((flags&9)!=0||method!=8)return null;
                file.skipBytes(4);
                Shape shape=new Shape();
                shape.crc=Integer.reverseBytes(file.readInt())&0xffffffffL;
                shape.packed=Integer.reverseBytes(file.readInt())&0xffffffffL;
                shape.plain=Integer.reverseBytes(file.readInt())&0xffffffffL;
                int length=Short.reverseBytes(file.readShort())&65535;
                int extra=Short.reverseBytes(file.readShort())&65535;
                if(length>128||shape.packed>MAX_ZIP)return null;
                byte[] name=new byte[length];
                file.readFully(name);
                shape.offset=file.getFilePointer()+extra;
                if("shapes.txt".equals(new String(name,StandardCharsets.UTF_8)))return shape;
                file.seek(shape.offset+shape.packed);
            }
        }
        return null;
    }
    private long incremental(Asset asset,File temp,File base)throws Exception{
        Shape old=null;
        try{old=shape(base);}catch(IOException ignored){/* Evicted cache. */}
        if(old==null||old.packed<(1<<20)||old.offset+old.packed>base.length()||asset.size<(1<<20)){
            download(asset,temp);return 0;
        }
        long first=Math.min(524288,old.offset+65536),reused=0;
        MessageDigest hash=MessageDigest.getInstance("SHA-256");
        try(DigestOutputStream sink=new DigestOutputStream(new FileOutputStream(temp),hash)){
            long n=segment(asset,0,first,sink);
            if(n==0){
                // The asset endpoint explicitly rejected a byte-range request.
                // Retry without a Range header before any bytes have been read.
                n=segment(asset,0,asset.size,sink);
            }
            if(n<asset.size){
                sink.flush();
                Shape now=shape(temp);
                if(old.same(now)&&now.offset<=n&&now.offset+now.packed>n&&now.offset+now.packed<asset.size){
                    reused=now.offset+now.packed-n;
                    try(FileInputStream src=new FileInputStream(base)){
                        src.getChannel().position(old.offset+n-now.offset);
                        copy(src,sink,reused);
                    }
                    n+=reused;
                }
                segment(asset,n,asset.size,sink);
            }
        }
        if(temp.length()!=asset.size||!matches(hash,asset)){
            if(reused>0)base.delete();
            throw new IOException();
        }
        return reused;
    }
    private void copy(InputStream in,OutputStream out,long length)throws IOException{
        byte[] buf=new byte[65536];
        while(length>0){
            check();
            int read=in.read(buf,0,(int)Math.min(length,buf.length));
            if(read<=0)throw new EOFException();
            out.write(buf,0,read);
            length-=read;
        }
    }
    private long segment(Asset asset,long start,long end,OutputStream out)throws Exception{
        boolean partial=start!=0||end!=asset.size;
        HttpURLConnection c=assetConnection(asset,partial?"bytes="+start+"-"+(end-1):null);
        try{
            int status=c.getResponseCode();
            if(partial&&start==0&&(status==416||status==501))return 0;
            if(status==200&&start==0)end=asset.size; // Server sent the complete ZIP.
            else if(status!=206||!("bytes "+start+"-"+(end-1)+"/"+asset.size).equals(c.getHeaderField("Content-Range")))throw new IOException();
            long length=c.getContentLengthLong();
            if(length>=0&&length!=end-start)throw new IOException();
            try(InputStream in=c.getInputStream()){
                copy(in,out,end-start);
                if(in.read()!=-1)throw new IOException();
            }
            return end-start;
        }finally{active=null;c.disconnect();}
    }
    private HttpURLConnection assetConnection(Asset asset,String range)throws IOException{
        URI location=URI.create(API+"assets/"+asset.id);
        for(int i=0;i<4;i++){
            HttpURLConnection c=open(location,"application/octet-stream");
            boolean handedOff=false;
            try{
                if(range!=null)c.setRequestProperty("Range",range);
                check();
                int status=c.getResponseCode();
                if(status==301||status==302||status==303||status==307||status==308){
                    location=URI.create(c.getHeaderField("Location"));
                    if(!asset.redirect(location))throw new IOException();
                    continue;
                }
                handedOff=true;
                return c;
            }finally{if(!handedOff){active=null;c.disconnect();}}
        }
        throw new IOException();
    }
    private void download(Asset asset,File temp)throws Exception{
        HttpURLConnection c=assetConnection(asset,null);
        try{
            if(c.getResponseCode()!=200)throw new IOException();
            long length=c.getContentLengthLong();
            if(length>=0&&length!=asset.size)throw new IOException();
            try(InputStream in=c.getInputStream();OutputStream file=new FileOutputStream(temp)){
                copyVerified(in,file,asset);
            }
        }finally{active=null;c.disconnect();}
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
        if(received!=asset.size||!matches(hash,asset))throw new IOException();
    }
    private static boolean matches(MessageDigest hash,Asset asset){
        StringBuilder digest=new StringBuilder("sha256:");
        for(byte b:hash.digest())digest.append(Character.forDigit((b>>4)&15,16)).append(Character.forDigit(b&15,16));
        return asset.digest.equals(digest.toString());
    }
    String tables(File file)throws IOException{
        if(file.length()<100||file.length()>=MAX_ZIP)throw new IOException();
        StringWriter buffer=new StringWriter();
        try(ZipFile zip=new ZipFile(file);JsonWriter writer=new JsonWriter(buffer)){
            if(zip.size()>40)throw new IOException();
            Map<String,ZipEntry> entries=new HashMap<>();
            Set<String> names=new HashSet<>();
            List<String> wanted=Arrays.asList(TABLES);
            Enumeration<? extends ZipEntry> all=zip.entries();
            int remaining=MAX_TEXT;
            while(all.hasMoreElements()){
                ZipEntry entry=all.nextElement();
                String name=entry.getName();
                if(!name.matches("[A-Za-z0-9_]{1,96}\\.txt")||!names.add(name))throw new IOException();
                int table=wanted.indexOf(name);
                if(table<0)continue; // Do not inflate shapes or other auxiliary tables.
                if(entry.isDirectory()||entry.getCompressedSize()<1||entry.getCompressedSize()>file.length()
                        ||(entry.getMethod()!=ZipEntry.DEFLATED&&entry.getMethod()!=ZipEntry.STORED)
                        ||entry.getSize()<1||entry.getSize()>TABLE_LIMITS[table]||entry.getSize()>remaining)throw new IOException();
                entries.put(name,entry);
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
