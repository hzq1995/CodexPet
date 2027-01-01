# SPDX-License-Identifier: MIT
[CmdletBinding(SupportsShouldProcess)]
param()
$ErrorActionPreference='Stop'
$root=Join-Path $env:LOCALAPPDATA 'CodexPet'
$exe=Join-Path $root 'CodexPet.exe'
$link=Join-Path ([Environment]::GetFolderPath('DesktopDirectory')) 'CodexPet.lnk'
if (Test-Path -LiteralPath $link) {
    $target=(New-Object -ComObject WScript.Shell).CreateShortcut($link).TargetPath
    if ($target -eq $exe -and $PSCmdlet.ShouldProcess($link,'Remove shortcut')) {Remove-Item -LiteralPath $link}
}
foreach ($file in @($exe,(Join-Path $root 'CodexPet.previous.exe'))) {
    if ((Test-Path -LiteralPath $file) -and $PSCmdlet.ShouldProcess($file,'Remove launcher')) {Remove-Item -LiteralPath $file}
}
Write-Output 'Preferences, character packs and runtime cache retained. Disable startup in the tray before removing the launcher.'
