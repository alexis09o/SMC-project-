# SMC Analyzer (Android app, Capacitor)

Sign in with an emailed code, analyze XAUUSD and Volatility 75 with SMC, ask the AI assistant, invite friends, buy credits or Pro.
Languages: English, Kinyarwanda, Francais, Arabic (right-to-left). The server is in the smc-server folder.

## Set these before building (search the project for REPLACE)
- www/plan.js: API_URL (your server), SHARE_URL (your Play Store link), RC_API_KEY (RevenueCat Google key), DEV_MODE = false for release
- capacitor.config.json: appId (example com.yourname.smcanalyzer). It cannot change after you upload to Play, and SHARE_URL must use the same id.
- www/privacy.html: date, your email, your server address (host it at a public https URL and give it to Play Console)

## Build
Needs Node.js 18+ and Android Studio (the server needs Node.js 22.13+).

    npm install
    npm install @revenuecat/purchases-capacitor      (latest version; Play needs Billing Library 8 or newer)
    npx cap add android
    npx capacitor-assets generate --android
    npx cap sync android
    npx cap open android

Android Studio: Build > Generate Signed App Bundle > Android App Bundle (.aab), upload it to Play Console.

## Test the page without Android
`npx serve www` and open it. Without API_URL set the app runs in local test mode (no accounts, balances on the phone).

## Play Console checklist
- Products: credits_10, credits_30, credits_100 (consumable one-time products), pro_monthly, pro_yearly (subscriptions).
- Prices (USD): 20, 25, 80, 50 per month, 360 per year. Rwanda, 40% off every plan: 12, 15, 48, 30, 216. Set Rwanda in RWF at the current rate.
- RevenueCat: entitlement `pro`; current offering with the Pro packages; a second offering called `credits` with the credit packs.
- Data safety form: email address, purchase history, app activity (analysis log). Say that data is encrypted in transit and can be deleted.
- Account deletion: in the app (Delete my account) and at https://YOUR-SERVER/delete-account. Put that address in the Play Console deletion field.
- Closed testing rules for new personal accounts (12 testers for 14 days) apply: check Play Console.
- Financial-features declaration: answer honestly. The app gives educational analysis, no trading and no brokerage.
- Subscriptions are charged by Google Play. Mobile money cannot be used inside the Play app; it can only be offered on a separate website.
