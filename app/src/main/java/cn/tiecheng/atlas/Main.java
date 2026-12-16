package cn.tiecheng.atlas;
import android.app.Activity;
import android.os.Bundle;
import android.content.Intent;
import android.net.Uri;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowInsets;
import android.webkit.*;
import android.widget.Toast;
import java.net.*;
import java.io.*;
import java.util.concurrent.atomic.AtomicBoolean;
import org.json.*;

public class Main extends Activity {
    private static final String START_PAGE = "file:///android_asset/index.html";
    private WebView web;
    private BackupFiles backups;
    private TravelTools tools;
    private final AtomicBoolean asking = new AtomicBoolean();
    private volatile HttpURLConnection request;
    private volatile boolean closed;
    @Override protected void onSaveInstanceState(Bundle state) {
        super.onSaveInstanceState(state);backups.saveState(state);tools.saveState(state);
    }
    @Override protected void onActivityResult(int request,int result,Intent data) {
        super.onActivityResult(request,result,data);
        backups.result(request,result,data);
        tools.result(request,result,data);
    }
    private boolean pageReady;
    private String cardToOpen;
    private void acceptCardIntent(Intent i) {
        if (i!=null && DepartureReminder.OPEN.equals(i.getAction())) {
            Uri uri=i.getData();
            if (uri==null || !"tiecheng".equals(uri.getScheme()) || !"card".equals(uri.getAuthority())
                || uri.getPathSegments().size()!=1) return;
            String id=uri.getLastPathSegment();
            if (id!=null && id.matches("[1-9][0-9]{0,15}")) cardToOpen=id;
        }
    }
    private void showPendingCard() {
        if (!closed && pageReady && cardToOpen!=null) {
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
        android.content.Context app=getApplicationContext();
        new Thread(()->{
            CardImages.clearExpired(app);
            BackupFiles.clearExpired(app);
            TravelTools.clearExpired(app);
        },"rail-expired-files").start();
        acceptCardIntent(getIntent());
        web = new WebView(this);
        tools = new TravelTools(this,web,state);
        web.setImportantForAutofill(View.IMPORTANT_FOR_AUTOFILL_NO_EXCLUDE_DESCENDANTS);
        web.setSaveEnabled(false);
        web.setBackgroundColor(0xff061122);
        if (android.os.Build.VERSION.SDK_INT < 35) {
            getWindow().setStatusBarColor(0xff061122);
            getWindow().setNavigationBarColor(0xff081526);
        }
        setContentView(web);
        if (android.os.Build.VERSION.SDK_INT >= 35) web.setOnApplyWindowInsetsListener((view,insets)->{
            android.graphics.Insets pad=insets.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout());
            view.setPadding(pad.left,pad.top,pad.right,pad.bottom);
            return insets;
        });
        WebSettings settings=web.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        // Bundled android_asset files remain accessible with general file access off.
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setAllowFileAccessFromFileURLs(false);
        settings.setAllowUniversalAccessFromFileURLs(false);
        settings.setBlockNetworkLoads(true);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        web.setWebViewClient(new WebViewClient(){
            @Override public void onPageFinished(WebView view,String url) {
                if(!closed && START_PAGE.equals(url)) {pageReady=true;showPendingCard();backups.pageReady(web);}
            }
            @Override public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest r){
                Uri uri=r.getUrl();
                if(!closed && r.isForMainFrame() && r.hasGesture() && "https".equals(uri.getScheme()) && uri.getHost()!=null) {
                    try {startActivity(new Intent(Intent.ACTION_VIEW,uri));}
                    catch(RuntimeException e){Toast.makeText(Main.this,"请先安装可打开网页的浏览器",Toast.LENGTH_SHORT).show();}
                }
                return true;
            }
        });
        web.addJavascriptInterface(new Bridge(),"RailAndroid");
        web.loadUrl(START_PAGE);
    }
    @Override protected void onDestroy() {
        closed=true;
        pageReady=false;
        backups.close();
        tools.close();
        HttpURLConnection active=request;
        if (active!=null) new Thread(active::disconnect,"rail-cancel-request").start();
        web.removeJavascriptInterface("RailAndroid");
        web.stopLoading();
        if (web.getParent() instanceof ViewGroup) ((ViewGroup)web.getParent()).removeView(web);
        web.destroy();
        super.onDestroy();
    }
    public class Bridge {
        @JavascriptInterface public boolean pinRailWidget() { return RailWidget.request(Main.this); }
        @JavascriptInterface public boolean widgetCard(String data){return RailWidget.update(Main.this,data);}
        @JavascriptInterface public void stationFile(String text){runOnUiThread(()->tools.city(text));}
        @JavascriptInterface public void chooseImage(String id){runOnUiThread(()->tools.choose(id));}
        @JavascriptInterface public void takePhoto(String id){runOnUiThread(()->tools.takePhoto(id));}
        @JavascriptInterface public String readImageChunk(String id,int offset){return tools.imageChunk(id,offset);}
        @JavascriptInterface public void refreshTrain(String id,String code,String day){tools.refreshTrain(id,code,day);}
        @JavascriptInterface public void railData10(String id,String day,String from,String to){tools.railData10(id,day,from,to);}
        @JavascriptInterface public void updateSchedule10(String id){tools.updateSchedule10(id);}
        @JavascriptInterface public void scheduleMeta11(String id,boolean wifi){tools.schedule11(id,"",wifi,false,false);}
        @JavascriptInterface public void syncSchedule11(String id,String digest,boolean wifi,boolean auto,boolean reuse){
            tools.schedule11(id,digest,wifi,auto,reuse);
        }
        @JavascriptInterface public void clearSchedule11(String id){tools.clearSchedule11(id);}
        @JavascriptInterface public void optionalData(String id,String url){tools.download(id,url);}
        @JavascriptInterface public void vision(String id,String key,String prompt,String jpeg){tools.identify(id,key,prompt,jpeg);}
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
                if(clipboard==null)return;
                android.content.ClipData clip=android.content.ClipData.newPlainText("铁程查询条件",value);
                android.os.PersistableBundle extras=new android.os.PersistableBundle();
                extras.putBoolean(android.content.ClipDescription.EXTRA_IS_SENSITIVE,true);
                clip.getDescription().setExtras(extras);
                clipboard.setPrimaryClip(clip);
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
            if(closed || !asking.compareAndSet(false,true))return;
            new Thread(()->{
                try {
                    reply(askKimi(key,question,context));
                } catch(Exception e) {
                    reply("暂时无法连接模型服务。你仍可使用本机规划和线路图鉴。");
                }
            },"rail-kimi").start();
        }
    }
    private String askKimi(String key,String question,String context) throws IOException,JSONException {
        URL endpoint = new URL("https://api.moonshot.cn/v1/chat/completions");
        HttpURLConnection c = (HttpURLConnection)endpoint.openConnection();
        request = c;
        try {
            if (closed) throw new IOException("activity closed");
            c.setUseCaches(false);
            c.setInstanceFollowRedirects(false);
            c.setRequestMethod("POST");
            c.setDoOutput(true);
            c.setConnectTimeout(12000);
            c.setReadTimeout(70000);
            c.setRequestProperty("Authorization","Bearer "+key);
            c.setRequestProperty("Content-Type","application/json");
            JSONArray messages = new JSONArray()
                .put(new JSONObject().put("role","system").put("content",context))
                .put(new JSONObject().put("role","user").put("content",question));
            byte[] body = new JSONObject().put("model","kimi-k3.1-pro").put("messages",messages)
                .put("stream",true).put("reasoning_effort","low").put("max_completion_tokens",2048).toString().getBytes("UTF-8");
            try (OutputStream out=c.getOutputStream()) {out.write(body);}
            int status=c.getResponseCode();
            if (status!=200) return "Kimi 返回 "+status+"，请检查 Moonshot API Key、余额和模型权限。";
            if(c.getContentType()!=null && c.getContentType().contains("text/event-stream")){
                try(Reader input=new InputStreamReader(c.getInputStream(),"UTF-8")){
                    return KimiStream11.read(input,partial->runOnUiThread(()->{
                        if(!closed)web.evaluateJavascript("window.previewKimi11("+JSONObject.quote(partial)+")",null);
                    }));
                }
            }
            String data;
            try (Reader in=new InputStreamReader(c.getInputStream(),"UTF-8")) {data=readReply(in);}
            String answer=new JSONObject(data).getJSONArray("choices").getJSONObject(0)
                .getJSONObject("message").optString("content","");
            return answer.trim().isEmpty()?"Kimi 未返回完整建议，请缩短需求后重试。":answer;
        } finally {
            request=null;
            c.disconnect();
        }
    }
    static String readReply(Reader in) throws IOException {
        StringBuilder result = new StringBuilder();
        char[] chunk = new char[8192];
        int count;
        while ((count=in.read(chunk))!=-1) {
            if (result.length()+count>1024*1024) throw new IOException("response size limit");
            result.append(chunk,0,count);
        }
        return result.toString();
    }
    private void reply(String s) {
        runOnUiThread(()->{
            asking.set(false);
            if (!closed) web.evaluateJavascript("window.receiveAI("+JSONObject.quote(s)+")",null);
        });
    }
    @Override public void onBackPressed(){
        web.evaluateJavascript("window.backToHome()",v->{if(!closed && !"true".equals(v))super.onBackPressed();});
    }
}
