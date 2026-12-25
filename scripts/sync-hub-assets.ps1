<#
.SYNOPSIS
  Syncs canonical AID platform assets (and optional domain contracts) from aid-hub into a target
  service or widget repository and writes/verifies contracts.lock.json (SHA-256 checksums).
.PARAMETER Target
  Path to the target service or widget repository.
.PARAMETER Domain
  Optional shop domain name (e.g. "orders") to sync domain contracts from contracts/{openapi,golden-master}/<domain>/.
.PARAMETER ContractTag
  Contract release tag recorded in contracts.lock.json (default: "contracts-v0.0.0-local").
.PARAMETER Profile
  Target repo profile: "backend" or "frontend" (controls Golden-Master destination and widget mount contract).
.PARAMETER Check
  Verify SHA-256 checksums against aid-hub and target contracts.lock.json without writing files.
#>
[CmdletBinding()]
param(
  [Parameter(Mandatory = $true)]
  [string]$Target,
  [string]$Domain = "",
  [string]$ContractTag = "contracts-v0.0.0-local",
  [ValidateSet("backend", "frontend")]
  [string]$Profile = "backend",
  [switch]$Check
)

$ErrorActionPreference = "Stop"

$HubRoot = Split-Path -Parent $PSScriptRoot
$TargetRoot = (Resolve-Path $Target).Path
$LockPath = Join-Path $TargetRoot "contracts.lock.json"

function Get-NormalizedSha256([string]$FilePath) {
  # Hash raw bytes (ensure consistent forward-slash paths in lock manifest).
  return (Get-FileHash -Path $FilePath -Algorithm SHA256).Hash.ToLowerInvariant()
}

