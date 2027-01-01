# SPDX-License-Identifier: MIT
[CmdletBinding()]
param([Parameter(Mandatory)][string]$Zip,[Parameter(Mandatory)][ValidatePattern('^[a-zA-Z0-9_-]{1,48}$')][string]$Id)
$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.IO.Compression.FileSystem
$root=Join-Path $env:LOCALAPPDATA 'CodexPet/pets'
$target=Join-Path $root $Id
if (Test-Path -LiteralPath $target) {throw "Pack already exists: $Id"}
$stage=Join-Path $root ('.import-'+[guid]::NewGuid().ToString('N'))
$archive=[IO.Compression.ZipFile]::OpenRead((Resolve-Path -LiteralPath $Zip).Path)
try {
    if ($archive.Entries.Count -gt 512 -or !$archive.GetEntry('pet.json')) {throw 'Expected pet.json at ZIP root and at most 512 files.'}
    $total=0L
    foreach ($entry in $archive.Entries) {
        $total+=$entry.Length
        if ($entry.FullName -cnotmatch '^(pet\.json|LICENSE(\.txt)?|[-_\p{L}\p{N} ]{1,96}\.webm)$' -or
            $entry.FullName -match '^(con|prn|aux|nul|com\d|lpt\d) *\.' -or
            ($entry.FullName -eq 'pet.json' -and $entry.Length -gt 65536) -or $total -gt 1GB) {throw 'Unexpected filename or size.'}
    }
    New-Item -ItemType Directory -Path $stage -Force|Out-Null
    foreach ($entry in $archive.Entries) {
        [IO.Compression.ZipFileExtensions]::ExtractToFile($entry,(Join-Path $stage $entry.FullName),$false)
    }
    $manifest=Get-Content -LiteralPath (Join-Path $stage 'pet.json') -Raw -Encoding UTF8|ConvertFrom-Json
    if (!$manifest.name -or !$manifest.actions.idle) {throw 'Missing name or idle.'}
    foreach ($group in $manifest.actions.PSObject.Properties) {
        foreach ($clip in $group.Value) {
            if ($clip -isnot [string] -or !$clip.EndsWith('.webm') -or !$archive.GetEntry($clip)) {throw 'Missing WebM in archive.'}
        }
    }
    [IO.Directory]::Move($stage,$target)
    Write-Output "Imported $Id. Refresh packs in Settings."
} finally {
    $archive.Dispose()
    if ((Test-Path -LiteralPath $stage) -and [IO.Path]::GetDirectoryName([IO.Path]::GetFullPath($stage)) -eq [IO.Path]::GetFullPath($root) -and [IO.Path]::GetFileName($stage) -match '^\.import-[0-9a-f]{32}$') {
        Remove-Item -LiteralPath $stage -Recurse -Force
    }
}
