# Installs the tools the labs need on Windows, using winget. Run in PowerShell:
#   powershell -ExecutionPolicy Bypass -File labs\_shared\scripts\install-prereqs.ps1
# Already-installed packages are skipped by winget. Afterwards CLOSE and REOPEN the terminal so PATH updates apply.
$ErrorActionPreference = "Continue"

if (-not (Get-Command winget -ErrorAction SilentlyContinue)) {
  Write-Host "winget not found. Install 'App Installer' from the Microsoft Store, or install Git, Node.js LTS, and Claude Code via your organisation's software portal / IT support." -ForegroundColor Red
  exit 1
}

$packages = @(
  @{ Id = "Git.Git";            Why = "Git (includes Git Bash, which the labs' init.sh and Claude Code's Bash tool use)" },
  @{ Id = "OpenJS.NodeJS.LTS";  Why = "Node.js LTS (includes npm)" },
  @{ Id = "Anthropic.ClaudeCode"; Why = "Claude Code CLI" }
)
$failedPackages = @()

foreach ($p in $packages) {
  Write-Host "`n==> $($p.Why)" -ForegroundColor Cyan
  winget install -e --id $p.Id --accept-package-agreements --accept-source-agreements
  if ($LASTEXITCODE -ne 0) {
    $failedPackages += $p.Id
    Write-Host "Failed to install $($p.Id) (winget exit code $LASTEXITCODE)." -ForegroundColor Red
  }
}

if ($failedPackages.Count -gt 0) {
  Write-Host "`nInstallation incomplete. Failed packages: $($failedPackages -join ', ')" -ForegroundColor Red
  exit 1
}

Write-Host "`nDone. Close this terminal, open a new one, then run:" -ForegroundColor Green
Write-Host "  node labs\_shared\scripts\check-env.mjs"
Write-Host "Note: winget installs do not auto-update Claude Code. Keep the same version across labs so runs stay comparable; record your version in the evidence log."
