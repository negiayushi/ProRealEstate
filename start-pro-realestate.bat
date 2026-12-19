@echo off
title Pro RealEstate launcher
echo Starting Pro RealEstate...
echo Two windows will open: API (server) and Website (client). Keep both open.
start "Pro RealEstate API" cmd /k "cd /d %~dp0server && npm run dev"
start "Pro RealEstate Website" cmd /k "cd /d %~dp0client && npm run dev"
timeout /t 8 /nobreak >nul
start http://localhost:5173
exit
