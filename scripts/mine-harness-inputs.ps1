<#
.SYNOPSIS
  Mines historical non-bot inline PR review comments via GitHub CLI (gh) into gitignored tmp/harness-mining/.
.PARAMETER Repo
  GitHub repository in "owner/repo" format.
.PARAMETER Limit
  Maximum number of recent pull request comments to inspect (default: 300).
#>
[CmdletBinding()]
param(
  [Parameter(Mandatory = $true)]
  [string]$Repo,
  [int]$Limit = 300
)

$ErrorActionPreference = "Stop"

if (-not (Get-Command gh -ErrorAction SilentlyContinue)) {
  throw "GitHub CLI (gh) is required for PR mining. Install and authenticate with 'gh auth login'."
}

$HubRoot = Split-Path -Parent $PSScriptRoot
$OutDir = Join-Path $HubRoot "tmp\harness-mining"
New-Item -ItemType Directory -Force -Path $OutDir | Out-Null

$safeName = $Repo -replace '/', '_'
$OutFile = Join-Path $OutDir "$safeName-pr-comments.json"

$raw = gh api --paginate "repos/$Repo/pulls/comments?per_page=100" | ConvertFrom-Json
$filtered = $raw |
  Where-Object {
    $_.user.type -ne "Bot" -and
    -not $_.in_reply_to_id -and
    $_.body -and
    $_.body.Trim().Length -ge 20
  } |
  Select-Object -First $Limit |
  ForEach-Object {
    [PSCustomObject]@{
      id = $_.id
      path = $_.path
      created_at = $_.created_at
      author = $_.user.login
      body = $_.body
      url = $_.html_url
    }
  }

($filtered | ConvertTo-Json -Depth 4) | Set-Content -Encoding utf8 $OutFile
Write-Host "[MINED] $($filtered.Count) non-bot top-level PR comments -> $OutFile"
