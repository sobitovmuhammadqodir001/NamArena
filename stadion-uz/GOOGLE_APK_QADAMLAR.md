# NamArena — Google kirishi va APK

## 1. Dastlabki APK va imzo SHA-1

Windowsda `BUILD_APK.cmd` faylini ikki marta bosing. Node.js 22+ va Expo hisobingiz kerak. Birinchi ishga tushirish Expo loyihasini hisobingizga bog‘laydi va Android APK buildini boshlaydi. Expo build natijasida yuklab olish havolasini beradi. Ushbu dastlabki APK Google OAuth sozlanmagani uchun kirish tugmasini o‘chirib turadi. Oldingi APKdagi yopilish sababi telefon jurnalidan tasdiqlanmagan; yangi APKni telefonda tekshirish kerak.

`stadion-uz` papkasida terminal ochib `npx eas-cli@latest credentials -p android` orqali buildga ishlatilgan Android signing sertifikatining **SHA-1** qiymatini oling. Agar Expo yangi keystore yaratishni so‘rasa, uni shu loyiha uchun bir marta yarating. Keyingi buildlarda o‘sha keystore saqlansin.

## 2. Google Cloud OAuth

Google Cloud Console → Google Auth Platform’da NamArena uchun loyiha va consent screen yarating. Application name `NamArena`, support email o‘zingiz boshqaradigan manzil. Test rejimida sinaydigan Google hisoblarni test users ro‘yxatiga qo‘shing.

**Clients** bo‘limida:

1. **Web application** turida OAuth client yarating. Hosil bo‘lgan **Client ID** `...apps.googleusercontent.com` ko‘rinishida bo‘ladi. `Client secret`ni hech qayerga yubormang.
2. **Android** turida OAuth client yarating. Package name: `uz.namarena.app`; SHA-1: birinchi build sertifikatidan olingan qiymat. Google Play orqali tarqatilganda Play App Signing SHA-1 uchun ham alohida Android client kerak bo‘lishi mumkin.

Web Client IDni ChatGPT’ga yuboring: u ommaviy identifikator. Serverga ayni ID `GOOGLE_WEB_CLIENT_ID` sifatida ulanadi. Server tayyor bo‘lgach Windows terminalida Expo preview muhitiga ham kiriting:

```cmd
npx eas-cli@latest env:set --name EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID --value YOUR_WEB_CLIENT_ID.apps.googleusercontent.com --environment preview --visibility plaintext
```

Keyin `BUILD_APK.cmd`ni qayta ishga tushiring va **yangi** APKni o‘rnating. Eski APKga OAuth sozlamasi avtomatik qo‘shilmaydi.

## 3. Xatoni tekshirish

Yangi APKda Profil → Google bilan kirish tugmasi Google hisob tanlash oynasini ochishi, keyin ism va emailni profilda ko‘rsatishi kerak. Noto‘g‘ri sozlama yoki server xatosi ilovani yopmaydi, profilda xabar ko‘rinadi. `DEVELOPER_ERROR` bo‘lsa, Web Client ID turi, Android package va build imzosining SHA-1 qiymatini tekshiring.

Telefon ilovadan baribir chiqib ketsa, Android SDK `adb` o‘rnatilgan kompyuterga telefonni ulang, quyidagi xato jurnalini oling va maxfiy ma’lumotlarni olib tashlab yuboring:

```cmd
adb logcat -c
REM Endi telefonda Google bilan kirishni bosing.
adb logcat -d -v time > namarena-crash.txt
```

Hozirgi manbada Android xaritasi `react-native-maps` orqali Google Maps SDK’ga bog‘langan. Xaritani Android APKda ishlatish uchun alohida Maps API key kerak. Bu Google OAuth Client IDdan boshqa qiymat. Ushbu bosqich Google kirishi va APK buildga qaratilgan; xaritani keyingi ishda sozlaymiz.
