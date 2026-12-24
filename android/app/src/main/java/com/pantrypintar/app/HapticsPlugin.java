package com.pantrypintar.app;

import android.os.Build;
import android.view.HapticFeedbackConstants;
import android.view.View;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/** Android's own touch feedback. The system leaves it out when the user has turned touch feedback off. */
@CapacitorPlugin(name = "RasaHaptics")
public class HapticsPlugin extends Plugin {

    @PluginMethod
    public void play(PluginCall call) {
        int effect = effectFor(call.getString("kind", "tick"));
        View view = getBridge().getWebView();
        view.post(() -> view.performHapticFeedback(effect));
        call.resolve();
    }

    private static int effectFor(String kind) {
        boolean android11 = Build.VERSION.SDK_INT >= Build.VERSION_CODES.R;
        switch (kind) {
            case "long":
                return HapticFeedbackConstants.LONG_PRESS;
            case "select":
                return HapticFeedbackConstants.CONTEXT_CLICK;
            case "success":
                return android11 ? HapticFeedbackConstants.CONFIRM : HapticFeedbackConstants.CONTEXT_CLICK;
            case "reject":
                return android11 ? HapticFeedbackConstants.REJECT : HapticFeedbackConstants.LONG_PRESS;
            default:
                return HapticFeedbackConstants.CLOCK_TICK;
        }
    }
}
