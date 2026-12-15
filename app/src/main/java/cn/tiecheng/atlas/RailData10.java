package cn.tiecheng.atlas;

import android.util.JsonReader;
import android.util.JsonToken;
import android.util.JsonWriter;
import java.io.*;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.HashMap;
import java.util.Map;
import java.util.concurrent.*;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/** One date directory or station-pair query per explicit request. No arbitrary URL or credentials. */
final class RailData10 {
    private static final String HOST="https://kyfw.12306.cn/otn/";
    private static final int MAX_BYTES=3*1024*1024;
    private static final Pattern TELE=Pattern.compile("[A-Z]{3}");
    private static final Pattern NUMBER=Pattern.compile("[a-zA-Z0-9]{12}");
    private static final Pattern CODE=Pattern.compile("[GDC][0-9]{1,5}");
    private static final Pattern TITLE=Pattern.compile("([GDC][0-9]{1,5})\\(([^-]+)-([^-]+)\\)");
    private static final Pattern NAME=Pattern.compile("[\\u3400-\\u9fff]{1,24}");
    private static final Pattern TIME=Pattern.compile("(?:[01][0-9]|2[0-3]):[0-5][0-9]");
    private static final Pattern FARE=Pattern.compile("[0-9]{5}");
    private final ThreadPoolExecutor pool=new ThreadPoolExecutor(2,2,15,TimeUnit.SECONDS,
        new ArrayBlockingQueue<>(2),r->new Thread(r,"tc-rail-data"));

    RailData10(){pool.allowCoreThreadTimeOut(true);}
    void close(){pool.shutdownNow();}

    static boolean permitted(String day,String from,String to,LocalDate today){
        if(day==null||!day.matches("[0-9]{4}-[0-9]{2}-[0-9]{2}")||from==null||to==null)return false;
        if(!(from.isEmpty()&&to.isEmpty())&&
           (from.equals(to)||!TELE.matcher(from).matches()||!TELE.matcher(to).matches()))return false;
        try{
            LocalDate chosen=LocalDate.parse(day);
            return !chosen.isBefore(today)&&!chosen.isAfter(today.plusDays(14));
        }catch(java.time.DateTimeException ex){return false;}
    }

    interface Callback { void reply(String payload); }
    void request(String day,String from,String to,Callback cb){
        if(!permitted(day,from,to,LocalDate.now(ZoneId.of("Asia/Shanghai")))){cb.reply("");return;}
        try{
            pool.execute(()->{
                String payload="";
                try{payload=fetch(day,from,to);}catch(IOException|RuntimeException ignored){}
                if(!pool.isShutdown())cb.reply(payload);
            });
        }catch(RejectedExecutionException full){cb.reply("");}
    }

    private static String fetch(String day,String from,String to)throws IOException{
        boolean directory=from.isEmpty();
        String path=directory?"queryTrainInfo/getTrainName?date="+day:
            "leftTicketPrice/query?leftTicketDTO.train_date="+day+"&leftTicketDTO.from_station="+from+
            "&leftTicketDTO.to_station="+to+"&purpose_codes=ADULT";
        HttpURLConnection c=(HttpURLConnection)new URL(HOST+path).openConnection();
        long deadline=System.nanoTime()+TimeUnit.SECONDS.toNanos(28);
        try{
            c.setUseCaches(false);c.setInstanceFollowRedirects(false);
            c.setConnectTimeout(9000);c.setReadTimeout(11000);
            c.setRequestProperty("Accept","application/json");
            c.setRequestProperty("User-Agent","TiechengRailAtlas/0.10 (public rail journey information)");
            if(c.getResponseCode()!=200||c.getContentLengthLong()>MAX_BYTES)throw new IOException();
            try(Reader input=new InputStreamReader(new Limited(c.getInputStream(),deadline),StandardCharsets.UTF_8)){
                return parse(input,day,directory);
            }
        }finally{c.disconnect();}
    }

    // Enforce bounds on decoded content as well as the optional HTTP length.
    static final class Limited extends FilterInputStream {
        private int remaining=MAX_BYTES;
        private final long deadline;
        Limited(InputStream in,long deadline){super(in);this.deadline=deadline;}
        private void check(int count)throws IOException{
            if(count>0)remaining-=count;
            if(remaining<0||Thread.currentThread().isInterrupted()||System.nanoTime()-deadline>0)
                throw new IOException();
        }
        @Override public int read()throws IOException{
            int b=super.read();check(b<0?0:1);return b;
        }
        @Override public int read(byte[] bytes,int off,int n)throws IOException{
            int count=super.read(bytes,off,n);check(count);return count;
        }
    }

