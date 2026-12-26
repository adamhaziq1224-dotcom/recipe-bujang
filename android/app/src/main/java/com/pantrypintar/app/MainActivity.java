package com.pantrypintar.app;

import android.os.Bundle;
import androidx.activity.EdgeToEdge;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        OpeningPlugin.show(this);
        registerPlugin(HapticsPlugin.class);
        registerPlugin(SharePlugin.class);
        registerPlugin(OpeningPlugin.class);
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
    }
}
