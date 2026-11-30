@echo off
setlocal EnableExtensions
cd /d "%~dp0"

where node >nul 2>&1
if errorlevel 1 (
  echo Node.js 22 yoki yangirog'ini o'rnating: https://nodejs.org/
  exit /b 1
)
node -e "if (Number(process.versions.node.split('.')[0]) < 22) process.exit(1)"
if errorlevel 1 (
  echo Bu Expo versiyasi uchun Node.js 22 yoki yangirog'i kerak.
  exit /b 1
)

call npm ci
if errorlevel 1 exit /b 1

set "EAS_NO_VCS=1"
call npx eas-cli@latest login
if errorlevel 1 exit /b 1
call npx eas-cli@latest init
if errorlevel 1 exit /b 1

echo.
echo Google OAuth Client ID hali ulanmagan bo'lsa, bu dastlabki APKda kirish tugmasi o'chiriladi.
echo SHA-1 ni olish uchun builddan so'ng npx eas-cli@latest credentials -p android buyrug'ini bajaring.
echo.
call npx eas-cli@latest build --platform android --profile preview
if errorlevel 1 exit /b 1

echo.
echo APK havolasi Expo build natijasida ko'rsatiladi.
exit /b 0
