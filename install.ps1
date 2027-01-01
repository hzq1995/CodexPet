# SPDX-License-Identifier: MIT
[CmdletBinding()]
param([switch]$NoLaunch,[switch]$NoShortcut,[string]$Python='python')
$ErrorActionPreference='Stop'
if (-not [Environment]::Is64BitOperatingSystem -or $env:OS -ne 'Windows_NT') {throw 'Windows x64 required.'}
if (-not (Test-Path "$env:WINDIR/Microsoft.NET/Framework64/v4.0.30319/csc.exe")) {throw 'Install .NET Framework 4.x.'}
$root=Join-Path $env:LOCALAPPDATA 'CodexPet'
$exe=Join-Path $root 'CodexPet.exe'
$cache=Join-Path $PSScriptRoot 'build'
$work=Join-Path $cache ('install-'+[guid]::NewGuid().ToString('N'))
$dest=Join-Path $work 'CodexPet.exe'
$shortcut=Join-Path ([Environment]::GetFolderPath('DesktopDirectory')) 'CodexPet.lnk'
if (!$NoShortcut) {
    $link=(New-Object -ComObject WScript.Shell).CreateShortcut($shortcut)
    if ((Test-Path -LiteralPath $shortcut) -and $link.TargetPath -ne $exe) {
        throw 'Desktop shortcut belongs to another installation. Use -NoShortcut or rename that shortcut.'
    }
}
& $Python -X utf8 -c "import sys;sys.exit(sys.version_info < (3,10))"
if ($LASTEXITCODE -ne 0) {throw 'Python 3.10+ required. Pass -Python with a path to python.exe.'}
& $Python -X utf8 (Join-Path $PSScriptRoot 'build.py') --build $cache --out $dest
if ($LASTEXITCODE -ne 0 -or !(Test-Path -LiteralPath $dest)) {throw 'Build failed. Existing installation unchanged.'}
New-Item -ItemType Directory -Force (Join-Path $root 'pets')|Out-Null
$temp=Join-Path $root ('install-'+[guid]::NewGuid().ToString('N')+'.tmp')
Copy-Item -LiteralPath $dest -Destination $temp
if (Test-Path -LiteralPath $exe) {
    [IO.File]::Replace($temp,$exe,(Join-Path $root 'CodexPet.previous.exe'))
} else { [IO.File]::Move($temp,$exe) }
Remove-Item -LiteralPath $dest
Remove-Item -LiteralPath $work
if (!$NoShortcut) {
    $link.TargetPath=$exe
    $link.WorkingDirectory=$root
    $link.Save()
}
Write-Output "Installed $exe"
if (!$NoLaunch) {Start-Process -FilePath $exe -WorkingDirectory $root}
