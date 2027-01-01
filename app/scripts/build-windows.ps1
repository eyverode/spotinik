# Builds Spotinik for Windows. Needs Rust (rustup, MSVC toolchain) and the Visual Studio Build Tools.
$ErrorActionPreference = "Stop"
Set-Location (Join-Path $PSScriptRoot "..")

if (Test-Path ".env") {
    Get-Content ".env" | Where-Object { $_ -match "^\s*([A-Z_]+)=(.+)$" } | ForEach-Object { Set-Item -Path "Env:$($Matches[1])" -Value $Matches[2] }
}
cargo build --release
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

$out = Join-Path (Get-Location) "dist-windows"
New-Item -ItemType Directory -Force -Path $out | Out-Null
$target = if ($env:CARGO_TARGET_DIR) { $env:CARGO_TARGET_DIR } else { "target" }
Copy-Item "$target\release\spotinik.exe" (Join-Path $out "Spotinik.exe") -Force
Write-Host "Ready: $out\Spotinik.exe"
