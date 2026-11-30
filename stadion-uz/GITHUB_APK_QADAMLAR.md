# NamArena APKni GitHub orqali qurish

GitHub kodni saqlaydi va Actions ishini boshlaydi. Imzolangan APKni Expo Build tayyorlaydi. Quyidagi qadamlar `stadion-uz` papkasining **ichidagi fayllar GitHub reposining boshida** turgan holat uchun yozilgan: `package.json`, `app.json`, `eas.json` va `.github/workflows/build-apk.yml` bir ildizda bo‘lishi kerak.

## 1. Bir martalik Expo tayyorgarligi

Kompyuterga Node.js 22+ o‘rnating. `stadion-uz` papkasida terminal ochib quyidagilarni bajaring:

```cmd
npm ci
npx eas-cli@latest login
npx eas-cli@latest init
npx eas-cli@latest build --platform android --profile preview
```

Oxirgi buyruq birinchi APKni ham yaratadi va Android imzo kalitini Expo hisobingizda saqlaydi. `app.json` yoki `app.config.js`dagi `extra.eas.projectId` qo‘shilganini tekshiring; bu o‘zgarishni GitHubga ham yuborish shart. Agar `eas init` dinamik `app.config.js`ga IDni yozolmasa, Expo ko‘rsatgan Project IDni `app.json`ning `expo` ichiga quyidagicha qo‘shing: `"extra": { "eas": { "projectId": "EXPO_PROJECT_ID" } }` (haqiqiy UUIDni yozing).

Bu qadam kerak: token orqali ishlaydigan GitHub Actions hali bog‘lanmagan Expo loyihasida interaktiv savollarga javob bera olmaydi. Android imzosi va loyiha IDsi tayyor bo‘lgach keyingi APKlar GitHub’da bitta tugma bilan quriladi.

## 2. Kodni GitHubga joylash

GitHub’da **Private** turida `namarena` nomli yangi repository oching. `stadion-uz` papkasining **ichidagi** fayllarni repo boshiga yuboring; tayyor ZIPni bitta fayl sifatida yuklamang. `.github` papkasi ham yuborilganini tekshiring. `node_modules`, `.expo`, `dist` va tokenlarni yubormang. GitHub Desktop orqali papkani repositoryga aylantirib `Commit` → `Publish repository` qilish qulay.

## 3. Expo tokenini GitHub secretiga qo‘yish

[Expo access tokens](https://expo.dev/settings/access-tokens) sahifasida token yarating. Tokenni chatga, kodga yoki ommaviy faylga yozmang. GitHub repo → **Settings → Secrets and variables → Actions → New repository secret**: nomi `EXPO_TOKEN`, qiymati Expo tokeni.

## 4. APK buildini ishga tushirish

Repo → **Actions → NamArena APK → Run workflow → Run workflow**. Build tugagach, ishning `Build signed Android APK` logidagi Expo build havolasini oching va **APK**ni yuklab oling. `preview` profili Android `apk` formatida quriladi. Agar `EXPO_TOKEN` yoki `projectId` xatosi chiqsa, 1 va 3-qadamlarni tekshiring.

## Google orqali kirish

GitHub orqali APK qurilishi Google login tayyor degani emas. Hozir OAuth Web Client ID yaratilmagan. Dastlabki APKda login tugmasi o‘chiriladi. Imzo sertifikati SHA-1ni `npx eas-cli@latest credentials -p android` bilan olib, `GOOGLE_APK_QADAMLAR.md`dagi Web va Android OAuth sozlamalarini bajaring. Web Client IDni Expo **preview** muhitida `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID`, serverda `GOOGLE_WEB_CLIENT_ID` sifatida kiriting, so‘ng GitHub Actionsni qayta yurgizing. APKni telefonda sinab ko‘rish kerak; oldingi chiqib ketish xatosining sababi tasdiqlanmagan.
