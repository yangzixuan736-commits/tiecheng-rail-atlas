package cn.tiecheng.atlas;
import android.app.Activity;
import android.os.Bundle;
import android.content.Intent;
import android.net.Uri;
import android.view.WindowInsets;
import android.webkit.*;
import android.widget.Toast;
import java.net.*;
import java.io.*;
import org.json.*;

public class Main extends Activity {
    private WebView web;
    private BackupFiles backups;
    @Override protected void onSaveInstanceState(Bundle state) {
        super.onSaveInstanceState(state);backups.saveState(state);
    }
    @Override protected void onActivityResult(int request,int result,Intent data) {
        super.onActivityResult(request,result,data);
        backups.result(request,result,data);
    }
    private boolean pageReady;
    private String cardToOpen;
    private void acceptCardIntent(Intent i) {
        if (i!=null && DepartureReminder.OPEN.equals(i.getAction()) && i.getData()!=null) {
            String id=i.getData().getLastPathSegment();
            if (id!=null && id.matches("[1-9][0-9]{0,15}")) cardToOpen=id;
        }
    }
    private void showPendingCard() {
        if (pageReady && cardToOpen!=null) {
            String id=cardToOpen;
            cardToOpen=null;
            getIntent().setAction(null);
            web.evaluateJavascript("window.openReminderCard && window.openReminderCard("+JSONObject.quote(id)+")",null);
        }
    }
    @Override protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);acceptCardIntent(intent);showPendingCard();
    }
    private void refreshReminderStatus() {
        if(pageReady) web.evaluateJavascript("window.refreshReminderStatus && window.refreshReminderStatus()",null);
    }
    @Override protected void onResume() {
        super.onResume();refreshReminderStatus();
    }
    @Override public void onRequestPermissionsResult(int request,String[] permissions,int[] grants) {
        super.onRequestPermissionsResult(request,permissions,grants);
        if(request==504) refreshReminderStatus();
    }
    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        backups=new BackupFiles(this,state);
        acceptCardIntent(getIntent());
        web = new WebView(this);
        web.setBackgroundColor(0xfff4f3ec);
        setContentView(web);
        if (android.os.Build.VERSION.SDK_INT >= 35) web.setOnApplyWindowInsetsListener((view,insets)->{
            android.graphics.Insets pad=insets.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout());
            view.setPadding(pad.left,pad.top,pad.right,pad.bottom);
            return insets;
        });
        WebSettings settings=web.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowContentAccess(false);
        settings.setAllowUniversalAccessFromFileURLs(false);
        web.setWebViewClient(new WebViewClient(){
            @Override public void onPageFinished(WebView view,String url) {
                if("file:///android_asset/index.html".equals(url)) {pageReady=true;showPendingCard();backups.pageReady(web);}
            }
            @Override public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest r){
                Uri uri=r.getUrl();
                if(r.isForMainFrame() && "https".equals(uri.getScheme())) {
                    try {startActivity(new Intent(Intent.ACTION_VIEW,uri));} catch(RuntimeException ignored){}
                }
                return true;
            }
        });
        web.addJavascriptInterface(new Bridge(),"RailAndroid");
        web.loadUrl("file:///android_asset/index.html");
    }
    public class Bridge {
        @JavascriptInterface public void exportBackup(String text){runOnUiThread(()->backups.exportFile(text));}
        @JavascriptInterface public void pickBackup(){runOnUiThread(()->backups.pickFile());}
        @JavascriptInterface public String readBackupChunk(int offset){return backups.chunk(offset);}
        @JavascriptInterface public String reconcileDepartureReminders(String payload) {
            return DepartureReminder.reconcile(Main.this,payload);
        }
        @JavascriptInterface public boolean remindersAllowed() {return DepartureReminder.allowed(Main.this);}
        @JavascriptInterface public void requestReminderPermission() {runOnUiThread(()->{
            DepartureReminder.notifications(Main.this);
            if (android.os.Build.VERSION.SDK_INT>=33 &&
                checkSelfPermission(android.Manifest.permission.POST_NOTIFICATIONS)!=android.content.pm.PackageManager.PERMISSION_GRANTED)
                requestPermissions(new String[]{android.Manifest.permission.POST_NOTIFICATIONS},504);
            else refreshReminderStatus();
        });}
        @JavascriptInterface public void openReminderSettings() {runOnUiThread(()->{
            try {startActivity(new Intent(android.provider.Settings.ACTION_APP_NOTIFICATION_SETTINGS)
                .putExtra(android.provider.Settings.EXTRA_APP_PACKAGE,getPackageName()));}
            catch(RuntimeException e){Toast.makeText(Main.this,"请在系统设置中开启铁程通知",Toast.LENGTH_LONG).show();}
        });}
        @JavascriptInterface public void shareCardImage(String dataUrl) {
            runOnUiThread(()->CardImages.share(Main.this,dataUrl));
        }
        @JavascriptInterface public void shareCard(String text) {runOnUiThread(()->{
            Intent send=new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT,text);
            try {startActivity(Intent.createChooser(send,"分享乘车卡"));}
            catch(RuntimeException e){Toast.makeText(Main.this,"未找到可分享的应用",Toast.LENGTH_SHORT).show();}
        });}
        @JavascriptInterface public void copyConditions(String value) {
            runOnUiThread(()->{
                android.content.ClipboardManager clipboard=(android.content.ClipboardManager)getSystemService(CLIPBOARD_SERVICE);
                if(clipboard!=null)clipboard.setPrimaryClip(android.content.ClipData.newPlainText("铁程查询条件",value));
            });
        }
        @JavascriptInterface public void book(){runOnUiThread(()->{
            try {
                Intent app=getPackageManager().getLaunchIntentForPackage("com.MobileTicket");
                if(app!=null){startActivity(app);return;}
            }catch(RuntimeException ignored){}
            try{startActivity(new Intent(Intent.ACTION_VIEW,Uri.parse("https://www.12306.cn/")));}
            catch(RuntimeException e){Toast.makeText(Main.this,"请在浏览器中打开 www.12306.cn",Toast.LENGTH_LONG).show();}
        });}
        @JavascriptInterface public void ask(String key,String question,String context){
            new Thread(()->{
                HttpURLConnection c=null;
                try{
                    c=(HttpURLConnection)new URL("https://api.moonshot.cn/v1/chat/completions").openConnection();
                    c.setInstanceFollowRedirects(false);
                    c.setRequestMethod("POST");c.setDoOutput(true);
                    c.setConnectTimeout(12000);c.setReadTimeout(70000);
                    c.setRequestProperty("Authorization","Bearer "+key);c.setRequestProperty("Content-Type","application/json");
                    JSONArray messages=new JSONArray().put(new JSONObject().put("role","system").put("content",context)).put(new JSONObject().put("role","user").put("content",question));
                    byte[] body=new JSONObject().put("model","kimi-k3.1-pro").put("messages",messages).put("reasoning_effort","low").put("max_completion_tokens",2048).toString().getBytes("UTF-8");
                    try(OutputStream out=c.getOutputStream()){out.write(body);}
                    int status=c.getResponseCode();if(status!=200){reply("Kimi 返回 "+status+"，请检查 Moonshot API Key、余额和模型权限。");return;}
                    StringBuilder s=new StringBuilder();
                    try(BufferedReader in=new BufferedReader(new InputStreamReader(c.getInputStream(),"UTF-8"))){String line;while((line=in.readLine())!=null)s.append(line);}
                    String answer=new JSONObject(s.toString()).getJSONArray("choices").getJSONObject(0).getJSONObject("message").optString("content","");
                    reply(answer.trim().isEmpty()?"Kimi 未返回完整建议，请缩短需求后重试。":answer);
                }catch(Exception e){reply("暂时无法连接模型服务。你仍可使用本机规划和线路图鉴。");}
                finally{if(c!=null)c.disconnect();}
            }).start();
        }
    }
    private void reply(String s){runOnUiThread(()->{if(!isDestroyed())web.evaluateJavascript("window.receiveAI("+JSONObject.quote(s)+")",null);});}
    @Override public void onBackPressed(){
        web.evaluateJavascript("window.backToHome()",v->{if(!"true".equals(v))super.onBackPressed();});
    }
}
