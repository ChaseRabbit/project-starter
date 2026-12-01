# release.ps1 — dsh-project-starter 发布脚本（GitHub 与 npm 同版本一致）
# 用法（任意目录执行）：
#   powershell -File scripts/release.ps1 -Bump patch [-NpmToken npm_xxx] [-Otp 123456] [-SkipPush] [-SkipPublish]
# 顺序：同步母文件 → npm version（提交+打 tag）→ 推送 GitHub → npm publish（tag 与 npm 版本一一对应）
param(
  [ValidateSet('patch', 'minor', 'major')][string]$Bump = 'patch',
  [string]$NpmToken,
  [string]$Otp,
  [switch]$SkipPush,
  [switch]$SkipPublish
)
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot

# 1) 唯一真源同步：PROJECT_STARTER.md → dsh/assets（发布副本进 git，保持双源一致）
Copy-Item (Join-Path $root 'PROJECT_STARTER.md') (Join-Path $root 'dsh\assets\project-starter\PROJECT_STARTER.md') -Force
git -C $root add -A

# 2) 版本：npm version 修改 dsh/package.json 并以 vX.Y.Z 打 tag（连同暂存的副本一起提交）
Push-Location (Join-Path $root 'dsh')
try { npm version $Bump } finally { Pop-Location }
if ($LASTEXITCODE -ne 0) { throw "npm version failed (exit $LASTEXITCODE)" }

# 3) 推送 GitHub（含 tag）
if (-not $SkipPush) {
  git -C $root push origin main
  git -C $root push origin --tags
  if ($LASTEXITCODE -ne 0) { throw 'git push failed' }
}

# 4) 发布 npm（token 只进临时 npmrc，发布后删除；2FA 账号传 -Otp 动态码）
if (-not $SkipPublish) {
  $cfg = $null
  if ($NpmToken) {
    $cfg = Join-Path $env:TEMP ('npm-release-' + [guid]::NewGuid().ToString('N') + '.npmrc')
    Set-Content -Path $cfg -Value "//registry.npmjs.org/:_authToken=$NpmToken" -NoNewline
  }
  $otpArgs = @()
  if ($Otp) { $otpArgs = @('--otp', $Otp) }
  try {
    Push-Location (Join-Path $root 'dsh')
    try {
      if ($cfg) { npm publish --userconfig $cfg --access public @otpArgs } else { npm publish --access public @otpArgs }
      if ($LASTEXITCODE -ne 0) { throw "npm publish failed (exit $LASTEXITCODE)" }
    } finally { Pop-Location }
  } finally {
    if ($cfg -and (Test-Path $cfg)) { Remove-Item $cfg -Force }
  }
}

$version = (Get-Content (Join-Path $root 'dsh\package.json') -Raw | ConvertFrom-Json).version
Write-Host "release done: dsh-project-starter@$version"
