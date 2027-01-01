package com.feridtola.mendja;

import android.app.Activity;
import android.app.AlertDialog;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import android.widget.Toast;
import com.android.billingclient.api.*;
import java.util.*;

final class Plus {
    private static final List<String> IDS = Arrays.asList("mendja_monthly","mendja_yearly");
    private static final String SUBS = BillingClient.ProductType.SUBS;
    private static final String UNAVAILABLE = "Abonimet nuk janë të disponueshme tani.";
    private final Activity owner;
    private final WebView web;
    private final BillingClient client;
    private volatile boolean subscribed;
    private boolean connecting;

    Plus(Activity owner, WebView web) {
        this.owner = owner;
        this.web = web;
        client = BillingClient.newBuilder(owner)
            .enablePendingPurchases(PendingPurchasesParams.newBuilder().enableOneTimeProducts().build())
            .enableAutoServiceReconnection()
            .setListener((result, purchases) -> {
                if (ok(result)) {
                    if (purchases != null) for (Purchase p : purchases)
                        if (p.getPurchaseState() == Purchase.PurchaseState.PENDING) note("Blerja është në pritje.");
                    query(false);
                } else if (result.getResponseCode() != BillingClient.BillingResponseCode.USER_CANCELED) {
                    query(false);
                    note(UNAVAILABLE);
                }
            }).build();
    }
    private static boolean ok(BillingResult result) {
        return result.getResponseCode() == BillingClient.BillingResponseCode.OK;
    }
    private void note(String text) {
        owner.runOnUiThread(() -> {
            if (!owner.isDestroyed()) Toast.makeText(owner,text,Toast.LENGTH_LONG).show();
        });
    }
    void close() { client.endConnection(); }
    void refresh() {
        if (client.isReady()) { query(false); return; }
        if (connecting) return;
        connecting = true;
        client.startConnection(new BillingClientStateListener() {
            public void onBillingSetupFinished(BillingResult result) {
                connecting = false;
                if (ok(result)) query(false);
            }
            public void onBillingServiceDisconnected() { connecting = false; }
        });
    }
    private void query(boolean restore) {
        client.queryPurchasesAsync(QueryPurchasesParams.newBuilder().setProductType(SUBS).build(),(result,list) -> {
            if (!ok(result)) {
                if (restore) note(UNAVAILABLE);
                return;
            }
            boolean valid = false;
            for (Purchase p : list) {
                if (p.getPurchaseState() != Purchase.PurchaseState.PURCHASED ||
                        Collections.disjoint(IDS,p.getProducts())) continue;
                valid = true;
                if (!p.isAcknowledged()) {
                    client.acknowledgePurchase(AcknowledgePurchaseParams.newBuilder()
                        .setPurchaseToken(p.getPurchaseToken()).build(), r -> {
                            if (!ok(r)) note("Hape sërish aplikacionin për të konfirmuar blerjen.");
                        });
                }
            }
            if (restore) note(valid ? "Abonimi është aktiv." : "Nuk u gjet abonim aktiv.");
            if (subscribed != valid) {
                subscribed = valid;
                web.post(() -> {
                    if (!owner.isDestroyed()) web.evaluateJavascript("window.refreshDaily?.()",null);
                });
            }
        });
    }
    @JavascriptInterface public boolean active() { return subscribed; }
    @JavascriptInterface public void showPlans() {
        owner.runOnUiThread(() -> {
            if (owner.isDestroyed()) return;
            if (!client.isReady()) { refresh(); note(UNAVAILABLE); return; }
            List<QueryProductDetailsParams.Product> items = new ArrayList<>();
            for (String id : IDS) items.add(QueryProductDetailsParams.Product.newBuilder()
                .setProductId(id).setProductType(SUBS).build());
            client.queryProductDetailsAsync(QueryProductDetailsParams.newBuilder().setProductList(items).build(),
                (result,response) -> owner.runOnUiThread(() -> plans(response.getProductDetailsList())));
        });
    }
    private void plans(List<ProductDetails> products) {
        if (owner.isDestroyed() || owner.isFinishing()) return;
        List<String> labels = new ArrayList<>();
        List<BillingFlowParams.ProductDetailsParams> choices = new ArrayList<>();
        for (String id : IDS) for (ProductDetails p : products) {
            if (!id.equals(p.getProductId()) || p.getSubscriptionOfferDetails() == null) continue;
            for (ProductDetails.SubscriptionOfferDetails offer : p.getSubscriptionOfferDetails()) {
                if (offer.getOfferId() != null) continue;
                List<ProductDetails.PricingPhase> phases = offer.getPricingPhases().getPricingPhaseList();
                if (phases.size() != 1) continue;
                ProductDetails.PricingPhase phase = phases.get(0);
                boolean monthly = id.equals(IDS.get(0));
                if (!(monthly ? "P1M":"P1Y").equals(phase.getBillingPeriod()) ||
                    phase.getRecurrenceMode() != ProductDetails.RecurrenceMode.INFINITE_RECURRING) continue;
                labels.add((monthly ? "Çdo muaj · ":"Çdo vit · ")+phase.getFormattedPrice());
                choices.add(BillingFlowParams.ProductDetailsParams.newBuilder()
                    .setProductDetails(p).setOfferToken(offer.getOfferToken()).build());
                break;
            }
        }
        AlertDialog.Builder dialog = new AlertDialog.Builder(owner).setTitle("Mendja Plus · Frymëzim ditor")
            .setNegativeButton("Mbyll",null).setNeutralButton("Rikthe blerjet",(d,i)->query(true));
        if (choices.isEmpty()) dialog.setMessage(UNAVAILABLE);
        else dialog.setTitle("Frymëzim ditor · 1 minutë me tekst dhe tinguj. Abonimi rinovohet automatikisht derisa ta anulosh në Google Play.").setItems(labels.toArray(new String[0]),(d,i)-> {
            BillingFlowParams params = BillingFlowParams.newBuilder()
                .setProductDetailsParamsList(Collections.singletonList(choices.get(i))).build();
            if (!ok(client.launchBillingFlow(owner,params))) note(UNAVAILABLE);
        });
        dialog.show();
    }
}
