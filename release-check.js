// Run before building the release:  node release-check.js
const fs = require("fs"), path = require("path");
const r = f => fs.readFileSync(path.join(__dirname, f), "utf8");
let bad = 0; const no = m => { bad++; console.log("  FIX  " + m); }, ok = m => console.log("  OK   " + m);
const plan = r("www/plan.js"), priv = r("www/privacy.html"), cap = JSON.parse(r("capacitor.config.json"));
/REPLACE/.test(plan.match(/API_URL: "[^"]*"/)[0]) ? no("API_URL in www/plan.js is not set (your server address)") : ok("API_URL is set: " + plan.match(/API_URL: "([^"]*)"/)[1]);
/REPLACE/.test(plan.match(/RC_API_KEY: "[^"]*"/)[0]) ? no("RC_API_KEY in www/plan.js is not set (RevenueCat Google key)") : ok("RevenueCat key is set");
/DEV_MODE: false/.test(plan) ? ok("DEV_MODE is false (release)") : no("DEV_MODE must be false in the version you upload to Google Play");
/^com\.yourname\./.test(cap.appId) ? no("appId is still the example (" + cap.appId + ")") : ok("app id: " + cap.appId);
plan.includes("id=" + cap.appId) ? ok("share link uses the same app id") : no("SHARE_URL does not match appId in capacitor.config.json");
/REPLACE/.test(priv) ? no("www/privacy.html still has REPLACE (date, email or server address)") : ok("privacy policy is filled in");
console.log(bad ? `\n${bad} thing(s) to fix before release.` : "\nReady to build the release."); process.exit(bad ? 1 : 0);
