package cn.tiecheng.atlas;

import android.app.Activity;
import android.app.KeyguardManager;
import android.content.Intent;
import android.content.SharedPreferences;
import android.hardware.biometrics.BiometricManager;
import android.hardware.biometrics.BiometricPrompt;
import android.os.Build;
import android.os.CancellationSignal;
import android.view.View;
import android.view.WindowManager;
import android.webkit.WebView;
import android.widget.Toast;

/** Lock the activity with Android's own authentication. No PIN, fingerprint or image is retained. */
final class Privacy15 {
    private static final int REQUEST=1515;
    private final Activity activity;
    private final WebView web;
    private final SharedPreferences prefs;
    private boolean prompting, configuring, covered;
    private CancellationSignal signal;
    Privacy15(Activity a,WebView w){
        activity=a;web=w;prefs=a.getSharedPreferences("privacy15",0);
        if(enabled())cover();
    }
    boolean enabled(){return prefs.getBoolean("lock",false);}
    private void cover(){
        covered=true;
        web.setVisibility(View.INVISIBLE);
        activity.getWindow().addFlags(WindowManager.LayoutParams.FLAG_SECURE);
    }
    void stopped(){if(enabled())cover();}
    void resumed(){if(covered&&!prompting)request(false);}
    void configure(){if(!prompting&&!covered)request(true);}
    @SuppressWarnings("deprecation")
    private void request(boolean change){
        configuring=change;prompting=true;
        KeyguardManager k=activity.getSystemService(KeyguardManager.class);
        String title=change?(enabled()?"关闭铁程应用锁":"开启铁程应用锁"):"解锁铁程";
        if(k==null||!k.isDeviceSecure()){
            Toast.makeText(activity,"请先在系统设置启用设备锁屏，再打开铁程",Toast.LENGTH_LONG).show();
            finish(false);return;
        }
        try{
            if(Build.VERSION.SDK_INT>=30){
                signal=new CancellationSignal();
                new BiometricPrompt.Builder(activity).setTitle(title)
                    .setAllowedAuthenticators(BiometricManager.Authenticators.BIOMETRIC_STRONG|BiometricManager.Authenticators.DEVICE_CREDENTIAL)
                    .build().authenticate(signal,activity.getMainExecutor(),new BiometricPrompt.AuthenticationCallback(){
                        @Override public void onAuthenticationSucceeded(BiometricPrompt.AuthenticationResult result){finish(true);}
                        @Override public void onAuthenticationError(int error,CharSequence message){finish(false);}
                    });
            }else{
                Intent intent=k.createConfirmDeviceCredentialIntent(title,"验证手机锁屏凭据");
                if(intent==null){finish(false);return;}
                activity.startActivityForResult(intent,REQUEST);
            }
        }catch(RuntimeException unavailable){finish(false);}
    }
    boolean result(int request,int result){
        if(request!=REQUEST)return false;
        if(prompting&&Build.VERSION.SDK_INT<30)finish(result==Activity.RESULT_OK);
        return true;
    }
    private void finish(boolean ok){
        if(!prompting||activity.isFinishing()||activity.isDestroyed())return;
        prompting=false;signal=null;
        if(configuring){
            configuring=false;
            if(ok){
                boolean saved=prefs.edit().putBoolean("lock",!enabled()).commit();
                Toast.makeText(activity,saved?(enabled()?"已开启应用锁":"已关闭应用锁"):"设置保存失败",Toast.LENGTH_SHORT).show();
            }
            web.evaluateJavascript("window.privacyStatus15&&window.privacyStatus15()",null);
        }else if(!ok){activity.finish();return;}
        if(enabled())activity.getWindow().addFlags(WindowManager.LayoutParams.FLAG_SECURE);
        else activity.getWindow().clearFlags(WindowManager.LayoutParams.FLAG_SECURE);
        if(ok||!covered){
            covered=false;
            web.setVisibility(View.VISIBLE);
        }else activity.finish();
    }
    void close(){prompting=false;if(signal!=null)signal.cancel();}
}
