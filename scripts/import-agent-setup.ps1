<#
.SYNOPSIS
  Imports the unmodified upstream AID-multi-agent-setup files into aid-hub without overwriting ADLC overlay files.
.PARAMETER Source
  Path to upstream checkout or snapshot (defaults to ..\install\aid-multi-agent-setup).
.PARAMETER Force
  Overwrite even ADLC-customized overlay files (prompts, playbook, doctor, pre-tool-guard, post-edit-check).
#>
[CmdletBinding()]
param(
  [string]$Source = "",
  [switch]$Force
)

$ErrorActionPreference = "Stop"

$HubRoot = Split-Path -Parent $PSScriptRoot
if ([string]::IsNullOrWhiteSpace($Source)) {
  $Source = Join-Path (Split-Path -Parent $HubRoot) "install\aid-multi-agent-setup"
}

if (-not (Test-Path $Source)) {
  throw "Upstream source directory not found: $Source"
}

# Files copied verbatim from upstream (preserving all upstream bug fixes).
$VerbatimFiles = @(
  ".ai/hooks/adapter-stop.mjs",
  ".ai/hooks/gate-core.mjs",
  ".agents/hooks.json",
  ".github/hooks/guardrails.json",
  ".github/hooks/review-gate.json",
  ".opencode/plugins/repo-hooks.ts",
  ".opencode/tsconfig.json"
)

# Files owned by the AID/ADLC overlay (only seeded on first import unless -Force is passed).
$OverlayManagedFiles = @(
  ".ai/hooks/pre-tool-guard.mjs",
  ".ai/hooks/post-edit-check.mjs",
  ".ai/hooks/doctor.mjs",
  ".ai/playbooks/feature-loop.md"
)

foreach ($rel in $VerbatimFiles) {
  $srcPath = Join-Path $Source $rel
  $dstPath = Join-Path $HubRoot $rel
  if (-not (Test-Path $srcPath)) {
    throw "Missing expected upstream file: $srcPath"
  }
  New-Item -ItemType Directory -Force -Path (Split-Path -Parent $dstPath) | Out-Null
  Copy-Item -Path $srcPath -Destination $dstPath -Force
  Write-Host "[VERBATIM] $rel"
}

foreach ($rel in $OverlayManagedFiles) {
  $srcPath = Join-Path $Source $rel
  $dstPath = Join-Path $HubRoot $rel
  if ((Test-Path $dstPath) -and -not $Force) {
    Write-Host "[KEEP-OVERLAY] $rel (pass -Force to overwrite with upstream)"
    continue
  }
  if (-not (Test-Path $srcPath)) {
    throw "Missing expected upstream file: $srcPath"
  }
  New-Item -ItemType Directory -Force -Path (Split-Path -Parent $dstPath) | Out-Null
  Copy-Item -Path $srcPath -Destination $dstPath -Force
  Write-Host "[SEEDED] $rel"
}

# Report upstream provenance (do NOT copy .ai/memory/, .ai/.state/, or .git/).
$upstreamTxt = Join-Path $Source "UPSTREAM.txt"
if (Test-Path $upstreamTxt) {
  Write-Host "`nUpstream provenance ($upstreamTxt):"
  Get-Content $upstreamTxt | ForEach-Object { Write-Host "  $_" }
} elseif (Test-Path (Join-Path $Source ".git")) {
  $sha = (git -C $Source rev-parse HEAD).Trim()
  Write-Host "`nUpstream git commit: $sha"
}

Write-Host "`nExcluded by AID/ADLC policy: .git/, .ai/.state/, .ai/memory/"
Write-Host "Next: Ensure the ADLC overlay (4-role prompts, protected-path guards, .yml/suppression checks, .specify doctor) is applied."
