@echo off
setlocal
cd /d "%~dp0" || exit /b 1
set "OPENROUTER_API_KEY="
set "OPENROUTER_MODEL="
set "PORT=3001"
set "LO_OPEN_BROWSER=1"
set "LO_SOLAR_WIZARD="
if /i "%~1"=="--solar" set "LO_SOLAR_WIZARD=1"
if /i "%~1"=="--no-open" set "LO_OPEN_BROWSER="
rem Use installed Node 22+ or the runtime bundled with the Windows Codex app.
powershell.exe -NoProfile -Command ^
  "$ErrorActionPreference='Stop'; $candidates=@((Get-Command node.exe -CommandType Application -ErrorAction SilentlyContinue).Source);" ^
  "try { $candidates+=@(Get-AppxPackage -Name 'OpenAI.CodexPrimaryRuntime*' | Sort-Object Version -Descending | ForEach-Object { Join-Path $_.InstallLocation 'dependencies\node\bin\node.exe' }) } catch {};" ^
  "foreach($exe in $candidates){ if($exe -and (Test-Path -LiteralPath $exe) -and ([int]((& $exe --version).TrimStart('v').Split('.')[0]) -ge 22)){ if($env:LO_SOLAR_WIZARD){ & $exe private.js guided } else { & $exe preview.js }; exit $LASTEXITCODE } };" ^
  "Write-Host 'Node 22 or newer is required. You can open dist\LO-offline.html directly.'; exit 1"
if defined LO_SOLAR_WIZARD (pause) else if errorlevel 1 pause
