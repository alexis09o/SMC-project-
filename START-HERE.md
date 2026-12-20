# SMC Analyzer: final project

Two folders:
- smc-server  the brain: accounts, limits, analysis, AI assistant, purchases (Node.js)
- smc-app     the Android app (Capacitor)

## Fast path (details in INTAMBWE.md, Kinyarwanda)
- `node configure.js`  fills every setting in both folders and creates smc-server/.env
- `cd smc-server && npm run doctor -- --live --mail YOU@mail.com --url https://YOUR-SERVER`  tests live Deriv data, the Anthropic key, a real email and your deployed server
- `cd smc-app && npm run release-check`  refuses to pass while any placeholder or test mode is left

## Order of work
1. smc-server (needs Node.js 22.13 or newer): `npm install` then `npm test`. All tests must say OK.
2. Get a Brevo account (sender email + API key) so sign-in codes can be emailed. Get an Anthropic API key for the AI assistant.
3. Deploy smc-server to a host with HTTPS and a persistent disk. Set the variables from smc-server/.env.example.
4. Play Console: create the 5 products and prices. RevenueCat: connect Play, create entitlement and offerings, add the webhook.
5. smc-app: fill in the REPLACE values (see smc-app/README.md), then build the .aab in Android Studio.
6. Test with your own phone: sign in with your admin email, then with another email. Buy something with a license-tester account.
7. Upload to Play Console (closed test first).

## Your admin account
Email: ankeshimana43@gmail.com (set in ADMIN_EMAILS). Sign in with that email in the app: you get the Admin badge, unlimited analyses and
AI questions, and an admin panel to see statistics and give credits or Pro to any account. No payment, ever.

## What was checked here, and what was not
Checked by automated tests on the packaged files (mock market data, mail and AI):
- the SMC engine on 4000 random and broken data series (no crashes, valid entry/stop/targets) after fixing two bugs found during review
- sign-in codes (wrong code, reuse, lockout, rate limits), sessions, logout, account deletion
- free analyses, credits, Pro, refunds, duplicate store events, admin access and admin tools, invite rewards and their limits
- AI limits and AI context safety, the backtest calculator
- the app screens against the real server: sign-in, invites, share text, admin panel, paywall, AI chat, deletion, 4 languages, right-to-left
NOT checked (I could not reach these from here): live Deriv data, real emails, RevenueCat, Google Play purchases, the live Anthropic API,
building the APK/AAB, and how it looks and feels on a real phone. Test those yourself before launch.
