# Runs a k6 script with the settings from the ".env" file in the repo root.
#
# Usage (from any folder):
#   .\scripts\run-k6.ps1 test\old-app-smoke.js
#   .\scripts\run-k6.ps1 test\old-app-smoke.js -K6Arguments "--summary-export","results\run1.json"
 
param(
    [Parameter(Mandatory = $true)]
    [string]$ScriptPath,
 
    [string[]]$K6Arguments = @()
)
 
# This file lives in "scripts", so the repo root is one folder up.
# Working from the repo root means "test\old-app-smoke.js" always means the same file.
$repoRoot = Resolve-Path (Join-Path $PSScriptRoot "..")
Set-Location $repoRoot
 
$envFile = Join-Path $repoRoot ".env"
 
if (-not (Test-Path $envFile)) {
    throw "Missing .env file. Copy .env.example to .env and fill in the values."
}
 
# Read every NAME=value line and set it as an environment variable for this window.
foreach ($line in Get-Content $envFile) {
    $trimmedLine = $line.Trim()
 
    $isEmpty = ($trimmedLine -eq "")
    $isComment = $trimmedLine.StartsWith("#")
    if ($isEmpty -or $isComment) {
        continue
    }
 
    $parts = $trimmedLine.Split("=", 2)
    if ($parts.Count -ne 2) {
        continue
    }
 
    $name = $parts[0].Trim()
    $value = $parts[1].Trim()
    Set-Item -Path "Env:$name" -Value $value
}
 
k6 run @K6Arguments $ScriptPath
 