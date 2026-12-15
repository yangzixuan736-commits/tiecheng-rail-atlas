package cn.tiecheng.atlas;

import java.io.InputStreamReader;
import java.io.Reader;
import java.net.HttpURLConnection;
import java.net.URL;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.concurrent.atomic.AtomicBoolean;
import org.json.JSONArray;
import org.json.JSONObject;

// Single public enquiry per explicit action. Pass only the station-level
// information needed for validation. Never mix a multi-code run into the
// single-code timetable cache.
final class Number13 {
    private static final AtomicBoolean active = new AtomicBoolean();

    private static JSONObject read(String link) throws Exception {
        HttpURLConnection c=(HttpURLConnection)new URL(link).openConnection();
        try {
            c.setConnectTimeout(10000);
            c.setReadTimeout(12000);
            c.setUseCaches(false);
            c.setInstanceFollowRedirects(false);
            c.setRequestProperty("Accept","application/json");
            if(c.getResponseCode()!=200) return new JSONObject();
            try(Reader r=new InputStreamReader(c.getInputStream(),"UTF-8")){
                return new JSONObject(Main.readReply(r));
            }
        } finally { c.disconnect(); }
    }

    static String query(String code,String day){
        if(!TrainQuery08.permitted(code,day,LocalDate.now(ZoneId.of("Asia/Shanghai"))) ||
           !active.compareAndSet(false,true)) return "";
        try {
            String stamp=day.replace("-","");
            JSONArray hits=read("https://search.12306.cn/search/v1/train/search?keyword="+code+"&date="+stamp).getJSONArray("data");
            JSONObject run=null;
            for(int i=0;i<hits.length();i++){
                JSONObject obj=hits.getJSONObject(i);
                if(!code.equals(obj.optString("station_train_code")) || !stamp.equals(obj.optString("date"))) continue;
                if(run!=null) return "";
                run=obj;
            }
            if(run==null) return "";
            String number=run.getString("train_no");
            if(!number.matches("[A-Za-z0-9]{5,22}")) return "";
            JSONArray rows=read("https://kyfw.12306.cn/otn/queryTrainInfo/query?leftTicketDTO.train_no="+number+
               "&leftTicketDTO.train_date="+day+"&rand_code=").getJSONObject("data").getJSONArray("data");
            if(rows.length()<2||rows.length()>160||rows.length()!=run.getInt("total_num"))return "";
            JSONArray stops=new JSONArray();
            for(int i=0;i<rows.length();i++){
                JSONObject src=rows.getJSONObject(i),stop=new JSONObject();
                for(String field:new String[]{"station_no","station_train_code","station_name","arrive_day_diff","arrive_time","start_time"}){
                    String val=src.optString(field,"");
                    if(val.length()>40) return "";
                    stop.put(field,val);
                }
                stops.put(stop);
            }
            return new JSONObject().put("day",day).put("number",number).put("from",run.getString("from_station"))
                .put("to",run.getString("to_station")).put("rows",stops).toString();
        } catch(Exception ignored) {
            return "";
        } finally { active.set(false); }
    }
}
