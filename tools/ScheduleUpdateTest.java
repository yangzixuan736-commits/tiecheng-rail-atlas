package cn.tiecheng.atlas;

import java.io.*;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.security.MessageDigest;
import java.util.Arrays;
import java.util.Random;
import java.util.concurrent.ArrayBlockingQueue;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.zip.*;
import org.json.JSONArray;
import org.json.JSONObject;

/** Offline Android runtime checks. This source lives outside the application.
 *  Run only on an isolated emulator. Transport never opens a real socket. */
public final class ScheduleUpdateTest {
    static final String REPO="wensimehrp/chinese-railway-gtfs";
    static final String API="https://api.github.com/repos/"+REPO+"/releases/";
    static final String TAG="gtfs-20261217-090000";
    static final String[] NAMES={"feed_info.txt","calendar_dates.txt","trips.txt","stops.txt","stop_times.txt"};
    static final ScheduleUpdate10 updater=new ScheduleUpdate10();

    static void require(boolean ok,String label){
        if(!ok)throw new AssertionError(label);
    }
    static String sha(byte[] bytes)throws Exception{
        return hex(MessageDigest.getInstance("SHA-256").digest(bytes));
    }
    static String hex(byte[] digest){
        StringBuilder s=new StringBuilder("sha256:");
        for(byte b:digest)
            s.append(Integer.toHexString((b&255)+256).substring(1));
        return s.toString();
    }
    static void entry(ZipOutputStream out,String name,byte[] bytes)throws IOException{
        ZipEntry e=new ZipEntry(name);
        e.setTime(1700000000000L);
        // Write sizes in the local header, as in the upstream shapes entry.
        CRC32 crc=new CRC32();crc.update(bytes);
        Deflater d=new Deflater(Deflater.DEFAULT_COMPRESSION,true);
        try{
            d.setInput(bytes);d.finish();
            byte[] buffer=new byte[8192];
            while(!d.finished())d.deflate(buffer);
            e.setCompressedSize(d.getBytesWritten());
        }finally{d.end();}
        e.setSize(bytes.length);e.setCrc(crc.getValue());
        out.putNextEntry(e);out.write(bytes);out.closeEntry();
    }
    static byte[] zip(String fault,boolean shape)throws Exception{
        ByteArrayOutputStream bytes=new ByteArrayOutputStream();
        try(ZipOutputStream out=new ZipOutputStream(bytes)){
            if(shape){
                byte[] random=new byte[1350000];new Random(4).nextBytes(random);
                entry(out,"shapes.txt",random);
            }
            for(String name:NAMES){
                if("missing".equals(fault)&&name.equals("trips.txt"))continue;
                byte[] content=("synthetic,"+name+","+fault+"\n").getBytes(StandardCharsets.UTF_8);
                if("large".equals(fault)&&name.equals("feed_info.txt")){
                    content=new byte[4097];Arrays.fill(content,(byte)65);
                }
                entry(out,name,content);
            }
            if("script".equals(fault))entry(out,"extra.js",new byte[]{65});
        }
        return bytes.toByteArray();
    }

