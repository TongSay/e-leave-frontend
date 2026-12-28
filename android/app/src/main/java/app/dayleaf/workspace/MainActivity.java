package app.dayleaf.workspace;

import android.content.pm.ApplicationInfo;
import android.content.pm.PackageManager;
import android.os.Build;
import android.os.Bundle;
import android.webkit.WebSettings;
import androidx.activity.EdgeToEdge;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    private static final int LOCAL_NETWORK_PERMISSION_REQUEST = 1;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
        if ((getApplicationInfo().flags & ApplicationInfo.FLAG_DEBUGGABLE) != 0) {
            // The local simulator backend uses HTTP, while Capacitor serves the app over HTTPS.
            getBridge().getWebView().getSettings()
                    .setMixedContentMode(WebSettings.MIXED_CONTENT_ALWAYS_ALLOW);
            if (Build.VERSION.SDK_INT >= 37
                    && checkSelfPermission("android.permission.ACCESS_LOCAL_NETWORK")
                            != PackageManager.PERMISSION_GRANTED) {
                requestPermissions(
                        new String[] {"android.permission.ACCESS_LOCAL_NETWORK"},
                        LOCAL_NETWORK_PERMISSION_REQUEST);
            }
        }
    }
}
