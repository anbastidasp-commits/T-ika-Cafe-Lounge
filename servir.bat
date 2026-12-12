@echo off
REM Sirve el historial en http://localhost:4000 (esta carpeta = raiz del servidor)
cd /d "%~dp0"
echo Abriendo http://localhost:4000 ...
start "" http://localhost:4000
npx --yes serve -l 4000 .
