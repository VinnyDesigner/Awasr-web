@echo off
cd /d "D:\Awasr web\field-gis"
echo Starting standalone AWASR Field GIS server...
echo Keep this window open while using http://localhost:5174/
start "" cmd /c "timeout /t 3 >nul && start http://localhost:5174/"
call npm.cmd run dev
echo.
echo Server stopped. If there is an error above, share it in chat.
pause