    // Stream the directory. Do not build a tree with thousands of unneeded fields
    // or pass server-provided HTML, stock, links or messages across the WebView bridge.
    static String parse(Reader input,String day,boolean directory)throws IOException{
        StringWriter buffer=new StringWriter();
        String stamp=day.replace("-","");
        boolean ok=false,http=false,data=false;
        try(JsonReader r=new JsonReader(input);JsonWriter out=new JsonWriter(buffer)){
            out.beginArray();
            r.beginObject();
            while(r.hasNext()){
                switch(r.nextName()){
                    case "status":
                        if(ok||!r.nextBoolean())throw new IOException();
                        ok=true;break;
                    case "httpstatus":
                        if(http||r.peek()!=JsonToken.NUMBER||r.nextInt()!=200)throw new IOException();
                        http=true;break;
                    case "data":
                        if(data)throw new IOException();
                        data=true;
                        int count=0;
                        r.beginArray();
                        while(r.hasNext()){
                            if(++count>(directory?24000:1800))throw new IOException();
                            Map<String,String> row=readRow(r,!directory);
                            if(directory)writeTitle(out,row);else writeLeg(out,row,stamp);
                            if(buffer.getBuffer().length()>1200000)throw new IOException();
                        }
                        r.endArray();
                        break;
                    default:r.skipValue();
                }
            }
            r.endObject();
            if(!ok||!http||!data||r.peek()!=JsonToken.END_DOCUMENT)throw new IOException();
            out.endArray();
        }
        return buffer.toString();
    }

    private static Map<String,String> readRow(JsonReader r,boolean wrapped)throws IOException{
        Map<String,String> fields=wrapped?null:new HashMap<>();
        r.beginObject();
        while(r.hasNext()){
            String key=r.nextName();
            if(wrapped){
                if(!"queryLeftNewDTO".equals(key)){r.skipValue();continue;}
                if(fields!=null)throw new IOException();
                fields=readRow(r,false);
                continue;
            }
            switch(key){
                case "station_train_code":case "train_no":case "start_train_date":case "day_difference":
                case "controlled_train_flag":case "from_station_name":case "to_station_name":
                case "from_station_telecode":case "to_station_telecode":case "start_time":
                case "arrive_time":case "lishi":case "ze_price":case "zy_price":case "swz_price":
                    if(r.peek()==JsonToken.NULL){r.nextNull();break;}
                    if(r.peek()!=JsonToken.STRING||fields.put(key,r.nextString())!=null)throw new IOException();
                    break;
                default:r.skipValue();
            }
        }
        r.endObject();
        if(fields==null||!fields.containsKey("station_train_code")||!fields.containsKey("train_no"))
            throw new IOException();
        return fields;
    }
    private static String station(String value){return value.replace(" ","").replace("　","");}
    private static void writeTitle(JsonWriter out,Map<String,String> row)throws IOException{
        String number=row.get("train_no"),title=row.get("station_train_code");
        if(title.length()>80||!NUMBER.matcher(number).matches())return;
        Matcher match=TITLE.matcher(title);
        if(!match.matches())return;
        String a=station(match.group(2)),b=station(match.group(3));
        if(!NAME.matcher(a).matches()||!NAME.matcher(b).matches())return;
        out.beginArray().value(match.group(1)).value(number).value(a).value(b).endArray();
    }
    private static int minutes(String t){
        return TIME.matcher(t).matches()?Integer.parseInt(t.substring(0,2))*60+Integer.parseInt(t.substring(3)):-1;
    }
    // leftTicketPrice encodes prices as five digits in jiao. Unknown prices stay unavailable.
    private static int price(String v){return v!=null&&FARE.matcher(v).matches()?Integer.parseInt(v):0;}
    private static void writeLeg(JsonWriter out,Map<String,String> row,String stamp)throws IOException{
        String code=row.get("station_train_code"),number=row.get("train_no");
        if(!CODE.matcher(code).matches()||!NUMBER.matcher(number).matches()||
           !stamp.equals(row.get("start_train_date"))||!"0".equals(row.get("day_difference"))||
           !"0".equals(row.get("controlled_train_flag")))return;
        String a=station(row.getOrDefault("from_station_name","")),b=station(row.getOrDefault("to_station_name",""));
        String from=row.getOrDefault("from_station_telecode",""),to=row.getOrDefault("to_station_telecode","");
        if(a.equals(b)||from.equals(to)||!NAME.matcher(a).matches()||!NAME.matcher(b).matches()||
           !TELE.matcher(from).matches()||!TELE.matcher(to).matches())return;
        String dep=row.getOrDefault("start_time",""),arr=row.getOrDefault("arrive_time","");
        int start=minutes(dep),end=minutes(arr);
        if(start<0||end<=start||end-start!=minutes(row.getOrDefault("lishi","")))return;
        out.beginArray().value(code).value(number).value(a).value(b).value(dep).value(arr)
           .value(price(row.get("ze_price"))).value(price(row.get("zy_price"))).value(price(row.get("swz_price")))
           .value(from).value(to).endArray();
    }
}
