# Intambwe zose, zikurikirana (Kinyarwanda)

Amazina y'utubuto n'imbuga bishobora guhinduka. Niba ubona ikintu kidahuye n'ibyo nanditse, reba amabwiriza yabo.

## 0. Ibyo ugomba kubanza gushyira kuri mudasobwa
- **Node.js** verisiyo ya 22.13 cyangwa irenga (nodejs.org, hitamo "LTS" nshya)
- **Android Studio** (developer.android.com/studio)

## 1. Gerageza server kuri mudasobwa yawe
Fungura Terminal muri folder `smc-project`:
```
cd smc-server
npm install
npm test
```
Ugomba kubona "ALL SERVER TESTS PASSED" na "backtest tests OK".

## 2. Fungura konti eshatu
1. **Brevo** (kohereza kode z'imibare 6 kuri email): fungura konti, ongeramo email yawe nk'**uwohereza (sender)** ukayemeza, hanyuma ukore **API key**. Nta domain ukeneye.
2. **AI assistant** (si ngombwa, app ikora idafite AI):
   - **Kugerageza ku buntu**: fungura **Google AI Studio** (aistudio.google.com/apikey), kora **API key** ya Gemini; cyangwa **Groq** (console.groq.com). Muri `configure.js` ubwira `gemini` cyangwa `groq`. Ubuntu bufite imbibi z'umunsi zishobora guhinduka, kandi amakuru ashobora gukoreshwa n'uwo mutanga serivisi mu kunoza ibikorwa bye: **ntukabukoreshe ku bantu benshi nyabo**.
   - **Mu kugerageza kuri mudasobwa yawe gusa**, nta konti: ushyire `MOCK_AI=1` mu mpinduka z'ibidukikije, AI itanga igisubizo cy'ikitegererezo.
   - **Ku bakoresha nyabo**: koresha iyishyurwa (**Anthropic Console**: kora API key, ushyireho "spend limit" ya buri kwezi).
3. **RevenueCat** (kwishyura): konti ihuza Google Play. Ibi bizakorwa nyuma yo kuba ufite app muri Play Console (intambwe ya 6).

## 3. Uzuza ibyo byose rimwe
Muri folder `smc-project`:
```
node configure.js
```
Iragusaba: aderesi ya server (isige ubusa niba utarayigira), app id (urugero `com.izina.smcanalyzer`), email ya admin, Brevo key n'email yoherereza, Anthropic key, RevenueCat key.
Yandika **ubwayo** `smc-server/.env` n'ibigomba guhinduka muri app. Inagaragaza **URL na Authorization** ugomba gushyira muri RevenueCat. Ushobora kuyikora kenshi uko ubonye ikindi.

## 4. Shyira server kuri internet
Ukeneye host ifite **HTTPS** na **disiki ihoraho** (bitabaye ibyo, credits z'abantu zizimira iyo server isubiye gutangira).
- **Render**: shyira `smc-server` kuri GitHub (repo y'ibanga, **ntugashyiremo `.env`**), kuri Render hitamo New, Blueprint, ukoreshe `render.yaml`. Disiki isaba plan yishyurwa. Andukura ibiri muri `.env` mu "Environment" ya Render.
- **Indi host cyangwa VPS**: hari `Dockerfile` (shyiraho volume kuri `/data`).
Nurangiza ubona aderesi (urugero `https://smc-api.onrender.com`). Subira `node configure.js` uyandike.

## 5. Genzura ko byose bikora
```
cd smc-server
npm run doctor -- --live --mail EMAIL-YAWE --url https://ADERESI-YA-SERVER
```
Ikohereza **email nyayo** kuri wowe, igerageza **Deriv** na **Anthropic**, ikareba server yawe. Buri "FIX" irakubwira icyo gukosora. **Iyo ni yo igerageza ibyo ntashoboye kugerageza.** Ohereza hano ibyo yanditse niba hari ikinanirana.

## 6. Google Play na RevenueCat
1. Play Console: kora app, **products 5**: `credits_10`, `credits_30`, `credits_100` (ibyo kugura rimwe, bikoreshwa), `pro_monthly`, `pro_yearly` (subscriptions). Ibiciro: 20, 25, 80, 50 ku kwezi, 360 ku mwaka. **Rwanda -40%**: 12, 15, 48, 30, 216 (mu RWF ku kiguzi cy'ubu).
2. RevenueCat: ongeramo app, uyihuze na Play, ukore entitlement yitwa `pro`, offering isanzwe ifite Pro, indi offering yitwa `credits` ifite credits eshatu. Shyiramo **Webhook** (URL na Authorization byerekanywe na `configure.js`).
3. Shyiraho **privacy.html** kuri internet, wandike link muri Play Console, ushyireho na `/delete-account` nk'aho gusiba konti.

## 7. Kubaka app
```
cd smc-app
npm install
npm install @revenuecat/purchases-capacitor
npm run release-check
npx cap add android
npx capacitor-assets generate --android
npx cap sync android
npx cap open android
```
`release-check` igomba kuvuga "Ready to build the release". Muri Android Studio: Build, Generate Signed App Bundle, **.aab**.

## 8. Gerageza kuri telefone yawe
1. Injira n'email ya admin: ugomba kubona **Admin**, ikibaho cya Admin, nta mbibi.
2. Injira n'indi email: ubona isesengura 10, hanyuma paywall.
3. Gerageza kugura ukoresheje konti ya "license tester".
4. Tumira inshuti: kode yawe ikore, inshuti ikore isesengura 3, ubone credits 20.

## 9. Shyira kuri Play Store
Shyira .aab muri "Closed testing" mbere. Konti nshya y'umuntu ku giti cye isaba abageragezi 12 mu minsi 14 (reba Play Console niba bikiri uko).
