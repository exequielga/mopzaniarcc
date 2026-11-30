@echo off
setlocal
title Hormigon - Registro en accion
cd /d "%~dp0"
echo.
echo HORMIGON: REGISTRO EN ACCION
echo Mantenga esta ventana abierta mientras juega.
echo.
where node.exe >nul 2>nul
if errorlevel 1 (
  echo ERROR: No se encontro Node.js. Instale Node.js 22.12 o superior y vuelva a abrir este archivo.
  echo Descarga oficial: https://nodejs.org/
  pause
  exit /b 1
)
where npm.cmd >nul 2>nul
if errorlevel 1 (
  echo ERROR: No se encontro npm. Reinstale Node.js incluyendo npm.
  pause
  exit /b 1
)
node scripts/start-game.mjs
if errorlevel 1 (
  echo.
  echo No se pudo iniciar el juego. Revise el mensaje anterior.
  pause
  exit /b 1
)
endlocal
