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
    private static final String CALLBACK = "com.feridtola.mendja://auth/callback";
    private static final String ALIAS = "mendja.auth";
    private static final ExecutorService worker = Executors.newSingleThreadExecutor();
    private JSONObject config, session;
    private LinearLayout box;
    private String sentTo, verifier;
    private boolean busy;

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_SECURE);
        ScrollView scroll = new ScrollView(this);
        MainActivity.insets(scroll);
        box = new LinearLayout(this);
        box.setOrientation(LinearLayout.VERTICAL);
        box.setPadding(44,56,44,44);
        scroll.setBackgroundColor(0xff0d1626);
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
        if (state != null) {
            verifier = state.getString("pkce");
            sentTo = state.getString("sentTo");
        }
        render();
        callback(getIntent());
    }
    @Override protected void onSaveInstanceState(Bundle out) {
        super.onSaveInstanceState(out);
        out.putString("pkce",verifier);
        out.putString("sentTo",sentTo);
    }
    @Override protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        callback(intent);
    }
    private void label(String s,int size) {
        TextView t = new TextView(this);
        t.setTextSize(size); t.setText(s); t.setTextColor(0xffedf5ff);
        t.setPadding(0,16,0,24);
        box.addView(t);
    }
    private void button(String text,Runnable click) {
        Button b = new Button(this);
        b.setText(text); b.setAllCaps(false);
        b.setOnClickListener(v -> click.run()); box.addView(b);
    }
    private void render() {
        box.removeAllViews();
        label("Llogaria",28);
        if (busy) { box.addView(new ProgressBar(this)); return; }
        if (session != null) {
            label(session.optString("email","Llogari aktive"),18);
            button("Dil nga llogaria",() -> { clear(); render(); });
            button("Fshi llogarinë",() -> new AlertDialog.Builder(this)
                .setMessage("Të fshihet llogaria? Të dhënat lokale mbeten në pajisje.")
                .setNegativeButton("Anulo",null)
                .setPositiveButton("Fshi përgjithmonë",(d,i) -> run(this::deleteAccount)).show());
            button("Kthehu",this::finish);
            return;
        }
        label("Vizitor · Ditari dhe të preferuarat mbeten në pajisje. Hyrja me Supabase është me zgjedhje.",16);
        if (config != null && config.has("url")) {
            button("Vazhdo me Apple",() -> oauth("apple"));
            button("Vazhdo me Google",() -> oauth("google"));
            EditText field = new EditText(this);
            field.setSingleLine();
            field.setHint(sentTo == null ? "Email" : "Kodi për " + sentTo);
            field.setInputType(sentTo == null ? InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_VARIATION_EMAIL_ADDRESS : InputType.TYPE_CLASS_NUMBER);
            box.addView(field);
            button(sentTo == null ? "Dërgo kodin" : "Verifiko kodin",() -> {
                String value = field.getText().toString().trim();
                if (value.isEmpty()) return;
                verifier = null;
                run(() -> {
                    if (sentTo == null) {
                        post("/auth/v1/otp",new JSONObject().put("email",value),null);
                        sentTo = value;
                    } else {
                        save(post("/auth/v1/verify",new JSONObject().put("email",sentTo)
                            .put("token",value).put("type","email"),null));
                    }
                });
            });
            if (sentTo != null) button("Ndrysho emailin",() -> { sentTo = null; render(); });
        } else label("Hyrja online nuk është konfiguruar ende.",16);
        button("Vazhdo si vizitor",this::finish);
    }
    private void error() {
        Toast.makeText(this,"Veprimi dështoi. Kontrollo lidhjen ose kodin dhe provo përsëri.",Toast.LENGTH_LONG).show();
    }
    private interface Request { void execute() throws Exception; }
    private void run(Request job) {
        if (busy) return;
        busy = true;
        render();
        worker.execute(() -> {
            boolean ok = false;
            try { job.execute(); ok = true; } catch (Exception ignored) {}
            final boolean success = ok;
            runOnUiThread(() -> {
                if (isDestroyed()) return;
                busy = false; render(); if (!success) error();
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
            if (c.getResponseCode()/100 != 2) throw new IOException();
            String data = read(c.getInputStream());
            return data.isEmpty() ? new JSONObject() : new JSONObject(data);
        } finally { c.disconnect(); }
    }
    private static String b64(byte[] data) {
        return Base64.encodeToString(data,Base64.URL_SAFE | Base64.NO_WRAP | Base64.NO_PADDING);
    }
    private void oauth(String provider) {
        try {
            byte[] random = new byte[32];
            new SecureRandom().nextBytes(random);
            verifier = b64(random);
            String challenge = b64(MessageDigest.getInstance("SHA-256").digest(verifier.getBytes(UTF_8)));
            Uri url = Uri.parse(config.getString("url")+"/auth/v1/authorize").buildUpon()
                .appendQueryParameter("provider",provider).appendQueryParameter("redirect_to",CALLBACK)
                .appendQueryParameter("code_challenge",challenge).appendQueryParameter("code_challenge_method","s256").build();
            startActivity(new Intent(Intent.ACTION_VIEW,url));
        } catch (Exception e) { verifier = null; error(); }
    }
    private void callback(Intent intent) {
        Uri u = intent.getData();
        if (busy || session != null || verifier == null || u == null || !u.toString().startsWith(CALLBACK+"?")) return;
        String code = u.getQueryParameter("code"), v = verifier;
        verifier = null;
        if (code == null) { error(); return; }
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
        session = null; sentTo = null; verifier = null;
    }
    private void save(JSONObject result) throws Exception {
        JSONObject user = result.getJSONObject("user");
        JSONObject data = new JSONObject().put("url",config.getString("url"))
            .put("id",user.getString("id")).put("email",user.optString("email","Llogari aktive"))
            .put("refresh",result.getString("refresh_token"));
        if (!getPreferences(0).edit().putString("session",crypt(data.toString(),true)).commit()) throw new IOException();
        session = data; sentTo = null;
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
