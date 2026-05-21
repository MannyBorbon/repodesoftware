# Orquestador local: meta + ancla A15 + grep secretos base
$ErrorActionPreference = 'Stop'
Set-Location (Split-Path -Parent $PSScriptRoot)
$alexRoot = (Get-Location).Path

node ./scripts/validate-meta.mjs
if ($LASTEXITCODE -ne 0) { throw "validate-meta.mjs falló" }

$raw = Get-Content -Raw -LiteralPath (Join-Path $alexRoot 'CONTRIBUTING.md')
if ($raw -notmatch 'id="disparadores-reasoning"') { throw 'CONTRIBUTING.md: falta span disparadores-reasoning (A15)' }
if ($raw -notmatch '## Disparadores REASONING') { throw 'CONTRIBUTING.md: falta h2 Disparadores REASONING (A15)' }

$paths = @(Join-Path $alexRoot 'index.meta.yaml')
$chDir = Join-Path $alexRoot 'chapters'
if (Test-Path $chDir) {
  Get-ChildItem -Path $chDir -Filter '*.md' -ErrorAction SilentlyContinue | ForEach-Object { $paths += $_.FullName }
}
$snDir = Join-Path $alexRoot 'snippets'
if (Test-Path $snDir) {
  Get-ChildItem -Path $snDir -Filter '*.md' -ErrorAction SilentlyContinue | ForEach-Object { $paths += $_.FullName }
}
$paths = $paths | Where-Object { $_ -and (Test-Path -LiteralPath $_) }
$hits = Select-String -LiteralPath $paths -Pattern 'sk_live_|AKIA' -ErrorAction SilentlyContinue
if ($hits) { throw "Posible secreto: $($hits[0].Filename):$($hits[0].LineNumber)" }

Write-Host 'check-alexandria: OK'