    static final class Local implements ScheduleUpdate10.Transport{
        final JSONObject asset,release;
        byte[] bytes;
        File original;
        int requests,downloads,ranges;
        String mode="";
        final CountDownLatch started=new CountDownLatch(1),resume=new CountDownLatch(1);
        Local(byte[] data)throws Exception{
            bytes=data;
            asset=new JSONObject().put("id",42).put("name","output_gtfs.zip").put("size",data.length)
                .put("digest",sha(data)).put("browser_download_url",
                    "https://github.com/"+REPO+"/releases/download/"+TAG+"/output_gtfs.zip");
            release=new JSONObject().put("tag_name",TAG).put("prerelease",false).put("draft",false)
                .put("assets",new JSONArray().put(asset));
        }
        public void check()throws IOException{
            if(mode.equals("wifi"))throw new ScheduleUpdate10.WifiUnavailable();
            if(mode.equals("offline"))throw new IOException("offline");
        }
        public HttpURLConnection connect(URL u)throws IOException{
            requests++;
            boolean meta=u.toString().equals(API+"latest");
            require(meta||u.toString().equals(API+"assets/42"),"unexpected endpoint");
            if(!meta)downloads++;
            if(mode.equals("pause")){
                started.countDown();
                try{if(!resume.await(5,TimeUnit.SECONDS))throw new IOException();}
                catch(InterruptedException e){throw new IOException(e);}
            }
            byte[] body=meta?release.toString().getBytes(StandardCharsets.UTF_8):bytes;
            return new HttpURLConnection(u){
                int start=0,end=body.length,code=-1;
                public void connect(){}
                public void disconnect(){}
                public boolean usingProxy(){return false;}
                public int getResponseCode(){
                    if(code>0)return code;
                    require(!getInstanceFollowRedirects(),"redirect policy");
                    if(!meta&&mode.equals("redirect"))return code=302;
                    String range=getRequestProperty("Range");
                    if(range==null)return code=200;
                    ranges++;
                    if(mode.equals("unsupported"))return code=416;
                    String[] p=range.substring(6).split("-");
                    start=Integer.parseInt(p[0]);end=Integer.parseInt(p[1])+1;
                    return code=206;
                }
                public String getHeaderField(String k){
                    if(k.equals("Location"))return "https://example.invalid/archive.zip";
                    if(k.equals("Content-Range"))return "bytes "+start+"-"+(end-1)+"/"+body.length;
                    return null;
                }
                public long getContentLengthLong(){return !meta&&original!=null?original.length():end-start;}
                public InputStream getInputStream()throws IOException{
                    if(!meta&&original!=null)return new FileInputStream(original);
                    return new ByteArrayInputStream(body,start,end-start);
                }
            };
        }
    }
    static String run(File root,Local net,String digest,boolean reuse)throws Exception{
        ArrayBlockingQueue<String> result=new ArrayBlockingQueue<>(1);
        updater.run(root,digest,net,reuse,result::add);
        String answer=result.poll(60,TimeUnit.SECONDS);
        require(answer!=null,"callback timeout");
        for(String name:root.list())require(!name.matches("tc-gtfs-[0-9]+\\.tmp"),"temporary file");
        return answer;
    }
    static String offer(File root,Local net)throws Exception{
        int downloads=net.downloads;
        JSONObject o=new JSONObject(run(root,net,"",false));
        require(downloads==net.downloads&&TAG.equals(o.getString("tag"))&&
                o.getLong("size")==net.bytes.length&&o.getString("digest").equals(sha(net.bytes)),"metadata only");
        return o.getString("digest");
    }
    static void cached(File root,Local net,boolean delta)throws Exception{
        JSONObject result=new JSONObject(run(root,net,offer(root,net),true));
        require(result.getJSONObject("tables").length()==5&&result.getBoolean("cached"),"five tables and cache");
        require((result.getLong("reused")>0)==delta,"range reuse");
        require(Arrays.equals(net.bytes,Files.readAllBytes(new File(root,"tc-schedule11-base.zip").toPath())),"cache bytes");
    }
    // Optional immutable fixture from tools/national10/build.py. Check the
    // archive independently before exercising Android ZipFile and JsonWriter.
    static void pinned(File root,File file)throws Exception{
        require(file.length()==115607495L,"pinned length");
        MessageDigest hash=MessageDigest.getInstance("SHA-256");
        try(InputStream in=new FileInputStream(file)){
            byte[] bytes=new byte[65536];
            int count;
            while((count=in.read(bytes))!=-1)hash.update(bytes,0,count);
        }
        String digest="sha256:2bf50b04a29749e5b8e28b30d9e3f086b925c5735490f1f5464705a25b003bb7";
        require(hex(hash.digest()).equals(digest),"pinned hash");
        String tag="gtfs-20261215-092506";
        Local source=new Local(new byte[0]);
        source.original=file;
        source.release.put("tag_name",tag);
        source.asset.put("size",file.length()).put("digest",digest).put("browser_download_url",
            "https://github.com/"+REPO+"/releases/download/"+tag+"/output_gtfs.zip");
        JSONObject checked=new JSONObject(run(root,source,"",false));
        require(checked.getString("digest").equals(digest)&&checked.getString("tag").equals(tag)
            &&checked.getLong("size")==file.length()&&source.downloads==0,"pinned offer");
        JSONObject tables=new JSONObject(run(root,source,digest,false)).getJSONObject("tables");
        require(source.downloads==1,"pinned download");
        int[] sizes={199,292029,579412,120522,4275012};
        require(tables.length()==NAMES.length,"pinned count");
        for(int i=0;i<NAMES.length;i++)
            require(tables.getString(NAMES[i]).getBytes(StandardCharsets.UTF_8).length==sizes[i],NAMES[i]);
        System.out.println("PASS pinned original ZIP, hash and all five Android tables");
    }

