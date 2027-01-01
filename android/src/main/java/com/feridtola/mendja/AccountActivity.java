package com.feridtola.mendja;

import android.app.*;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.security.keystore.*;
import android.text.InputType;
import android.util.Base64;
import android.view.*;
import android.widget.*;
import java.io.*;
import java.net.*;
import java.security.*;
import java.util.concurrent.*;
import javax.crypto.*;
import javax.crypto.spec.GCMParameterSpec;
import org.json.JSONObject;
import static java.nio.charset.StandardCharsets.UTF_8;

public class AccountActivity extends Activity {
    private final Music music = new Music(this);
    @Override protected void onResume() { super.onResume(); music.enter(); }
    @Override protected void onPause() { music.leave(); super.onPause(); }

    private static final String CALLBACK = "com.feridtola.mendja://auth/callback";
    private static final String ALIAS = "mendja.auth";
    private static final ExecutorService worker = Executors.newSingleThreadExecutor();
    private JSONObject config, session;
    private LinearLayout box;
    private String address = "", verifier, notice = "";
    private boolean registering, emailExpanded;
    private boolean busy;

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_SECURE);
        ScrollView scroll = new ScrollView(this);
        MainActivity.insets(scroll);
        box = new LinearLayout(this);
        box.setOrientation(LinearLayout.VERTICAL);
        box.setPadding(dp(22),dp(22),dp(22),dp(32));
        scroll.setBackgroundColor(0xff031124);
        scroll.addView(box);
        setContentView(scroll);
        try {
            config = new JSONObject(read(getAssets().open("mobile.json")));
            String stored = getPreferences(0).getString("session",null);
            if (stored != null && config.has("url")) {
                JSONObject saved = new JSONObject(crypt(stored,false));
                if (config.getString("url").equals(saved.getString("url"))) session = saved;
            }
        } catch (Exception e) { clear(); }
        boolean profile = getIntent().getBooleanExtra("profile",false);
        if (session != null && !profile) { home(); return; }
        if (state != null) {
            emailExpanded = state.getBoolean("emailExpanded");
            notice = state.getString("notice","");
            verifier = state.getString("pkce");
            address = state.getString("email",""); registering = state.getBoolean("register");
        }
        render();
        callback(getIntent());
    }
    @Override protected void onSaveInstanceState(Bundle out) {
        super.onSaveInstanceState(out);
        out.putBoolean("emailExpanded",emailExpanded);
        out.putString("notice",notice);
        out.putString("pkce",verifier);
        out.putString("email",address); out.putBoolean("register",registering);
    }
    @Override protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        callback(intent);
    }
    private void restart() {
        startActivity(new Intent(this, AccountActivity.class)
            .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TASK));
        finish();
    }
    private void home() {
        startActivity(new Intent(this, MainActivity.class)
            .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TASK));
        finish();
    }
    private int dp(int size) { return Math.round(size * getResources().getDisplayMetrics().density); }
    private void label(String s,int size) {
        TextView t = new TextView(this);
        t.setTextSize(size); t.setText(s); t.setTextColor(0xffedf5ff);
        t.setPadding(0,dp(8),0,dp(12)); t.setGravity(Gravity.CENTER);
        box.addView(t);
    }
    private Button button(String text,Runnable click) {
        Button b = new Button(this);
        b.setText(text); b.setAllCaps(false);
        b.setOnClickListener(v -> click.run());
        b.setTextColor(0xffedf5ff);
        b.setTextSize(15);
        b.setMinHeight(dp(48));
        b.setMinimumHeight(dp(48));
        b.setTypeface(android.graphics.Typeface.DEFAULT_BOLD);
        color(b,0xff1b3047);
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(-1,LinearLayout.LayoutParams.WRAP_CONTENT);
        lp.bottomMargin = dp(10);
        box.addView(b,lp);
        return b;
    }
    private void color(Button b,int background) {
        android.graphics.drawable.GradientDrawable surface = new android.graphics.drawable.GradientDrawable();
        surface.setCornerRadius(dp(14));
        if (background == 0xff031124) surface.setStroke(dp(1),0xffedf5ff); surface.setColor(background);
        b.setBackground(new android.graphics.drawable.RippleDrawable(
            android.content.res.ColorStateList.valueOf(0x30777777),surface,null));
        b.setTextColor((background==0xff1b3047 || background==0xff031124) ? 0xffedf5ff : 0xff0d1626);
    }
    private Button option(String title,Runnable action,int image,int background) {
        Button b = button(title,action);
        color(b,background);
        b.setGravity(Gravity.START | Gravity.CENTER_VERTICAL);
        b.setPadding(dp(18),dp(8),dp(12),dp(8));
        android.graphics.drawable.Drawable mark = getDrawable(image);
        mark.setBounds(0,0,dp(22),dp(22));
        b.setCompoundDrawablePadding(dp(12));
        b.setCompoundDrawablesRelative(mark,null,null,null);
        return b;
    }

    private void welcomeScene() {
        FrameLayout scene = new FrameLayout(this) {
            @Override protected void onMeasure(int width,int height) {
                int size = MeasureSpec.getSize(width);
                super.onMeasure(width,MeasureSpec.makeMeasureSpec(size,MeasureSpec.EXACTLY));
            }
        };
        ImageView lake = new ImageView(this);
        lake.setImageResource(R.drawable.welcome);
        lake.setScaleType(ImageView.ScaleType.CENTER_CROP);
        scene.addView(lake,new FrameLayout.LayoutParams(-1,-1));
        android.graphics.drawable.GradientDrawable fade = new android.graphics.drawable.GradientDrawable(
            android.graphics.drawable.GradientDrawable.Orientation.TOP_BOTTOM,
            new int[]{0x00031124,0x00031124,0x00031124,0x00031124,0xff031124});
        scene.setForeground(fade);
        LinearLayout brand = new LinearLayout(this);
        brand.setGravity(Gravity.CENTER);
        ImageView icon = new ImageView(this);
        icon.setImageResource(R.drawable.mendja);
        icon.setClipToOutline(true);
        icon.setOutlineProvider(new ViewOutlineProvider() {
            @Override public void getOutline(View view,android.graphics.Outline outline) {
                outline.setRoundRect(0,0,view.getWidth(),view.getHeight(),dp(11));
            }
        });
        brand.addView(icon,dp(42),dp(42));
        TextView name = new TextView(this);
        name.setText("Mendja"); name.setTextSize(27); name.setTextColor(0xffffffff);
        name.setTypeface(android.graphics.Typeface.DEFAULT_BOLD);
        name.setPadding(dp(10),0,0,0);
        brand.addView(name);
        FrameLayout.LayoutParams top = new FrameLayout.LayoutParams(-1,-2);
        top.topMargin = dp(18);
        scene.addView(brand,top);
        LinearLayout.LayoutParams full = new LinearLayout.LayoutParams(-1,-2);
        full.setMargins(-dp(22),-dp(22),-dp(22),0);
        box.addView(scene,full);
        TextView greeting = new TextView(this);
        greeting.setText("Mirë se erdhe"); greeting.setTextSize(34);
        greeting.setTextColor(0xffffffff); greeting.setGravity(Gravity.CENTER);
        greeting.setTypeface(android.graphics.Typeface.DEFAULT_BOLD);
        greeting.setPadding(0,0,0,dp(18));
        box.addView(greeting,-1,-2);
    }

    private void render() {
        box.removeAllViews();

        if (busy) { box.addView(new ProgressBar(this)); return; }
        if (session != null) {
            label("Llogaria",28);
            label(session.optString("email","Llogari aktive"),18);
            button("Dil nga llogaria",() -> { clear(); restart(); });
            button("Fshi llogarinë",() -> new AlertDialog.Builder(this)
                .setMessage("Të fshihet llogaria? Të dhënat lokale mbeten në pajisje.")
                .setNegativeButton("Anulo",null)
                .setPositiveButton("Fshi përgjithmonë",(d,i) -> run(this::deleteAccount)).show());
            button("Kthehu",this::finish);
            return;
        }
        welcomeScene();
        option("Vazhdo si vizitor",this::home,R.drawable.guest,0xff94ffc7);
        if (config != null && config.has("url")) {
            option("Vazhdo me Google",() -> oauth("google"),R.drawable.google_mark,0xffffffff);
            Button apple = option("Vazhdo me Apple · Së shpejti",() -> {},R.drawable.apple,0xff1b3047);
            apple.setEnabled(false);
            apple.setTextColor(0xffb5c7d9);
            Button toggle = option("Vazhdo me Email" + (emailExpanded ? "   ⌃" : "   ⌄"),() -> {
                emailExpanded = !emailExpanded;
                notice = "";
                render();
            },R.drawable.mail,0xff031124);
            toggle.setContentDescription("Vazhdo me Email, " + (emailExpanded ? "hapur" : "mbyllur"));
            if (!notice.isEmpty()) label(notice,15);
            if (emailExpanded) emailForm();
        } else label("Hyrja online nuk është konfiguruar ende.",16);
        label("Ditari dhe të preferuarat mbeten në këtë pajisje.",15);
    }
    private void emailForm() {
        EditText mail = new EditText(this);
        mail.setSingleLine(); mail.setHint("Email"); mail.setText(address);
        mail.setInputType(InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_VARIATION_EMAIL_ADDRESS);
        mail.addTextChangedListener(new android.text.TextWatcher() {
            public void beforeTextChanged(CharSequence s,int start,int count,int after) {}
            public void onTextChanged(CharSequence s,int start,int before,int count) { address = s.toString(); }
            public void afterTextChanged(android.text.Editable s) {}
        });
        box.addView(mail);
        EditText pass = new EditText(this);
        pass.setSingleLine(); pass.setHint("Fjalëkalimi");
        pass.setInputType(InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_VARIATION_PASSWORD);
        pass.setSaveEnabled(false);
        box.addView(pass);
        if (registering) label("Përdor të paktën 8 karaktere.",14);
        color(button(registering ? "Krijo llogarinë" : "Hyr me email",() -> {
            address = mail.getText().toString().trim();
            String password = pass.getText().toString();
            if (!android.util.Patterns.EMAIL_ADDRESS.matcher(address).matches()) {
                mail.setError("Kontrollo emailin."); return;
            }
            if (password.isEmpty() || (registering && password.length()<8)) {
                pass.setError("Kontrollo fjalëkalimin."); return;
            }
            notice = "";
            run(() -> email(password));
        }),0xff94dfd6);
        button(registering ? "Ke llogari? Hyr" : "Nuk ke llogari? Regjistrohu",() -> {
            address = mail.getText().toString().trim();
            registering = !registering; notice = ""; render();
        });
    }
    private void email(String password) throws Exception {
        JSONObject fields = new JSONObject().put("email",address).put("password",password);
        String path = "/auth/v1/token?grant_type=password";
        if (registering) {
            path = "/auth/v1/signup?redirect_to="+Uri.encode(CALLBACK);
            fields.put("code_challenge",challenge()).put("code_challenge_method","s256");
        }
        JSONObject data = post(path,fields,null);
        if (registering && !data.has("refresh_token")) {
            registering = false;
            notice = "Kontrollo emailin dhe hap lidhjen për të konfirmuar llogarinë. Pastaj hyr me fjalëkalimin tënd.";
        } else save(data);
    }
    private void error() {
        Toast.makeText(this,"Veprimi dështoi. Kontrollo lidhjen dhe provo përsëri.",Toast.LENGTH_LONG).show();
    }
    private interface Request { void execute() throws Exception; }
    private void run(Request job) {
        if (busy) return;
        busy = true;
        render();
        boolean signingIn = session == null;
        worker.execute(() -> {
            boolean ok = false;
            try { job.execute(); ok = true; } catch (Exception ignored) {}
            final boolean success = ok;
            runOnUiThread(() -> {
                if (isDestroyed()) return;
                busy = false;
                if (success && signingIn && session != null) { home(); return; }
                if (success && !signingIn && session == null) { restart(); return; }
                render(); if (!success && notice.isEmpty()) error();
            });
        });
    }
    private static String read(InputStream stream) throws IOException {
        try (InputStream in = stream; ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            byte[] buf = new byte[4096];
            for (int n; (n=in.read(buf))!=-1;) out.write(buf,0,n);
            return out.toString("UTF-8");
        }
    }
    private JSONObject post(String path,JSONObject body,String token) throws Exception {
        HttpURLConnection c = (HttpURLConnection)new URL(config.getString("url")+path).openConnection();
        try {
            c.setInstanceFollowRedirects(false);
            c.setRequestMethod("POST"); c.setDoOutput(true);
            c.setConnectTimeout(15000); c.setReadTimeout(20000);
            c.setRequestProperty("Content-Type","application/json");
            c.setRequestProperty("apikey",config.getString("key"));
            if (token != null) c.setRequestProperty("Authorization","Bearer "+token);
            try (OutputStream out = c.getOutputStream()) { out.write(body.toString().getBytes(UTF_8)); }
            if (c.getResponseCode()/100 != 2) {
                InputStream stream = c.getErrorStream();
                if (stream != null) {
                    switch (new JSONObject(read(stream)).optString("error_code")) {
                        case "email_not_confirmed": notice = "Konfirmo emailin para se të hysh."; break;
                        case "invalid_credentials": notice = "Emaili ose fjalëkalimi nuk është i saktë."; break;
                        case "over_email_send_rate_limit":
                        case "over_request_rate_limit": notice = "Prit pak para se të provosh përsëri."; break;
                        case "weak_password": notice = "Zgjidh një fjalëkalim më të fortë."; break;
                    }
                }
                throw new IOException();
            }
            String data = read(c.getInputStream());
            return data.isEmpty() ? new JSONObject() : new JSONObject(data);
        } finally { c.disconnect(); }
    }
    private static String b64(byte[] data) {
        return Base64.encodeToString(data,Base64.URL_SAFE | Base64.NO_WRAP | Base64.NO_PADDING);
    }
    private String challenge() throws Exception {
        byte[] random = new byte[32];
        new SecureRandom().nextBytes(random);
        verifier = b64(random);
        return b64(MessageDigest.getInstance("SHA-256").digest(verifier.getBytes(UTF_8)));
    }
    private void oauth(String provider) {
        try {
            notice = "";
            String challenge = challenge();
            Uri url = Uri.parse(config.getString("url")+"/auth/v1/authorize").buildUpon()
                .appendQueryParameter("provider",provider).appendQueryParameter("redirect_to",CALLBACK)
                .appendQueryParameter("code_challenge",challenge).appendQueryParameter("code_challenge_method","s256").build();
            startActivity(new Intent(Intent.ACTION_VIEW,url));
        } catch (Exception e) { verifier = null; error(); }
    }
    private void callback(Intent intent) {
        Uri u = intent.getData();
        if (busy || session != null || u == null || !CALLBACK.equals(u.buildUpon().clearQuery().fragment(null).build().toString())) return;
        if (verifier == null) {
            notice = "Kontrollo konfirmimin e emailit dhe hyr me fjalëkalimin tënd.";
            render(); return;
        }
        String code = u.getQueryParameter("code"), v = verifier;
        verifier = null;
        if (code == null) { notice = "Hyrja nuk u përfundua. Provo përsëri."; render(); return; }
        notice = "";
        run(() -> save(post("/auth/v1/token?grant_type=pkce",
            new JSONObject().put("auth_code",code).put("code_verifier",v),null)));
    }
    private String crypt(String input,boolean encrypt) throws Exception {
        KeyStore store = KeyStore.getInstance("AndroidKeyStore");
        store.load(null);
        if (!store.containsAlias(ALIAS)) {
            KeyGenerator gen = KeyGenerator.getInstance("AES","AndroidKeyStore");
            gen.init(new KeyGenParameterSpec.Builder(ALIAS,KeyProperties.PURPOSE_ENCRYPT | KeyProperties.PURPOSE_DECRYPT)
                .setBlockModes(KeyProperties.BLOCK_MODE_GCM).setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE).build());
            gen.generateKey();
        }
        Key key = store.getKey(ALIAS,null);
        Cipher cipher = Cipher.getInstance("AES/GCM/NoPadding");
        if (encrypt) {
            cipher.init(Cipher.ENCRYPT_MODE,key);
            return b64(cipher.getIV())+"."+b64(cipher.doFinal(input.getBytes(UTF_8)));
        }
        String[] parts = input.split("[.]");
        cipher.init(Cipher.DECRYPT_MODE,key,new GCMParameterSpec(128,Base64.decode(parts[0],Base64.URL_SAFE)));
        return new String(cipher.doFinal(Base64.decode(parts[1],Base64.URL_SAFE)),UTF_8);
    }
    private void clear() {
        getPreferences(0).edit().remove("session").apply();
        session = null; address = ""; notice = ""; verifier = null;
    }
    private void save(JSONObject result) throws Exception {
        JSONObject user = result.getJSONObject("user");
        JSONObject data = new JSONObject().put("url",config.getString("url"))
            .put("id",user.getString("id")).put("email",user.optString("email","Llogari aktive"))
            .put("refresh",result.getString("refresh_token"));
        if (!getPreferences(0).edit().putString("session",crypt(data.toString(),true)).commit()) throw new IOException();
        session = data; verifier = null;
    }
    private void deleteAccount() throws Exception {
        JSONObject refreshed = post("/auth/v1/token?grant_type=refresh_token",
            new JSONObject().put("refresh_token",session.getString("refresh")),null);
        if (!session.getString("id").equals(refreshed.getJSONObject("user").getString("id"))) throw new IOException();
        save(refreshed);
        post("/functions/v1/delete-account",new JSONObject(),refreshed.getString("access_token"));
        clear();
    }
}
