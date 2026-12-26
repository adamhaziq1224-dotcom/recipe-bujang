package com.pantrypintar.app;

import android.app.Activity;
import android.os.Handler;
import android.os.Looper;
import androidx.core.splashscreen.SplashScreen;
import androidx.core.splashscreen.SplashScreenViewProvider;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/**
 * Keeps Android's start screen on top until the page has drawn the same leaf under it (src/components/Opening.tsx).
 * The app is already drawn behind it, so nothing blinks when it goes.
 */
@CapacitorPlugin(name = "Opening")
public class OpeningPlugin extends Plugin {

    /** Never keep the user waiting behind it when the page fails to load. */
    private static final long LIMIT_MS = 8000;

    private static SplashScreenViewProvider view;
    private static boolean drawn;

    /** Must be called before super.onCreate() of the activity. */
    static void show(Activity activity) {
        view = null;
        drawn = false;
        SplashScreen.installSplashScreen(activity).setOnExitAnimationListener(provider -> {
            view = provider;
            if (drawn) remove();
            else new Handler(Looper.getMainLooper()).postDelayed(() -> { if (view == provider) remove(); }, LIMIT_MS);
        });
    }

    private static void remove() {
        if (view != null) view.remove();
        view = null;
    }

    @PluginMethod
    public void drawn(PluginCall call) {
        getActivity().runOnUiThread(() -> {
            drawn = true;
            remove();
            call.resolve();
        });
    }
}
