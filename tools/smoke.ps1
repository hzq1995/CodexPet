# Smoke test installation, ZIP import and removal without touching the desktop.
$ErrorActionPreference='Stop'
$previous=$env:LOCALAPPDATA
$root=Join-Path ([IO.Path]::GetTempPath()) ('codexpet-test-'+[guid]::NewGuid().ToString('N'))
try {
    $env:LOCALAPPDATA=$root
    & ./install.ps1 -NoLaunch -NoShortcut
    $exe=Join-Path $root 'CodexPet/CodexPet.exe'
    Get-FileHash -LiteralPath $exe
    $stage=@(Get-ChildItem build -Directory -Filter 'pet-*'|Sort-Object CreationTimeUtc -Descending)[0]
    $app=Join-Path $stage.FullName resources/app
    $env:PET_HELPER=Join-Path $app runtime/electron-helper
    $env:PET_WEBM=Join-Path $app assets/webm
    node --test monitor.test.cjs packs.test.cjs pastimes.test.cjs
    if ($LASTEXITCODE) { throw 'Packaged asset tests failed' }
    $sample=Join-Path $root 'sample'
    New-Item -ItemType Directory -Path $sample|Out-Null
    Copy-Item examples/starter/pet.json $sample
    Copy-Item (Join-Path $env:PET_HELPER 'dragon/breathe.webm') (Join-Path $sample 'rest.webm')
    $zip=Join-Path $root 'sample.zip'
    Compress-Archive -Path "$sample/*" -DestinationPath $zip
    & ./import-pet.ps1 -Zip $zip -Id starter
    & ./uninstall.ps1 -Confirm:$false
    if (Test-Path $exe) {throw 'Launcher still installed'}
    if (!(Test-Path (Join-Path $root 'CodexPet/pets/starter/rest.webm'))) {throw 'Pack not preserved'}
} finally {
    $env:LOCALAPPDATA=$previous
    Remove-Item Env:PET_HELPER,Env:PET_WEBM -ErrorAction SilentlyContinue
    $full=[IO.Path]::GetFullPath($root)
    $parent=[IO.Path]::GetFullPath([IO.Path]::GetTempPath()).TrimEnd('\')
    if ([IO.Path]::GetDirectoryName($full) -eq $parent -and [IO.Path]::GetFileName($full) -match '^codexpet-test-[a-f0-9]{32}$' -and (Test-Path -LiteralPath $full)) {
        Remove-Item -LiteralPath $full -Recurse -Force
    }
}
