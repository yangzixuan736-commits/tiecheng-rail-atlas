package cn.tiecheng.atlas;
import java.io.IOException;
import java.io.Reader;
import org.json.*;

/** Decode only assistant content, never reasoning, tool calls or untrusted markup. */
final class KimiStream11 {
    interface Preview { void show(String answer); }
    static String read(Reader input, Preview preview) throws IOException,JSONException {
        char[] chars=new char[4096]; int size=0,n;
        StringBuilder line=new StringBuilder(),answer=new StringBuilder();
        while((n=input.read(chars))!=-1){
            if((size+=n)>1024*1024)throw new IOException("response limit");
            for(int i=0;i<n;i++){
                char c=chars[i];
                if(c=='\r')continue;
                if(c!='\n'){line.append(c);continue;}
                String s=line.toString();line.setLength(0);
                if(!s.startsWith("data:"))continue;
                String data=s.substring(5).trim();
                if(data.isEmpty())continue;
                if("[DONE]".equals(data))return answer.toString();
                JSONArray choices=new JSONObject(data).optJSONArray("choices");
                if(choices==null||choices.length()==0)continue;
                JSONObject delta=choices.getJSONObject(0).optJSONObject("delta");
                if(delta==null||!(delta.opt("content") instanceof String))continue;
                String content=delta.getString("content");
                if(content.isEmpty())continue;
                answer.append(content);
                if(answer.length()>4096)throw new IOException("answer limit");
                if(answer.length()<=128)preview.show(answer.toString());
            }
        }
        if("data: [DONE]".equals(line.toString().trim()))return answer.toString();
        throw new IOException("incomplete");
    }
}
