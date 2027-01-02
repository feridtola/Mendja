package com.feridtola.mendja;

import android.app.Activity;
import android.content.Context;
import android.content.BroadcastReceiver;
import android.content.Intent;
import android.content.IntentFilter;
import android.media.AudioManager;
import android.media.MediaPlayer;
import android.os.Handler;
import android.os.Looper;
import android.webkit.JavascriptInterface;

// One loop survives the transition from the native welcome screen to the local player.
final class Music {
    private static final Handler main = new Handler(Looper.getMainLooper());
    private static Activity visible;
    private static MediaPlayer loop;
    private static float gain;
    private static final Object fade = new Object();
    private final Activity owner;
    private String mode = "browse";

    private final BroadcastReceiver ringer = new BroadcastReceiver() {
        @Override public void onReceive(Context context, Intent intent) {
            if ("browse".equals(mode)) update();
        }
    };

    Music(Activity owner) { this.owner = owner; }

    void enter() {
        visible = owner;
        owner.registerReceiver(ringer,new IntentFilter(AudioManager.RINGER_MODE_CHANGED_ACTION),
            Context.RECEIVER_NOT_EXPORTED);
        update();
    }

    void leave() {
        owner.unregisterReceiver(ringer);
        if (visible != owner) return;
        visible = null;
        main.removeCallbacksAndMessages(fade);
        if (loop != null) loop.pause();
        gain = 0;
    }

    private boolean enabled() {
        return owner.getSharedPreferences("audio",Context.MODE_PRIVATE).getBoolean("music",true);
    }

    @JavascriptInterface public boolean enabledMusic() { return enabled(); }

    @JavascriptInterface public void mix(String state, boolean enabled) {
        main.post(() -> {
            if (owner.isDestroyed()) return;
            boolean rewind = "rewind".equals(state);
            mode = rewind ? "pause" : state;
            owner.getSharedPreferences("audio",Context.MODE_PRIVATE).edit().putBoolean("music",enabled).apply();
            update();
            if (rewind && visible == owner && loop != null) loop.seekTo(0);
        });
    }

    private void update() {
        if (visible != owner) return;
        main.removeCallbacksAndMessages(fade);
        AudioManager audio = owner.getSystemService(AudioManager.class);
        boolean narration = "voice".equals(mode);
        boolean ambient = "browse".equals(mode) && audio.getRingerMode() == AudioManager.RINGER_MODE_NORMAL
            && (loop != null && loop.isPlaying() || !audio.isMusicActive());
        if (!enabled() || !(narration || ambient)) {
            if (loop != null) loop.pause();
            gain = 0;
            return;
        }
        if (loop == null) {
            loop = MediaPlayer.create(owner.getApplicationContext(),R.raw.qetesi);
            if (loop == null) return;
            loop.setLooping(true);
        }
        float target = narration ? 0.05f : 0.16f;
        gain = Math.min(gain,target);
        loop.setVolume(gain,gain);
        if (!loop.isPlaying()) loop.start();
        float from = gain;
        for (int i=1;i<=30;i++) {
            float level = from + (target-from)*i/30;
            main.postAtTime(() -> {
                gain = level;
                loop.setVolume(level,level);
            },fade,android.os.SystemClock.uptimeMillis()+i*(narration ? 15 : 50));
        }
    }
}