function Collect-PlatformAssetMappings {
  $dirs = @(
    @{ Src = ".ai"; Dst = ".ai"; ExcludeRegex = '[\\/]\.state([\\/]|$)|[\\/]memory([\\/]|$)' },
    @{ Src = ".agents"; Dst = ".agents"; ExcludeRegex = '' },
    @{ Src = ".github/agents"; Dst = ".github/agents"; ExcludeRegex = '' },
    @{ Src = ".github/hooks"; Dst = ".github/hooks"; ExcludeRegex = '' },
    @{ Src = ".opencode"; Dst = ".opencode"; ExcludeRegex = '' },
    @{ Src = ".specify"; Dst = ".specify"; ExcludeRegex = '' }
  )

  $items = New-Object System.Collections.Generic.List[object]

  foreach ($d in $dirs) {
    $srcDir = Join-Path $HubRoot ($d.Src -replace '/', '\')
    if (-not (Test-Path $srcDir)) { continue }
    Get-ChildItem -Path $srcDir -Recurse -File -Force | ForEach-Object {
      $relFromSrc = $_.FullName.Substring($srcDir.Length).TrimStart('\', '/')
      if ($d.ExcludeRegex -and ($_.FullName -match $d.ExcludeRegex)) { return }
      $dstRel = ($d.Dst + "/" + ($relFromSrc -replace '\\', '/'))
      $items.Add([PSCustomObject]@{
        SrcAbs = $_.FullName
        SrcRel = ($d.Src + "/" + ($relFromSrc -replace '\\', '/'))
        DstRel = $dstRel
        Category = "platform"
      })
    }
  }

  # Glossary snapshot (keeps product repos standalone).
  $glossarySrc = Join-Path $HubRoot "docs\glossary.md"
  if (Test-Path $glossarySrc) {
    $items.Add([PSCustomObject]@{
      SrcAbs = $glossarySrc
      SrcRel = "docs/glossary.md"
      DstRel = "docs/glossary.md"
      Category = "platform"
    })
  }

  # Standing NFR matching target profile.
  $nfrRel = if ($Profile -eq "frontend") {
    "specs/standards/frontend-widget-nfr.md"
  } else {
    "specs/standards/backend-service-nfr.md"
  }
  $nfrSrc = Join-Path $HubRoot ($nfrRel -replace '/', '\')
  if (Test-Path $nfrSrc) {
    $items.Add([PSCustomObject]@{
      SrcAbs = $nfrSrc
      SrcRel = $nfrRel
      DstRel = $nfrRel
      Category = "platform"
    })
  }

  return $items
}

function Collect-ContractMappings {
  $items = New-Object System.Collections.Generic.List[object]

  if ($Profile -eq "frontend") {
    $mountSrc = Join-Path $HubRoot "contracts\widget-mount\mount-contract-v1.md"
    if (Test-Path $mountSrc) {
      $items.Add([PSCustomObject]@{
        SrcAbs = $mountSrc
        SrcRel = "contracts/widget-mount/mount-contract-v1.md"
        DstRel = "contracts/widget-mount/mount-contract-v1.md"
        Category = "contract"
      })
    }
  }

  if (-not [string]::IsNullOrWhiteSpace($Domain)) {
    $openapiDir = Join-Path $HubRoot "contracts\openapi\$Domain"
    if (Test-Path $openapiDir) {
      Get-ChildItem -Path $openapiDir -File -Filter "*.yaml" | ForEach-Object {
        $items.Add([PSCustomObject]@{
          SrcAbs = $_.FullName
          SrcRel = "contracts/openapi/$Domain/$($_.Name)"
          DstRel = "contracts/openapi/$Domain/$($_.Name)"
          Category = "contract"
        })
      }
    }

    $gmDir = Join-Path $HubRoot "contracts\golden-master\$Domain"
    if (Test-Path $gmDir) {
      $gmDstBase = if ($Profile -eq "frontend") {
        "tests/golden-master/$Domain"
      } else {
        "src/test/resources/golden-master/$Domain"
      }
      Get-ChildItem -Path $gmDir -Recurse -File -Filter "cases.json" | ForEach-Object {
        $rel = $_.FullName.Substring($gmDir.Length).TrimStart('\', '/') -replace '\\', '/'
        $items.Add([PSCustomObject]@{
          SrcAbs = $_.FullName
          SrcRel = "contracts/golden-master/$Domain/$rel"
          DstRel = "$gmDstBase/$rel"
          Category = "contract"
        })
      }
    }
  }

  return $items
}

$allItems = @()
$allItems += Collect-PlatformAssetMappings
$allItems += Collect-ContractMappings
$allItems = $allItems | Sort-Object DstRel

if ($Check) {
  $mismatches = New-Object System.Collections.Generic.List[string]
  if (-not (Test-Path $LockPath)) {
    $mismatches.Add("Missing contracts.lock.json in $TargetRoot")
  } else {
    $lock = Get-Content $LockPath -Raw | ConvertFrom-Json
    foreach ($item in $allItems) {
      $dstAbs = Join-Path $TargetRoot ($item.DstRel -replace '/', '\')
      if (-not (Test-Path $dstAbs)) {
        $mismatches.Add("Missing synced file: $($item.DstRel)")
        continue
      }
      $hubHash = Get-NormalizedSha256 $item.SrcAbs
      $dstHash = Get-NormalizedSha256 $dstAbs
      if ($hubHash -ne $dstHash) {
        $mismatches.Add("Checksum mismatch vs aid-hub: $($item.DstRel)")
      }
      $section = if ($item.Category -eq "contract") { $lock.contracts } else { $lock.platformAssets }
      $lockedHash = $null
      if ($section -and $section.PSObject.Properties[$item.DstRel]) {
        $lockedHash = $section.PSObject.Properties[$item.DstRel].Value
      }
      if ($lockedHash -ne $dstHash) {
        $mismatches.Add("Lockfile mismatch in contracts.lock.json: $($item.DstRel)")
      }
    }
  }

  if ($mismatches.Count -gt 0) {
    Write-Error ("sync-hub-assets CHECK FAILED:`n" + ($mismatches -join "`n"))
    exit 1
  }

  Write-Host "[PASS] All $($allItems.Count) synced asset(s) match aid-hub and contracts.lock.json."
  exit 0
}

# Sync files & build deterministic lock manifest.
$contractsMap = [ordered]@{}
$platformMap = [ordered]@{}

foreach ($item in $allItems) {
  $dstAbs = Join-Path $TargetRoot ($item.DstRel -replace '/', '\')
  New-Item -ItemType Directory -Force -Path (Split-Path -Parent $dstAbs) | Out-Null
  Copy-Item -Path $item.SrcAbs -Destination $dstAbs -Force
  $hash = Get-NormalizedSha256 $dstAbs
  if ($item.Category -eq "contract") {
    $contractsMap[$item.DstRel] = $hash
  } else {
    $platformMap[$item.DstRel] = $hash
  }
}

$lockObj = [ordered]@{
  schemaVersion = 1
  hub = "aid-hub"
  profile = $Profile
  domain = if ($Domain) { $Domain } else { $null }
  contractTag = $ContractTag
  contracts = $contractsMap
  platformAssets = $platformMap
}

$lockJson = ($lockObj | ConvertTo-Json -Depth 5) + "`n"
[System.IO.File]::WriteAllText($LockPath, $lockJson, [System.Text.UTF8Encoding]::new($false))

Write-Host "[SYNCED] $($contractsMap.Count) contract file(s) and $($platformMap.Count) platform asset(s) into $TargetRoot"
Write-Host "[LOCKED] $LockPath (contractTag: $ContractTag)"
