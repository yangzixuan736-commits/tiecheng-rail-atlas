package cn.tiecheng.atlas;

import java.io.*;
import java.net.HttpURLConnection;
import java.net.URL;
import java.time.LocalDate;
import java.time.ZoneId;
import org.json.*;
import java.util.concurrent.atomic.AtomicBoolean;

// Queries are explicit, one train per tap. Only return matching dates and
// stops; do not retain cookies, credentials, or arbitrary server responses.
final class TrainQuery08 {
    private static final AtomicBoolean active=new AtomicBoolean();
    static boolean permitted(String code,String date,LocalDate today){
        if(code==null||date==null||!code.matches("[A-Z]?[0-9]{1,5}")||!date.matches("[0-9]{4}-[0-9]{2}-[0-9]{2}"))return false;
        try{
            LocalDate d=LocalDate.parse(date);return !d.isBefore(today)&&!d.isAfter(today.plusDays(14));
        }catch(Exception e){return false;}
    }
    private static JSONObject read(String link)throws Exception{
        HttpURLConnection c=(HttpURLConnection)new URL(link).openConnection();
        try{
            c.setConnectTimeout(10000);c.setReadTimeout(12000);c.setUseCaches(false);c.setInstanceFollowRedirects(false);
            c.setRequestProperty("Accept","application/json");
            if(c.getResponseCode()!=200)throw new IOException("request unavailable");
            try(Reader r=new InputStreamReader(c.getInputStream(),"UTF-8")){return new JSONObject(Main.readReply(r));}
        }finally{c.disconnect();}
    }
    static String query(String code,String day){
        if(!permitted(code,day,LocalDate.now(ZoneId.of("Asia/Shanghai")))||!active.compareAndSet(false,true))return "";
        try{
            String stamp=day.replace("-","");
            JSONArray found=read("https://search.12306.cn/search/v1/train/search?keyword="+code+"&date="+stamp).getJSONArray("data");
            for(int i=0;i<found.length();i++){
                JSONObject train=found.getJSONObject(i);
                if(!code.equals(train.optString("station_train_code"))||!stamp.equals(train.optString("date")))continue;
                String number=train.getString("train_no");
                if(!number.matches("[A-Za-z0-9]{5,22}"))return "";
                String detail="https://kyfw.12306.cn/otn/queryTrainInfo/query?leftTicketDTO.train_no="+number+
                    "&leftTicketDTO.train_date="+day+"&rand_code=";
                JSONArray rows=read(detail).getJSONObject("data").getJSONArray("data");
                if(rows.length()<2||rows.length()>160||rows.length()!=train.getInt("total_num"))return "";
                JSONArray stops=new JSONArray();
                for(int j=0;j<rows.length();j++){
                    JSONObject stop=rows.getJSONObject(j);
                    if(!code.equals(stop.getString("station_train_code"))||
                       !"0".equals(stop.optString("arrive_day_diff"))||
                       !stop.optString("station_no").matches("[0-9]{1,3}")||
                       stop.getInt("station_no")!=j+1)return "";
                    stops.put(new JSONObject().put("name",stop.getString("station_name"))
                        .put("arr",j>0?stop.getString("arrive_time"):"")
                        .put("dep",j+1<rows.length()?stop.getString("start_time"):""));
                }
                return new JSONObject().put("code",code).put("date",day).put("number",number)
                    .put("from",train.getString("from_station")).put("to",train.getString("to_station")).put("stops",stops).toString();
            }
        }catch(Exception ignored){
            // Empty result is never interpreted as a cancelled train.
        }finally{active.set(false);}
        return "";
    }
}
