package com.findlostpuppy.app;

import android.content.Intent;
import android.content.pm.ApplicationInfo;
import android.os.Build;
import android.os.Bundle;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebView;

import androidx.activity.EdgeToEdge;

import com.getcapacitor.BridgeActivity;
import com.getcapacitor.BridgeWebViewClient;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        EdgeToEdge.enable(this);
        registerPlugin(DeviceSettingsPlugin.class);
        super.onCreate(savedInstanceState);

        // Only allow remote WebView inspection in debuggable builds.
        boolean isDebuggable = (getApplicationInfo().flags & ApplicationInfo.FLAG_DEBUGGABLE) != 0;
        WebView.setWebContentsDebuggingEnabled(isDebuggable);

        // Recover gracefully if the Android WebView renderer process crashes or is killed by the OS.
        if (this.bridge != null && this.bridge.getWebView() != null) {
            this.bridge.setWebViewClient(new BridgeWebViewClient(this.bridge) {
                @Override
                public boolean onRenderProcessGone(WebView view, RenderProcessGoneDetail detail) {
                    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O && !isFinishing() && !isDestroyed()) {
                        recreate();
                        return true;
                    }
                    return super.onRenderProcessGone(view, detail);
                }
            });
        }
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (requestCode == DeviceSettingsPlugin.REQUEST_CODE_ENABLE_LOCATION) {
            DeviceSettingsPlugin.onLocationResolutionResult(resultCode);
        }
    }
}
