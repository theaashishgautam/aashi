param(
  [Parameter(Mandatory=$true)]
  [string]$LiveUrl
)

$ErrorActionPreference = "Stop"
$projectDir = "C:\Users\KIIT\.gemini\antigravity\scratch\aashi"
Set-Location $projectDir

Write-Host "1/4 Baking Live Auto-Update URL ($LiveUrl) into Electron & Capacitor..." -ForegroundColor Cyan
@{ liveUrl = $LiveUrl.Trim() } | ConvertTo-Json | Set-Content -Path "electron\liveConfig.json" -Encoding UTF8

Write-Host "2/4 Building web bundle..." -ForegroundColor Cyan
npm.cmd run build

Write-Host "3/4 Building Install-Once Windows .exe (Setup + Portable)..." -ForegroundColor Cyan
$env:CSC_IDENTITY_AUTO_DISCOVERY = "false"
.\node_modules\.bin\electron-builder.cmd --win

Write-Host "4/4 Building Install-Once Android .apk pointing to $LiveUrl..." -ForegroundColor Cyan
$env:AASHI_LIVE_URL = $LiveUrl.Trim()
npx.cmd cap sync android
$env:JAVA_HOME = "C:\Program Files\Java\jdk-17.0.18"
$env:ANDROID_HOME = "C:\Users\KIIT\.gemini\antigravity\scratch\android-sdk"
$env:ANDROID_SDK_ROOT = $env:ANDROID_HOME
Set-Location "$projectDir\android"
.\gradlew.bat assembleDebug --no-daemon
Set-Location $projectDir
Copy-Item "android\app\build\outputs\apk\debug\app-debug.apk" "release\aashi-1.0.0-android.apk" -Force

Write-Host "`nDONE! Install these ONCE on Windows & Android — all future updates arrive automatically!" -ForegroundColor Green
Get-ChildItem "release\*.exe","release\*.apk" | Select-Object Name, @{Name='SizeMB';Expression={[math]::Round($_.Length/1MB,2)}}, FullName | Format-Table -AutoSize