    public static void main(String[] args)throws Exception{
        File root=Files.createTempDirectory(new File("/data/local/tmp").toPath(),"a04-cache-").toFile();
        if(args.length>0)pinned(root,new File(args[0]));
        File sentinel=new File(root,"saved-trip.json");
        byte[] original="synthetic-trip".getBytes(StandardCharsets.UTF_8);
        Files.write(sentinel.toPath(),original);
        byte[] valid=zip("first",true);
        Local first=new Local(valid);
        require(run(root,first,sha(valid),false).isEmpty()&&first.requests==0,"no unchecked download");
        first.mode="pause";
        ArrayBlockingQueue<String> done=new ArrayBlockingQueue<>(1);
        updater.run(root,"",first,false,done::add);
        require(first.started.await(5,TimeUnit.SECONDS),"start");
        require(run(root,first,"",false).isEmpty()&&!ScheduleUpdate10.clearCache(root),"busy guard");
        first.resume.countDown();
        require(!done.poll(10,TimeUnit.SECONDS).isEmpty(),"check");
        first.mode="";
        first.asset.put("id",43);
        require(run(root,first,sha(valid),false).isEmpty()&&first.downloads==0,"changed asset");
        System.out.println("PASS check before download, concurrent requests, asset changed");

        byte[] tiny=zip("",false);
        for(String mode:new String[]{"offline","wifi","badTime","draft","oversize","origin","noDigest","duplicate"}){
            Local f=new Local(tiny);f.mode=mode;
            if(mode.equals("badTime"))f.release.put("tag_name","gtfs-20261217-245060");
            if(mode.equals("draft"))f.release.put("draft",true);
            if(mode.equals("oversize"))f.asset.put("size",165*1024*1024);
            if(mode.equals("origin"))f.asset.put("browser_download_url","https://example.invalid/archive.zip");
            if(mode.equals("noDigest"))f.asset.remove("digest");
            if(mode.equals("duplicate"))f.release.getJSONArray("assets").put(f.asset);
            String result=run(root,f,"",false);
            require(mode.equals("wifi")?result.equals("{\"wifi\":false}"):result.isEmpty(),mode);
            require(f.downloads==0,mode+" premature download");
        }
        System.out.println("PASS offline, Wi-Fi, release fields, size, source, missing digest, duplicates");

        Local full=new Local(valid);
        cached(root,full,false);
        Local delta=new Local(zip("changed",true));
        cached(root,delta,true);
        require(delta.ranges==2,"two ranges");
        Local retry=new Local(valid);retry.mode="unsupported";
        cached(root,retry,false);
        require(retry.ranges==1&&retry.downloads==2,"unsupported range fallback");
        System.out.println("PASS full ZIP, reuse compressed shapes, 416 retry, byte-exact cache");

        File lowSpace=new File(root.getPath()){public long getUsableSpace(){return 0;}};
        Local noSpace=new Local(tiny);
        require(run(lowSpace,noSpace,offer(root,noSpace),false).contains("\"space\"")&&noSpace.downloads==0,"space");
        for(String mode:new String[]{"redirect","offline","wrongSHA","short","truncated","missing","large","script"}){
            byte[] data=zip(mode,false);
            if(mode.equals("truncated"))data=Arrays.copyOf(data,data.length-14);
            Local f=new Local(data);
            String digest=offer(root,f);
            f.mode=mode;
            if(mode.equals("wrongSHA"))f.bytes[62]^=1;
            if(mode.equals("short"))f.bytes=Arrays.copyOf(data,data.length-10);
            require(run(root,f,digest,true).isEmpty(),mode);
            require(Arrays.equals(valid,Files.readAllBytes(new File(root,"tc-schedule11-base.zip").toPath())),mode+" cache");
            require(Arrays.equals(original,Files.readAllBytes(sentinel.toPath())),mode+" trip");
        }
        System.out.println("PASS low space, redirect, network loss, wrong hash, truncation, missing table, inflated size, script");
        File old=new File(root,"tc-gtfs-101.tmp"),fresh=new File(root,"tc-gtfs-202.tmp");
        require(old.createNewFile()&&old.setLastModified(System.currentTimeMillis()-7200000L)&&fresh.createNewFile(),"fixtures");
        ScheduleUpdate10.clearExpired(root);
        require(!old.exists()&&fresh.exists()&&ScheduleUpdate10.clearCache(root),"scoped cleanup");
        require(!new File(root,"tc-schedule11-base.zip").exists()&&
            Arrays.equals(original,Files.readAllBytes(sentinel.toPath())),"preserve trip");
        updater.close();
        require(sentinel.delete()&&fresh.delete()&&root.delete(),"test cleanup");
        System.out.println("PASS cleanup only expired temporary downloads and incremental cache");
    }
}
