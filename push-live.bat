@echo off
cd /d "%~dp0"
echo Staging all updates...
git add .
echo Committing updates...
git commit -m "Live update ShopKart"
echo Pushing to GitHub (origin main)...
git push origin main
echo.
echo Finished! Check if push succeeded above.
pause
