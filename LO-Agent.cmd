@echo off
setlocal
cd /d "%~dp0" || exit /b 1
set "OPENROUTER_API_KEY="
set "PORT=3000"
set "LO_OPEN_BROWSER=1"
powershell.exe -NoProfile -Command ^
  "$candidates=@((Get-Command node.exe -CommandType Application -ErrorAction SilentlyContinue).Source);" ^
  "try { $candidates+=@(Get-AppxPackage -Name 'OpenAI.CodexPrimaryRuntime*' | Sort-Object Version -Descending | ForEach-Object { Join-Path $_.InstallLocation 'dependencies\node\bin\node.exe' }) } catch {};" ^
  "foreach($exe in $candidates){ if($exe -and (Test-Path -LiteralPath $exe) -and ([int]((& $exe --version).TrimStart('v').Split('.')[0]) -ge 22)){ & $exe private.js agent; exit $LASTEXITCODE } };" ^
  "Write-Host 'Node 22 or newer is required.'; exit 1"
if errorlevel 1 pause
