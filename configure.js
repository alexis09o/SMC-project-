// Fills in every setting in both folders from your answers.   Run:  node configure.js
// Non-interactive:  node configure.js --yes --serverUrl=https://x.com --appId=com.me.app --rcKey=goog_xxx --mailKey=... --mailFrom=me@gmail.com --anthropicKey=sk-ant-... --contactEmail=me@gmail.com
// Add  --dev  to keep the app in test mode (DEV_MODE true). Without it the app is set for release.
const fs = require("fs"), path = require("path"), crypto = require("crypto"), readline = require("readline/promises");
const A = {}; for (const a of process.argv.slice(2)) { const m = /^--([^=]+)(?:=(.*))?$/.exec(a); if (m) A[m[1]] = m[2] === undefined ? true : m[2]; }
const P = (...x) => path.join(__dirname, ...x);
const read = f => fs.readFileSync(f, "utf8"), write = (f, s) => fs.writeFileSync(f, s);
const envOld = {}; if (fs.existsSync(P("smc-server", ".env"))) for (const l of read(P("smc-server", ".env")).split("\n")) { const m = /^([A-Z_]+)=(.*)$/.exec(l); if (m) envOld[m[1]] = m[2]; }

(async () => {
  const rl = A.yes ? null : readline.createInterface({ input: process.stdin, output: process.stdout });
  const ask = async (key, q, def) => { if (A[key] !== undefined && A[key] !== true) return String(A[key]).trim(); if (A.yes) return def || ""; const a = (await rl.question(`${q}${def ? " [" + def + "]" : ""}: `)).trim(); return a || def || ""; };
  console.log("SMC Analyzer setup. Press Enter to skip anything you do not have yet (you can run this again).\n");
  const serverUrl = (await ask("serverUrl", "1. Address of your server, for example https://smc-api.onrender.com (you get it after deploying)")).replace(/\/$/, "");
  const appId = await ask("appId", "2. App id for Google Play (cannot change later), letters and dots only", "com.yourname.smcanalyzer");
  const admin = await ask("admin", "3. Admin email(s), comma separated", envOld.ADMIN_EMAILS || "ankeshimana43@gmail.com");
  const contact = await ask("contactEmail", "4. Your contact email for the privacy policy", admin.split(",")[0]);
  const mailKey = await ask("mailKey", "5. Brevo API key (for sign-in emails)", envOld.MAIL_API_KEY);
  const mailFrom = await ask("mailFrom", "6. Sender email you verified at Brevo", envOld.MAIL_FROM);
  const PRE = { gemini: ["https://generativelanguage.googleapis.com/v1beta/openai", "gemini-2.5-flash"], groq: ["https://api.groq.com/openai/v1", "llama-3.3-70b-versatile"] };
  const aiProv = (await ask("aiProvider", "7. AI assistant: anthropic, gemini (free key for testing), groq (free key for testing) or none", envOld.AI_PROVIDER === "openai" ? "gemini" : "anthropic")).toLowerCase();
  let aiKey = "", aiBase = "", aiModel = "", aiApiKey = "";
  if (aiProv === "gemini" || aiProv === "groq") { aiApiKey = await ask("aiKey", "   Your " + aiProv + " API key", envOld.AI_API_KEY); aiBase = PRE[aiProv][0]; aiModel = await ask("aiModel", "   Model name (these change; check the provider's list)", envOld.AI_MODEL || PRE[aiProv][1]); }
  else if (aiProv === "anthropic") aiKey = await ask("anthropicKey", "   Anthropic API key", envOld.ANTHROPIC_API_KEY);
  const rcKey = await ask("rcKey", "8. RevenueCat Google API key (starts with goog_)");
  if (rl) rl.close();
  if (!/^[a-z][a-z0-9_]*(\.[a-z][a-z0-9_]*)+$/i.test(appId)) { console.error("The app id looks wrong. Example: com.yourname.smcanalyzer"); process.exit(1); }
  if (serverUrl && !/^https:\/\/[^\s/]+/.test(serverUrl)) { console.error("The server address must start with https://"); process.exit(1); }

  // ---- server/.env (keeps the webhook secret if one already exists, so RevenueCat keeps working) ----
  const secret = envOld.RC_WEBHOOK_AUTH || "Bearer " + crypto.randomBytes(24).toString("hex");
  const env = [
    "PORT=3000", "DB_FILE=./smc.db", "TRUST_PROXY=1", "",
    "STARTER_ANALYSES=10", "REFERRAL_REWARD=20", "REFERRAL_AFTER=3", "REFERRAL_MAX=10", "REFERRAL_INVITEE_BONUS=0", "REFERRAL_BLOCK_SAME_IP=1", "",
    "ADMIN_EMAILS=" + admin, "",
    "MAIL_PROVIDER=brevo", "MAIL_API_KEY=" + mailKey, "MAIL_FROM=" + mailFrom, "MAIL_FROM_NAME=SMC Analyzer", "",
    "RC_WEBHOOK_AUTH=" + secret, 'CREDIT_PRODUCTS={"credits_10":10,"credits_30":30,"credits_100":100}', "SUB_PRODUCTS=pro_monthly,pro_yearly", "ALLOW_SANDBOX=1", "",
    "AI_PROVIDER=" + (aiApiKey ? "openai" : "anthropic"), "AI_BASE_URL=" + aiBase, "AI_API_KEY=" + aiApiKey, "AI_MODEL=" + aiModel,
    "ANTHROPIC_API_KEY=" + aiKey, "ANTHROPIC_MODEL=claude-haiku-5-5", "AI_FREE_PER_DAY=5", "AI_PRO_PER_DAY=50", "AI_GLOBAL_PER_DAY=2000", ""].join("\n");
  write(P("smc-server", ".env"), env);

  // ---- app ----
  let plan = read(P("smc-app", "www", "plan.js"));
  const setv = (re, v) => { if (!re.test(plan)) throw new Error("plan.js layout changed: " + re); plan = plan.replace(re, (_, a, b) => a + v + b); };
  if (serverUrl) setv(/(API_URL: ")[^"]*(")/, serverUrl);
  setv(/(SHARE_URL: ")[^"]*(")/, "https://play.google.com/store/apps/details?id=" + appId);
  if (rcKey) setv(/(RC_API_KEY: ")[^"]*(")/, rcKey);
  plan = plan.replace(/DEV_MODE: (true|false)/, "DEV_MODE: " + (A.dev ? "true" : "false"));
  write(P("smc-app", "www", "plan.js"), plan);
  const cap = JSON.parse(read(P("smc-app", "capacitor.config.json"))); cap.appId = appId; write(P("smc-app", "capacitor.config.json"), JSON.stringify(cap, null, 2) + "\n");
  let pv = read(P("smc-app", "www", "privacy.html"));
  pv = pv.replace(/Last updated: [^<]*/, "Last updated: " + new Date().toISOString().slice(0, 10));
  if (contact) pv = pv.replace(/Contact: [^<]*/, "Contact: " + contact);
  if (serverUrl) pv = pv.replace(/https:\/\/[A-Za-z0-9_.\-]+\/delete-account|https:\/\/REPLACE_WITH_YOUR_SERVER\/delete-account/, serverUrl + "/delete-account");
  write(P("smc-app", "www", "privacy.html"), pv);

  console.log("\nDone. Written:  smc-server/.env   smc-app/www/plan.js   smc-app/capacitor.config.json   smc-app/www/privacy.html\n");
  console.log("Put THESE in RevenueCat > Integrations > Webhooks:");
  console.log("  URL:                  " + (serverUrl || "https://YOUR-SERVER") + "/webhook/revenuecat");
  console.log("  Authorization header: " + secret);
  console.log("\nOn a host such as Render, copy the lines of smc-server/.env into its Environment settings (the .env file itself stays private).");
  const missing = [!serverUrl && "server address (after deploying)", !mailKey && "Brevo key", !mailFrom && "mail sender", !(aiKey || aiApiKey) && "AI key (optional)", !rcKey && "RevenueCat key"].filter(Boolean);
  if (missing.length) console.log("\nStill empty (run this again when you have them): " + missing.join(", "));
  console.log("\nNext:  cd smc-server && npm install && npm run doctor -- --live --mail " + contact);
})().catch(e => { console.error(e.message); process.exit(1); });
