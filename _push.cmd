@echo off
cd /d d:\Codigos\ibmz-community-ua-main
git add -A -- . ":!_push.cmd" > "%TEMP%\push4.txt" 2>&1
git commit -m "Actualiza GitHub Actions a versiones con Node.js 24" >> "%TEMP%\push4.txt" 2>&1
git push origin rediseno-web >> "%TEMP%\push4.txt" 2>&1
echo push-exit=%ERRORLEVEL% >> "%TEMP%\push4.txt"
git log --oneline -3 >> "%TEMP%\push4.txt" 2>&1
