# CodexPet · Agent guide

## Installing for a user

- Check Windows x64, Python 3.10+ and the .NET Framework 4.x compiler. Inspect the checkout and read NOTICE.txt. Node 24+ is only needed for tests.
- Use a clean checkout of https://github.com/hzq1995/CodexPet. Run `./install.ps1` from PowerShell. Pass `-Python <path>` for a custom interpreter. The script verifies downloads, builds from source, installs the launcher in `%LOCALAPPDATA%\CodexPet`, creates a desktop shortcut, then starts it. Use `-NoLaunch -NoShortcut` for a noninteractive install.
- Preserve Codex settings, pet preferences, existing character packs and unrelated shortcuts. Never upload session files. An existing running instance must exit for a new build to take effect. Check for a successful build, the executable and a working tray icon before reporting installation.
- To uninstall, disable any autostart in the tray, exit, then run `./uninstall.ps1`. The script preserves settings, packs and extracted runtime caches. Do not remove those without the user's request.

## Development

- Run `node --test monitor.test.cjs packs.test.cjs pastimes.test.cjs` and `python -X utf8 build.py`. To check the staged clips set PET_HELPER and PET_WEBM as in .github/workflows/windows.yml.
- Edit source patches in build.py and companion files here. Files in build/ are disposable build outputs. Do not commit downloaded archives, local settings, logs or binaries.
- Keep README.md (default Chinese) and README.en.md in sync. Keep the gallery order GPT White Dragon, DeepSeek Whale, Pika. External packs are data only, see docs/PET_PACK.md.
