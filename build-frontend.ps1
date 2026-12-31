# build-frontend.ps1
# Build the React frontend, copy its production files into Spring Boot static resources,
# and package the backend application.

$ErrorActionPreference = "Stop"

if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
    Write-Error "Node is not installed or not found on PATH. Please install Node.js (LTS) from https://nodejs.org/ and re-run this script."
    exit 1
}

Push-Location -Path "$PSScriptRoot\frontend"
try {
    Write-Host "Installing frontend dependencies (npm ci)..."
    npm ci
    if ($LASTEXITCODE -ne 0) { throw "npm ci failed with exit code $LASTEXITCODE" }

    Write-Host "Building frontend (npm run build)..."
    npm run build
    if ($LASTEXITCODE -ne 0) { throw "npm run build failed with exit code $LASTEXITCODE" }
}
finally {
    Pop-Location
}

$distDir = Join-Path $PSScriptRoot "frontend\dist"
$staticDir = Join-Path $PSScriptRoot "src\main\resources\static"

if (-not (Test-Path (Join-Path $distDir "index.html"))) {
    throw "Frontend build did not produce frontend\dist\index.html"
}

Write-Host "Copying production frontend files into Spring Boot static resources..."
New-Item -ItemType Directory -Path $staticDir -Force | Out-Null
Copy-Item -Path (Join-Path $distDir "*") -Destination $staticDir -Recurse -Force
if ($LASTEXITCODE -ne 0) { throw "Copying frontend build output failed" }

Write-Host "Running Maven package..."
& "$PSScriptRoot\mvnw.cmd" -DskipTests clean package
if ($LASTEXITCODE -ne 0) { throw "Maven package failed with exit code $LASTEXITCODE" }

Write-Host "Build complete. Jar is under target/"
