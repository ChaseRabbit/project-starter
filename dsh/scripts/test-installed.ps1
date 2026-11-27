param(
  [string]$Runtime = $env:DSH_NODE_EXECUTABLE,
  [string]$InstallDir = $env:DSH_INSTALL_DIR
)
$ErrorActionPreference = 'Stop'
if (-not $Runtime -or -not $InstallDir) {
  throw 'Set DSH_NODE_EXECUTABLE and DSH_INSTALL_DIR, or pass -Runtime (Desktop Electron executable) and -InstallDir (the @deepseek-ai/dsh package directory).'
}
$start = [System.Diagnostics.ProcessStartInfo]::new($Runtime)
$start.WorkingDirectory = Split-Path $PSScriptRoot -Parent
foreach ($argument in @('--test', '--test-isolation=none', './test/bundle.test.mjs')) {
  $start.ArgumentList.Add($argument)
}
$start.Environment['ELECTRON_RUN_AS_NODE'] = '1'
$start.Environment['DSH_INSTALL_DIR'] = $InstallDir
$start.UseShellExecute = $false
$start.RedirectStandardOutput = $true
$start.RedirectStandardError = $true
$start.StandardOutputEncoding = [System.Text.Encoding]::UTF8
$start.StandardErrorEncoding = [System.Text.Encoding]::UTF8
$process = [System.Diagnostics.Process]::Start($start)
$stderr = $process.StandardError.ReadToEndAsync()
$stdout = $process.StandardOutput.ReadToEnd()
$process.WaitForExit()
[Console]::Out.Write($stdout)
[Console]::Error.Write($stderr.Result)
exit $process.ExitCode
