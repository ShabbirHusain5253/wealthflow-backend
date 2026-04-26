@echo off
setlocal EnableExtensions EnableDelayedExpansion

REM ============================================================================
REM WealthFlow API setup script for Windows
REM - Installs Node.js if missing
REM - Installs MongoDB Community Server if missing
REM - Starts MongoDB
REM - Installs npm dependencies
REM - Starts the Node.js server
REM - Writes failures to error.log with timestamp, step, and message
REM ============================================================================

set "LOG_FILE=%~dp0error.log"
set "PROJECT_DIR=%~dp0"

cd /d "%PROJECT_DIR%"
IF %ERRORLEVEL% NEQ 0 (
  call :LogError "Open project directory" "Could not change to %PROJECT_DIR%"
  exit /b 1
)

echo.
echo ========================================
echo WealthFlow API setup for Windows
echo ========================================
echo Project directory: %PROJECT_DIR%
echo Error log: %LOG_FILE%
echo.

call :CheckNode
IF %ERRORLEVEL% NEQ 0 goto :SetupFailed

call :CheckMongoDB
IF %ERRORLEVEL% NEQ 0 goto :SetupFailed

call :StartMongoDB
IF %ERRORLEVEL% NEQ 0 goto :SetupFailed

call :InstallDependencies
IF %ERRORLEVEL% NEQ 0 goto :SetupFailed

call :StartServer
IF %ERRORLEVEL% NEQ 0 goto :SetupFailed

echo.
echo Setup completed successfully.
exit /b 0

:CheckNode
set "STEP=Check Node.js"
echo [1/5] Checking Node.js...
where node >nul 2>nul
IF %ERRORLEVEL% EQU 0 (
  for /f "tokens=*" %%v in ('node --version 2^>nul') do set "NODE_VERSION=%%v"
  echo Node.js is already installed: !NODE_VERSION!
  exit /b 0
)

echo Node.js was not found. Installing Node.js...
call :InstallNode
IF %ERRORLEVEL% NEQ 0 exit /b 1

where node >nul 2>nul
IF %ERRORLEVEL% NEQ 0 (
  call :LogError "%STEP%" "Node.js installation completed, but node is still not available in PATH. Restart the terminal and run this script again."
  exit /b 1
)

for /f "tokens=*" %%v in ('node --version 2^>nul') do set "NODE_VERSION=%%v"
echo Node.js installed successfully: !NODE_VERSION!
exit /b 0

:InstallNode
set "STEP=Install Node.js"
where winget >nul 2>nul
IF %ERRORLEVEL% EQU 0 (
  echo Installing Node.js with winget...
  winget install --id OpenJS.NodeJS --exact --silent --accept-package-agreements --accept-source-agreements
  IF !ERRORLEVEL! EQU 0 exit /b 0
  echo winget Node.js install failed. Trying official MSI fallback...
)

call :DownloadAndInstallNode
IF %ERRORLEVEL% NEQ 0 (
  call :LogError "%STEP%" "Failed to install Node.js with winget and official MSI fallback."
  exit /b 1
)
exit /b 0

:DownloadAndInstallNode
set "STEP=Install Node.js MSI fallback"
set "NODE_MSI=%TEMP%\node-latest-x64.msi"

echo Downloading Node.js official installer...
powershell -NoProfile -ExecutionPolicy Bypass -Command "try { [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12; $index = Invoke-RestMethod -Uri 'https://nodejs.org/dist/index.json'; $version = ($index | Where-Object { $_.version -like 'v24.*' } | Select-Object -First 1).version; if (-not $version) { throw 'Could not find a Node.js v24 release.' }; $url = \"https://nodejs.org/dist/$version/node-$version-x64.msi\"; Write-Host \"Downloading $url\"; Invoke-WebRequest -Uri $url -OutFile '%NODE_MSI%' -UseBasicParsing } catch { Write-Error $_; exit 1 }"
IF %ERRORLEVEL% NEQ 0 (
  call :LogError "%STEP%" "Failed to download the official Node.js v24 installer."
  exit /b 1
)

