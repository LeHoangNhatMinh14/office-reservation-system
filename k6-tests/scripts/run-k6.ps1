# Runs a k6 script with the settings from the ".env" file in the k6-tests folder.
#
# Usage (from the repo root):
#   .\k6-tests\scripts\run-k6.ps1 tests\load-test.js
#   .\k6-tests\scripts\run-k6.ps1 tests\load-test.js -RunName load-002
#   .\k6-tests\scripts\run-k6.ps1 tests\load-test.js -RunName load-002 -Grafana
#
# With -RunName, the run is saved in the "results" folder:
#   results\load-002.html   the k6 web dashboard, saved as a file
#   results\load-002.json   the summary numbers
# With -Grafana, the run is also sent to Prometheus (start it first with
# "docker compose up -d" inside k6-tests), tagged with the run name.

param(
    [Parameter(Mandatory = $true)]
    [string]$ScriptPath,

    [string]$RunName = "",

    [switch]$Grafana,

    [int]$Vus = 0,

    [string[]]$K6Arguments = @()
)

# This file lives in "scripts", so the k6-tests folder is one folder up.
# Working from there means "tests\load-test.js" always means the same file.
$rootFolder = Resolve-Path (Join-Path $PSScriptRoot "..")
Set-Location $rootFolder

$envFile = Join-Path $rootFolder ".env"
# -Vus sets the number of virtual users for this run only (the test reads VUS).
if ($Vus -gt 0) {
    $env:VUS = "$Vus"
} else {
    Remove-Item Env:VUS -ErrorAction SilentlyContinue
}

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

# Start from the extra arguments the caller passed in, then add our own.
$allArguments = @($K6Arguments)

if ($RunName -ne "") {
    $resultsFolder = Join-Path $rootFolder "results"
    New-Item -ItemType Directory -Force -Path $resultsFolder | Out-Null

    $summaryPath = Join-Path $resultsFolder "$RunName.json"
    $dashboardPath = Join-Path $resultsFolder "$RunName.html"

    # Never overwrite an earlier run: old results are evidence.
    if (Test-Path $summaryPath) {
        throw "Run name '$RunName' was already used. Pick a new name."
    }

    $env:K6_WEB_DASHBOARD = "true"
    $env:K6_WEB_DASHBOARD_EXPORT = $dashboardPath

    $allArguments += "--summary-export"
    $allArguments += $summaryPath
    $allArguments += "--tag"
    $allArguments += "testid=$RunName"
}

if ($Grafana) {
    if ($RunName -eq "") {
        throw "-Grafana needs -RunName, so you can find the run in the dashboard."
    }

    $allArguments += "-o"
    $allArguments += "experimental-prometheus-rw"
}

k6 run @allArguments $ScriptPath