# NamArena

Namangan futbol maydonlari uchun Expo SDK 58 ilovasi. Android paket nomi `uz.namarena.app`.

## Hozirgi holat

- Xarita va maydon kartalari veb sinovda ishlaydi. Stadion arizalari umumiy serverga yuboriladi, [admin sahifasida](https://namarena-support-api.xusniddinxon.chatgpt.site/admin) tekshiriladi.
- Support murojaatlari serverda saqlanadi, ulangan Telegram botga xabar beriladi. Admin kirishi ChatGPT hisobi bilan alohida himoyalangan.
- Google login ilovasi va uning serverdagi ID token tekshiruvi yozilgan. Google Cloud Web va Android OAuth clientlari yaratilmaguncha Google kirish tugmasi o‘chiq turadi. Sozlamalar va yangi APK bo‘lmaguncha haqiqiy Google kirishi sinovdan o‘tmagan.
- Androiddagi Google Maps xaritasi uchun alohida Maps API key kerak. Bronlar hozir qurilmadagi sinov ma’lumotlari.

## Windowsda APK build

Node.js 22+ o‘rnating. Papkadagi `BUILD_APK.cmd`ni ishga tushiring. U `npm ci`, Expo login/init va `eas build --platform android --profile preview`ni bajaradi. Dastlabki APK imzosining SHA-1 qiymatini olib Google OAuth yaratish, keyin Client IDni EAS preview muhitiga qo‘yish va APKni qayta build qilish bosqichlari [GOOGLE_APK_QADAMLAR.md](GOOGLE_APK_QADAMLAR.md) da yozilgan. Client secretni ilova kodiga kiritmang.

## Kod tekshiruvi

```sh
npm ci
npx tsc --noEmit
npm run lint
npx expo config --type introspect --json
```

`src/` ilova kodi; `backend/` eski FastAPI namunasidir va jonli server sifatida ishlamaydi. Jonli auth, stadion arizalari, admin va support serveri `namarena-support-api/` papkasida (kod arxivida ilova papkasi yonida).
