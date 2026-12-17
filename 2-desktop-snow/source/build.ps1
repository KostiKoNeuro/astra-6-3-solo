param([switch]$Diagnostic)
$ErrorActionPreference = "Stop"
Push-Location -LiteralPath $PSScriptRoot
try {
    $compiler = Join-Path ([Runtime.InteropServices.RuntimeEnvironment]::GetRuntimeDirectory()) "csc.exe"
    $options = @("/nologo", "/target:winexe", "/optimize+", "/unsafe", "/platform:x64", "/utf8output", "/win32manifest:src\snow.manifest", "/win32icon:art\snow.ico", "/r:System.Drawing.dll", "/r:System.Windows.Forms.dll", "/resource:art\light.png,light.png", "/resource:art\snow.ico,snow.ico")
    $options += "/resource:art\night.png,night.png"
    if ($Diagnostic) { $options += "/define:DIAGNOSTIC"; $options += "/out:checks\Probe.exe" }
    else { $options += "/out:Snowlight.exe" }
    & $compiler @options "src\*.cs"
    if ($LASTEXITCODE -ne 0) { throw "Build failed" }
} finally { Pop-Location }