echo Running Node.js installer silently...
msiexec /i "%NODE_MSI%" /qn /norestart
IF %ERRORLEVEL% NEQ 0 (
  call :LogError "%STEP%" "Node.js MSI installer failed."
  exit /b 1
)

REM Refresh PATH for the current script session in case the MSI updated machine PATH.
set "PATH=%PATH%;%ProgramFiles%\nodejs"
exit /b 0

:CheckMongoDB
set "STEP=Check MongoDB"
echo.
echo [2/5] Checking MongoDB...
where mongod >nul 2>nul
IF %ERRORLEVEL% EQU 0 (
  for /f "tokens=*" %%v in ('mongod --version 2^>nul ^| findstr /B "db version"') do set "MONGO_VERSION=%%v"
  echo MongoDB is already installed: !MONGO_VERSION!
  exit /b 0
)

echo MongoDB was not found. Installing MongoDB Community Server...
where winget >nul 2>nul
IF %ERRORLEVEL% NEQ 0 (
  call :LogError "%STEP%" "MongoDB is not installed and winget is not available. Install App Installer/winget, then run this script again."
  exit /b 1
)

winget install --id MongoDB.Server --exact --silent --accept-package-agreements --accept-source-agreements
IF %ERRORLEVEL% NEQ 0 (
  call :LogError "%STEP%" "Failed to install MongoDB Community Server with winget."
  exit /b 1
)

REM Common winget/MSI install locations. Add them for this run so verification can pass.
set "PATH=%PATH%;%ProgramFiles%\MongoDB\Server\8.0\bin;%ProgramFiles%\MongoDB\Server\7.0\bin;%ProgramFiles%\MongoDB\Server\6.0\bin"

where mongod >nul 2>nul
IF %ERRORLEVEL% NEQ 0 (
  call :LogError "%STEP%" "MongoDB installed, but mongod is still not available in PATH. Restart the terminal and run this script again."
  exit /b 1
)

for /f "tokens=*" %%v in ('mongod --version 2^>nul ^| findstr /B "db version"') do set "MONGO_VERSION=%%v"
echo MongoDB installed successfully: !MONGO_VERSION!
exit /b 0

:StartMongoDB
set "STEP=Start MongoDB"
echo.
echo [3/5] Starting MongoDB service...

sc query MongoDB >nul 2>nul
IF %ERRORLEVEL% NEQ 0 (
  call :LogError "%STEP%" "The MongoDB Windows service was not found. Re-run this script as Administrator or repair the MongoDB installation."
  exit /b 1
)

sc query MongoDB | findstr /I "RUNNING" >nul 2>nul
IF %ERRORLEVEL% EQU 0 (
  echo MongoDB service is already running.
  exit /b 0
)

net start MongoDB
IF %ERRORLEVEL% NEQ 0 (
  call :LogError "%STEP%" "Failed to start MongoDB service. Run Command Prompt as Administrator and try again."
  exit /b 1
)

echo MongoDB service started.
exit /b 0

:InstallDependencies
set "STEP=Install project dependencies"
echo.
echo [4/5] Installing project dependencies...
where npm >nul 2>nul
IF %ERRORLEVEL% NEQ 0 (
  call :LogError "%STEP%" "npm was not found even though Node.js is installed."
  exit /b 1
)

npm install
IF %ERRORLEVEL% NEQ 0 (
  call :LogError "%STEP%" "npm install failed."
  exit /b 1
)

echo Project dependencies are installed.
exit /b 0

:StartServer
set "STEP=Start Node.js server"
echo.
echo [5/5] Starting Node.js server...
echo Press Ctrl+C to stop the server.
echo.

npm start
IF %ERRORLEVEL% NEQ 0 (
  call :LogError "%STEP%" "npm start failed."
  exit /b 1
)

exit /b 0

:LogError
set "LOG_STEP=%~1"
set "LOG_MESSAGE=%~2"
echo [%date% %time%] STEP: %LOG_STEP% ^| ERROR: %LOG_MESSAGE% >> "%LOG_FILE%"
echo.
echo ERROR: %LOG_MESSAGE%
echo Details were written to "%LOG_FILE%".
exit /b 0

:SetupFailed
echo.
echo Setup failed. See "%LOG_FILE%" for details.
exit /b 1
