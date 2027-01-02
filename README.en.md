# CodexPet

<p align="center">
  <a href="build.py"><img alt="version v2.1.0" src="https://img.shields.io/badge/version-v2.1.0-1686ca?style=flat"></a>
  <a href="https://github.com/hzq1995/CodexPet/releases"><img alt="downloads" src="https://img.shields.io/github/downloads/hzq1995/CodexPet/total?label=downloads&amp;color=7656c9&amp;style=flat"></a>
  <a href="https://github.com/hzq1995/CodexPet/stargazers"><img alt="Stars" src="https://img.shields.io/github/stars/hzq1995/CodexPet?label=Stars&amp;color=da8d12&amp;logo=github&amp;logoColor=white"></a>
  <a href="https://github.com/hzq1995/CodexPet/issues"><img alt="issues" src="https://img.shields.io/github/issues/hzq1995/CodexPet?label=issues&amp;color=339765"></a>
  <a href="LICENSE"><img alt="code license MIT" src="https://img.shields.io/badge/code%20license-MIT-e57532?style=flat"></a>
  <a href="https://github.com/hzq1995/CodexPet/actions/workflows/windows.yml"><img alt="Windows CI" src="https://github.com/hzq1995/CodexPet/actions/workflows/windows.yml/badge.svg"></a>
  <br>
  <a href="https://github.com/hzq1995/CodexPet"><img alt="Repo size" src="https://img.shields.io/github/repo-size/hzq1995/CodexPet?label=repo%20size&amp;color=147ec2&amp;style=flat"></a>
  <img alt="platform Windows x64" src="https://img.shields.io/badge/platform-Windows%20x64-6e44c8?style=flat">
  <a href="docs/usage.md"><img alt="sessions Local + SSH" src="https://img.shields.io/badge/sessions-Local%20%2B%20SSH-018e9f?style=flat"></a>
  <a href="#dragon"><img alt="companions 3" src="https://img.shields.io/badge/companions-3-d44e90?style=flat"></a>
  <a href="#dragon"><img alt="animations 364" src="https://img.shields.io/badge/animations-364-c73c73?style=flat"></a>
</p>

[简体中文](README.md) · **English**

**A desktop companion for Codex on Windows.** Watch local and SSH tasks, catch approval requests and jump back to the right conversation without searching the sidebar.

[Install with AI](#install) · [Custom companions](docs/PET_PACK.md) · [364 animations](#gallery) · [Build from source](#build)

| [GPT White Dragon](#dragon) · 129 | [DeepSeek Whale](#whale) · 115 | [Pika](#pika) · 120 |
| :---: | :---: | :---: |
| [![Victory wings](previews/dragon/cheer.webp)](previews/dragon/cheer.webp) | [![Big wave](previews/whale/点击回应-元气挥手.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/点击回应-元气挥手.webm) | [![Signature pose](previews/pika/salute.webp)](previews/pika/salute.webp) |

**New in 2.1.0** · [Six long loops and three one-minute stories for White Dragon](#dragon-long). She can sit and read or work on her laptop for a couple of minutes. Approvals, completed tasks, errors and direct interactions still take priority.

<a id="install"></a>

## Install with AI

Copy this into your coding assistant on Windows x64.

```text
Install https://github.com/hzq1995/CodexPet from source. Read AGENTS.md, check dependencies and run install.ps1. Create the desktop shortcut, start the app and verify it. Preserve my Codex settings and existing pets.
```

The installer needs Python 3.10+ and the .NET Framework 4.x compiler. It downloads the runtime and animation packs automatically. No API key or administrator privileges are needed for the app. Releases contain media packs only.

## Watch it run

<p align="center"><img src="docs/desktop.webp" width="360" alt="Two tasks, a request for approval, completion and switching companions"></p>

A 26-second recording of the running Windows app with isolated test sessions. Watch the status change, then see the three built-in companions and a one-clip external pack.

| Companion | Animations | Highlights |
|---|---:|---|
| GPT White Dragon | 129 | Keeping you company, coding together, Just goodnight |
| DeepSeek Whale | 115 | Maid dance, seasonal treats and tail slaps |
| Pika | 120 | Wind-up cars, paper planes and robot repairs |

## Getting started

1. Open CodexPet from the desktop. To add another companion, select **⋯ → 设置 → 打开角色目录**, add a [pack](docs/PET_PACK.md), then choose **刷新角色包**. One idle clip is enough.
2. Start a conversation in Codex Desktop. The bubble cycles through titles every four seconds. Hover to pause or expand the arrow to view several tasks. An orange clock means input is needed. A green check means the turn ended.
3. Select **⋯ → 设置 → 桌宠角色** to change companions. Drag to move, click to interact, or enable **闲逛** to let your companion roam. Use **⋯** to pause or resume tracking. To restore a hidden companion, click the tray icon, right-click it and check **显示宠物**, or launch the EXE again.

**Privacy**　Hide titles in settings before sharing your screen. CodexPet reads session records, desktop logs and SSH session mappings locally. It does not connect to your SSH hosts, upload chat content or approve requests. SSH events are inferred and may be delayed or missed.

## Manual install and removal

```powershell
git clone https://github.com/hzq1995/CodexPet.git
cd CodexPet
./install.ps1
```

The unsigned launcher is installed in `%LOCALAPPDATA%\CodexPet`. To update, exit the running app, pull changes and repeat the install. Pass `-NoLaunch -NoShortcut` to skip launch and shortcut creation. Disable autostart, exit, then run `./uninstall.ps1` to remove the installed launcher and its shortcut while keeping settings, packs and cached runtimes.

<a id="build"></a>

## Build from source

Install Python 3.10+ and the .NET Framework 4.x C# compiler. Tests also require Node.js 24+.

```powershell
node --test monitor.test.cjs packs.test.cjs pastimes.test.cjs
python -X utf8 build.py
```

The build verifies the dsh-pet 0.4.15 and Electron 45.2.3 downloads and produces an unsigned portable executable. The build verifies the original packs and the 1.9.0, 2.0.0 and 2.1.0 additions. For offline builds, cache dragon.zip, pika.zip, dragon-1.9.0.zip, pika-1.9.0.zip, dragon-2.0.0.zip, pika-2.0.0.zip and dragon-2.1.0.zip under `build/`. Whale clips come with the upstream package.

The build checks every clip. To repeat the checks in the test suite, set `PET_HELPER` to `resources/app/runtime/electron-helper` under the staging directory printed by the build and run the tests again.

<a id="gallery"></a>

## All animations

Expand a group to browse looping previews. Previews run at 5 fps. See the [asset terms](#license) before use.

<a id="dragon"></a>

## GPT White Dragon · 129

[Originals 01–60](https://github.com/hzq1995/CodexPet/releases/download/assets-1.7.1/dragon.zip) · [New clips 61–90](https://github.com/hzq1995/CodexPet/releases/download/assets-1.9.0/dragon-1.9.0.zip) · [New clips 91–120 and 17 edge fixes](https://github.com/hzq1995/CodexPet/releases/download/assets-2.0.0/dragon-2.0.0.zip)

<a id="dragon-long"></a>

### Long loops and one-minute stories

[Download the 46 source clips](https://github.com/hzq1995/CodexPet/releases/download/assets-2.1.0/dragon-2.1.0.zip)

Six poses share entry and exit clips. The previews show two loop variations per pose and each complete story. Story endings linger in the app.

<details>
<summary>6 long loops</summary>

| 121 · Keeping you company | 122 · A tail for a pillow | 123 · Where we left off |
| :---: | :---: | :---: |
| [![Keeping you company](previews/dragon/long/sit.webp)](previews/dragon/long/sit.webp) | [![A tail for a pillow](previews/dragon/long/cuddle.webp)](previews/dragon/long/cuddle.webp) | [![Where we left off](previews/dragon/long/read.webp)](previews/dragon/long/read.webp) |

| 124 · The next word | 125 · Coding together | 126 · Your call |
| :---: | :---: | :---: |
| [![The next word](previews/dragon/long/write.webp)](previews/dragon/long/write.webp) | [![Coding together](previews/dragon/long/code.webp)](previews/dragon/long/code.webp) | [![Your call](previews/dragon/long/letter.webp)](previews/dragon/long/letter.webp) |

</details>

<details>
<summary>3 stories · about a minute each</summary>

| 127 · Just goodnight | 128 · Found the bug | 129 · An ocean on the next page |
| :---: | :---: | :---: |
| [![Just goodnight](previews/dragon/long/moon.webp)](previews/dragon/long/moon.webp) | [![Found the bug](previews/dragon/long/ladybug.webp)](previews/dragon/long/ladybug.webp) | [![An ocean on the next page](previews/dragon/long/ocean.webp)](previews/dragon/long/ocean.webp) |

</details>

### Original 120 actions

<details>
<summary>01–12　Wing flutter  →  Jog</summary>

| 01 · Wing flutter | 02 · Chin in hand | 03 · Typing |
| :---: | :---: | :---: |
| [![Wing flutter](previews/dragon/breathe.webp)](previews/dragon/breathe.webp) | [![Chin in hand](previews/dragon/ponder.webp)](previews/dragon/ponder.webp) | [![Typing](previews/dragon/type.webp)](previews/dragon/type.webp) |

| 04 · Review a scroll | 05 · Await approval | 06 · Victory wings |
| :---: | :---: | :---: |
| [![Review a scroll](previews/dragon/review.webp)](previews/dragon/review.webp) | [![Await approval](previews/dragon/wait.webp)](previews/dragon/wait.webp) | [![Victory wings](previews/dragon/cheer.webp)](previews/dragon/cheer.webp) |

| 07 · Frustration | 08 · Wave hello | 09 · Midair flutter |
| :---: | :---: | :---: |
| [![Frustration](previews/dragon/oops.webp)](previews/dragon/oops.webp) | [![Wave hello](previews/dragon/wave.webp)](previews/dragon/wave.webp) | [![Midair flutter](previews/dragon/lift.webp)](previews/dragon/lift.webp) |

| 10 · Get back up | 11 · Walk | 12 · Jog |
| :---: | :---: | :---: |
| [![Get back up](previews/dragon/fall.webp)](previews/dragon/fall.webp) | [![Walk](previews/dragon/walk.webp)](previews/dragon/walk.webp) | [![Jog](previews/dragon/run.webp)](previews/dragon/run.webp) |

</details>

<details>
<summary>13–24　Curl up  →  Hug a dragon</summary>

| 13 · Curl up | 14 · Sleep | 15 · Wake up |
| :---: | :---: | :---: |
| [![Curl up](previews/dragon/doze.webp)](previews/dragon/doze.webp) | [![Sleep](previews/dragon/sleep.webp)](previews/dragon/sleep.webp) | [![Wake up](previews/dragon/wake.webp)](previews/dragon/wake.webp) |

| 16 · Look around | 17 · Wing stretch | 18 · Fix hairpin |
| :---: | :---: | :---: |
| [![Look around](previews/dragon/look.webp)](previews/dragon/look.webp) | [![Wing stretch](previews/dragon/stretch.webp)](previews/dragon/stretch.webp) | [![Fix hairpin](previews/dragon/hair.webp)](previews/dragon/hair.webp) |

| 19 · Pat tail | 20 · Yawn | 21 · Folding fan |
| :---: | :---: | :---: |
| [![Pat tail](previews/dragon/tail.webp)](previews/dragon/tail.webp) | [![Yawn](previews/dragon/yawn.webp)](previews/dragon/yawn.webp) | [![Folding fan](previews/dragon/fan.webp)](previews/dragon/fan.webp) |

| 22 · Flower tea | 23 · Pet a cat | 24 · Hug a dragon |
| :---: | :---: | :---: |
| [![Flower tea](previews/dragon/tea.webp)](previews/dragon/tea.webp) | [![Pet a cat](previews/dragon/kitten.webp)](previews/dragon/kitten.webp) | [![Hug a dragon](previews/dragon/dragon.webp)](previews/dragon/dragon.webp) |

</details>

<details>
<summary>25–36　Bite a pear  →  Count on fingers</summary>

| 25 · Bite a pear | 26 · Light a lantern | 27 · Toss a pompom |
| :---: | :---: | :---: |
| [![Bite a pear](previews/dragon/pear.webp)](previews/dragon/pear.webp) | [![Light a lantern](previews/dragon/lantern.webp)](previews/dragon/lantern.webp) | [![Toss a pompom](previews/dragon/ball.webp)](previews/dragon/ball.webp) |

| 28 · Pinwheel | 29 · Build a snowman | 30 · Fold a crane |
| :---: | :---: | :---: |
| [![Pinwheel](previews/dragon/windmill.webp)](previews/dragon/windmill.webp) | [![Build a snowman](previews/dragon/snowman.webp)](previews/dragon/snowman.webp) | [![Fold a crane](previews/dragon/paper.webp)](previews/dragon/paper.webp) |

| 31 · Chase a feather | 32 · Cookie break | 33 · Pocket mirror |
| :---: | :---: | :---: |
| [![Chase a feather](previews/dragon/feather.webp)](previews/dragon/feather.webp) | [![Cookie break](previews/dragon/cookie.webp)](previews/dragon/cookie.webp) | [![Pocket mirror](previews/dragon/mirror.webp)](previews/dragon/mirror.webp) |

| 34 · Ring a bell | 35 · Star pillow | 36 · Count on fingers |
| :---: | :---: | :---: |
| [![Ring a bell](previews/dragon/bells.webp)](previews/dragon/bells.webp) | [![Star pillow](previews/dragon/pillow.webp)](previews/dragon/pillow.webp) | [![Count on fingers](previews/dragon/count.webp)](previews/dragon/count.webp) |

</details>

<details>
<summary>37–48　Magnifying glass  →  Stamp approval</summary>

| 37 · Magnifying glass | 38 · Twist a cube | 39 · Plan a move |
| :---: | :---: | :---: |
| [![Magnifying glass](previews/dragon/lens.webp)](previews/dragon/lens.webp) | [![Twist a cube](previews/dragon/cube.webp)](previews/dragon/cube.webp) | [![Plan a move](previews/dragon/chess.webp)](previews/dragon/chess.webp) |

| 40 · Aha moment | 41 · Quill notes | 42 · Assemble gears |
| :---: | :---: | :---: |
| [![Aha moment](previews/dragon/idea.webp)](previews/dragon/idea.webp) | [![Quill notes](previews/dragon/note.webp)](previews/dragon/note.webp) | [![Assemble gears](previews/dragon/gear.webp)](previews/dragon/gear.webp) |

| 43 · Calculator | 44 · Draw a flower | 45 · Take a photo |
| :---: | :---: | :---: |
| [![Calculator](previews/dragon/calc.webp)](previews/dragon/calc.webp) | [![Draw a flower](previews/dragon/paint.webp)](previews/dragon/paint.webp) | [![Take a photo](previews/dragon/camera.webp)](previews/dragon/camera.webp) |

| 46 · Mix a potion | 47 · Sort files | 48 · Stamp approval |
| :---: | :---: | :---: |
| [![Mix a potion](previews/dragon/potion.webp)](previews/dragon/potion.webp) | [![Sort files](previews/dragon/sort.webp)](previews/dragon/sort.webp) | [![Stamp approval](previews/dragon/stamp.webp)](previews/dragon/stamp.webp) |

</details>

<details>
<summary>49–60　Treasure chest  →  Dizzy spell</summary>

| 49 · Treasure chest | 50 · Turn hourglass | 51 · Check watch |
| :---: | :---: | :---: |
| [![Treasure chest](previews/dragon/box.webp)](previews/dragon/box.webp) | [![Turn hourglass](previews/dragon/sand.webp)](previews/dragon/sand.webp) | [![Check watch](previews/dragon/watch.webp)](previews/dragon/watch.webp) |

| 52 · Applaud | 53 · Offer flowers | 54 · Open a gift |
| :---: | :---: | :---: |
| [![Applaud](previews/dragon/clap.webp)](previews/dragon/clap.webp) | [![Offer flowers](previews/dragon/flowers.webp)](previews/dragon/flowers.webp) | [![Open a gift](previews/dragon/gift.webp)](previews/dragon/gift.webp) |

| 55 · Broken pencil | 56 · Tangled yarn | 57 · Curtsy |
| :---: | :---: | :---: |
| [![Broken pencil](previews/dragon/pencil.webp)](previews/dragon/pencil.webp) | [![Tangled yarn](previews/dragon/knot.webp)](previews/dragon/knot.webp) | [![Curtsy](previews/dragon/bow.webp)](previews/dragon/bow.webp) |

| 58 · Heart hands | 59 · Wink and salute | 60 · Dizzy spell |
| :---: | :---: | :---: |
| [![Heart hands](previews/dragon/heart.webp)](previews/dragon/heart.webp) | [![Wink and salute](previews/dragon/wink.webp)](previews/dragon/wink.webp) | [![Dizzy spell](previews/dragon/dizzy.webp)](previews/dragon/dizzy.webp) |

</details>

<a id="dragon-190"></a>

<details>
<summary>61–72　Drum solo  →  Tangled in a cape</summary>

| 61 · Drum solo | 62 · Peek from behind sleeves | 63 · Stretch the dough |
| :---: | :---: | :---: |
| [![Drum solo](previews/dragon/drum.webp)](previews/dragon/drum.webp) | [![Peek from behind sleeves](previews/dragon/tuck.webp)](previews/dragon/tuck.webp) | [![Stretch the dough](previews/dragon/dough.webp)](previews/dragon/dough.webp) |

| 64 · Tiptoe wingbeats | 65 · A bashful giggle | 66 · A dragon hatches |
| :---: | :---: | :---: |
| [![Tiptoe wingbeats](previews/dragon/skipbeat.webp)](previews/dragon/skipbeat.webp) | [![A bashful giggle](previews/dragon/shysmile.webp)](previews/dragon/shysmile.webp) | [![A dragon hatches](previews/dragon/hatch.webp)](previews/dragon/hatch.webp) |

| 67 · Sour lemon | 68 · Yo-yo bounce | 69 · Squirrel and acorn |
| :---: | :---: | :---: |
| [![Sour lemon](previews/dragon/lemon.webp)](previews/dragon/lemon.webp) | [![Yo-yo bounce](previews/dragon/yo.webp)](previews/dragon/yo.webp) | [![Squirrel and acorn](previews/dragon/acorn.webp)](previews/dragon/acorn.webp) |

| 70 · Sail a paper boat | 71 · Skateboard balance | 72 · Tangled in a cape |
| :---: | :---: | :---: |
| [![Sail a paper boat](previews/dragon/sail.webp)](previews/dragon/sail.webp) | [![Skateboard balance](previews/dragon/skate.webp)](previews/dragon/skate.webp) | [![Tangled in a cape](previews/dragon/scarflet.webp)](previews/dragon/scarflet.webp) |

</details>


<details>
<summary>73–84　Check the compass  →  Bite the gold medal</summary>

| 73 · Check the compass | 74 · Fit the puzzle | 75 · Crystal ball |
| :---: | :---: | :---: |
| [![Check the compass](previews/dragon/compass.webp)](previews/dragon/compass.webp) | [![Fit the puzzle](previews/dragon/tangram.webp)](previews/dragon/tangram.webp) | [![Crystal ball](previews/dragon/crystal.webp)](previews/dragon/crystal.webp) |

| 76 · Stack blocks | 77 · Forge a crown | 78 · Paint a crescent |
| :---: | :---: | :---: |
| [![Stack blocks](previews/dragon/blocks.webp)](previews/dragon/blocks.webp) | [![Forge a crown](previews/dragon/forge.webp)](previews/dragon/forge.webp) | [![Paint a crescent](previews/dragon/sweepink.webp)](previews/dragon/sweepink.webp) |

| 79 · Knit a scarf | 80 · Wax seal | 81 · Tie a scroll |
| :---: | :---: | :---: |
| [![Knit a scarf](previews/dragon/loom.webp)](previews/dragon/loom.webp) | [![Wax seal](previews/dragon/seal.webp)](previews/dragon/seal.webp) | [![Tie a scroll](previews/dragon/bundle.webp)](previews/dragon/bundle.webp) |

| 82 · Ring the gong | 83 · Wave a pennant | 84 · Bite the gold medal |
| :---: | :---: | :---: |
| [![Ring the gong](previews/dragon/knocker.webp)](previews/dragon/knocker.webp) | [![Wave a pennant](previews/dragon/flag.webp)](previews/dragon/flag.webp) | [![Bite the gold medal](previews/dragon/medal.webp)](previews/dragon/medal.webp) |

</details>


<details>
<summary>85–90　Catch a bouquet  →  Bunny snuggle</summary>

| 85 · Catch a bouquet | 86 · A smoky hiccup | 87 · Gust of wind |
| :---: | :---: | :---: |
| [![Catch a bouquet](previews/dragon/bouquet.webp)](previews/dragon/bouquet.webp) | [![A smoky hiccup](previews/dragon/smoke.webp)](previews/dragon/smoke.webp) | [![Gust of wind](previews/dragon/umbrella.webp)](previews/dragon/umbrella.webp) |

| 88 · Boop | 89 · Wing peekaboo | 90 · Bunny snuggle |
| :---: | :---: | :---: |
| [![Boop](previews/dragon/boop.webp)](previews/dragon/boop.webp) | [![Wing peekaboo](previews/dragon/peekwing.webp)](previews/dragon/peekwing.webp) | [![Bunny snuggle](previews/dragon/bunny.webp)](previews/dragon/bunny.webp) |

</details>

<a id="dragon-new"></a>

<details>
<summary>91–102　Ears in the breeze  →  Wing umbrella</summary>

| 91 · Ears in the breeze | 92 · Tail saves the pudding | 93 · Glassblowing |
| :---: | :---: | :---: |
| [![Ears in the breeze](previews/dragon/earwind.webp)](previews/dragon/earwind.webp) | [![Tail saves the pudding](previews/dragon/custard.webp)](previews/dragon/custard.webp) | [![Glassblowing](previews/dragon/glassbead.webp)](previews/dragon/glassbead.webp) |

| 94 · Tail around her feet | 95 · Folding her wings | 96 · Smooth out a sleeve |
| :---: | :---: | :---: |
| [![Tail around her feet](previews/dragon/tailcurl.webp)](previews/dragon/tailcurl.webp) | [![Folding her wings](previews/dragon/foldwing.webp)](previews/dragon/foldwing.webp) | [![Smooth out a sleeve](previews/dragon/sleevetidy.webp)](previews/dragon/sleevetidy.webp) |

| 97 · A moment of rest | 98 · A lock caught on a horn | 99 · Connect the stars |
| :---: | :---: | :---: |
| [![A moment of rest](previews/dragon/slowblink.webp)](previews/dragon/slowblink.webp) | [![A lock caught on a horn](previews/dragon/hornlock.webp)](previews/dragon/hornlock.webp) | [![Connect the stars](previews/dragon/starmap.webp)](previews/dragon/starmap.webp) |

| 100 · Match the key | 101 · Listen to a seashell | 102 · Wing umbrella |
| :---: | :---: | :---: |
| [![Match the key](previews/dragon/lockpick.webp)](previews/dragon/lockpick.webp) | [![Listen to a seashell](previews/dragon/seashell.webp)](previews/dragon/seashell.webp) | [![Wing umbrella](previews/dragon/rainwing.webp)](previews/dragon/rainwing.webp) |

</details>


<details>
<summary>103–114　A sock on her horn  →  Align a star chart</summary>

| 103 · A sock on her horn | 104 · Rolling a blanket | 105 · Frost flower |
| :---: | :---: | :---: |
| [![A sock on her horn](previews/dragon/sock.webp)](previews/dragon/sock.webp) | [![Rolling a blanket](previews/dragon/rollrug.webp)](previews/dragon/rollrug.webp) | [![Frost flower](previews/dragon/frost.webp)](previews/dragon/frost.webp) |

| 106 · Finch on a horn | 107 · Fan the embers | 108 · Grinding stardust |
| :---: | :---: | :---: |
| [![Finch on a horn](previews/dragon/bird.webp)](previews/dragon/bird.webp) | [![Fan the embers](previews/dragon/bellows.webp)](previews/dragon/bellows.webp) | [![Grinding stardust](previews/dragon/mortar.webp)](previews/dragon/mortar.webp) |

| 109 · A potter’s wheel | 110 · Tap the tip of her tail | 111 · Release the fireflies |
| :---: | :---: | :---: |
| [![A potter’s wheel](previews/dragon/pottery.webp)](previews/dragon/pottery.webp) | [![Tap the tip of her tail](previews/dragon/tailtouch.webp)](previews/dragon/tailtouch.webp) | [![Release the fireflies](previews/dragon/fireflies.webp)](previews/dragon/fireflies.webp) |

| 112 · Peek over a shield | 113 · Weigh the gems | 114 · Align a star chart |
| :---: | :---: | :---: |
| [![Peek over a shield](previews/dragon/shield.webp)](previews/dragon/shield.webp) | [![Weigh the gems](previews/dragon/balance.webp)](previews/dragon/balance.webp) | [![Align a star chart](previews/dragon/orrery.webp)](previews/dragon/orrery.webp) |

</details>


<details>
<summary>115–120　Tap her tail  →  Tail caught in a book</summary>

| 115 · Tap her tail | 116 · Choose a gemstone | 117 · A little crown |
| :---: | :---: | :---: |
| [![Tap her tail](previews/dragon/tailtap.webp)](previews/dragon/tailtap.webp) | [![Choose a gemstone](previews/dragon/choices.webp)](previews/dragon/choices.webp) | [![A little crown](previews/dragon/crown.webp)](previews/dragon/crown.webp) |

| 118 · Petal twirl | 119 · Mushroom spell | 120 · Tail caught in a book |
| :---: | :---: | :---: |
| [![Petal twirl](previews/dragon/petals.webp)](previews/dragon/petals.webp) | [![Mushroom spell](previews/dragon/mushroom.webp)](previews/dragon/mushroom.webp) | [![Tail caught in a book](previews/dragon/bookmark.webp)](previews/dragon/bookmark.webp) |

</details>

<a id="whale"></a>

## DeepSeek Whale · 115

[Original clips](https://github.com/PC2005-cloud/dsh-pet/tree/v0.4.15/dsh-pet/assets/webm)

<details>
<summary>01–12　Juggle three balls  →  Dash sideways</summary>

| 01 · Juggle three balls | 02 · Gomoku | 03 · Look around |
| :---: | :---: | :---: |
| [![Juggle three balls](previews/whale/三球抛接.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/三球抛接.webm) | [![Gomoku](previews/whale/下五子棋.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/下五子棋.webm) | [![Look around](previews/whale/东张西望.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/东张西望.webm) |

| 04 · Mooncakes | 05 · Maid dance | 06 · Flat broke |
| :---: | :---: | :---: |
| [![Mooncakes](previews/whale/中秋赏月吃月饼.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/中秋赏月吃月饼.webm) | [![Maid dance](previews/whale/优雅女仆舞.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/优雅女仆舞.webm) | [![Flat broke](previews/whale/余额-分文不剩.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/余额-分文不剩.webm) |

| 07 · Count coins | 08 · Empty purse | 09 · Jingling gold |
| :---: | :---: | :---: |
| [![Count coins](previews/whale/余额-数金皱眉.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/余额-数金皱眉.webm) | [![Empty purse](previews/whale/余额-袋空如洗.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/余额-袋空如洗.webm) | [![Jingling gold](previews/whale/余额-金袋叮当.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/余额-金袋叮当.webm) |

| 10 · Coin pouch | 11 · Overflowing purse | 12 · Dash sideways |
| :---: | :---: | :---: |
| [![Coin pouch](previews/whale/余额-钱袋如常.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/余额-钱袋如常.webm) | [![Overflowing purse](previews/whale/余额-钱袋满溢.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/余额-钱袋满溢.webm) | [![Dash sideways](previews/whale/侧身急躁跑.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/侧身急躁跑.webm) |

</details>

<details>
<summary>13–24　Caught snacking  →  Toy car</summary>

| 13 · Caught snacking | 14 · Write code | 15 · Brush calligraphy |
| :---: | :---: | :---: |
| [![Caught snacking](previews/whale/偷吃零食被抓住.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/偷吃零食被抓住.webm) | [![Write code](previews/whale/写代码.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/写代码.webm) | [![Brush calligraphy](previews/whale/写福字.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/写福字.webm) |

| 16 · Conjure flowers | 17 · Animal friends | 18 · Puzzle cube |
| :---: | :---: | :---: |
| [![Conjure flowers](previews/whale/凭空生花.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/凭空生花.webm) | [![Animal friends](previews/whale/动物环绕.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/动物环绕.webm) | [![Puzzle cube](previews/whale/原地专心玩魔方.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/原地专心玩魔方.webm) |

| 19 · Power nap | 20 · Run left | 21 · Tap the desk |
| :---: | :---: | :---: |
| [![Power nap](previews/whale/原地小憩沉眠.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/原地小憩沉眠.webm) | [![Run left](previews/whale/原地左转奔跑.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/原地左转奔跑.webm) | [![Tap the desk](previews/whale/原地敲击桌面互动.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/原地敲击桌面互动.webm) |

| 22 · Air walk | 23 · Jump and smash | 24 · Toy car |
| :---: | :---: | :---: |
| [![Air walk](previews/whale/原地漂浮踏步.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/原地漂浮踏步.webm) | [![Jump and smash](previews/whale/原地跳跃抓碎头顶物品.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/原地跳跃抓碎头顶物品.webm) | [![Toy car](previews/whale/原地蹲下玩玩具汽车.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/原地蹲下玩玩具汽车.webm) |

</details>

<details>
<summary>25–36　Squash down  →  Steamed rice</summary>

| 25 · Squash down | 26 · Turn into a dove | 27 · Pop dance |
| :---: | :---: | :---: |
| [![Squash down](previews/whale/原地重力下蹲压缩.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/原地重力下蹲压缩.webm) | [![Turn into a dove](previews/whale/变鸽子.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/变鸽子.webm) | [![Pop dance](previews/whale/可爱宅舞.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/可爱宅舞.webm) |

| 28 · Eat tokens | 29 · Melting ice cream | 30 · Lunch |
| :---: | :---: | :---: |
| [![Eat tokens](previews/whale/吃Token.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/吃Token.webm) | [![Melting ice cream](previews/whale/吃冰淇淋融化.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/吃冰淇淋融化.webm) | [![Lunch](previews/whale/吃午餐.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/吃午餐.webm) |

| 31 · Hairy crab | 32 · Rice cake | 33 · Breakfast |
| :---: | :---: | :---: |
| [![Hairy crab](previews/whale/吃大闸蟹.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/吃大闸蟹.webm) | [![Rice cake](previews/whale/吃年糕.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/吃年糕.webm) | [![Breakfast](previews/whale/吃早餐.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/吃早餐.webm) |

| 34 · Dinner | 35 · Sweet dumplings | 36 · Steamed rice |
| :---: | :---: | :---: |
| [![Dinner](previews/whale/吃晚餐.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/吃晚餐.webm) | [![Sweet dumplings](previews/whale/吃汤圆.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/吃汤圆.webm) | [![Steamed rice](previews/whale/吃白饭.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/吃白饭.webm) |

</details>

<details>
<summary>37–48　Zongzi  →  Play the flute</summary>

| 37 · Zongzi | 38 · Candied fruit | 39 · Laba porridge |
| :---: | :---: | :---: |
| [![Zongzi](previews/whale/吃粽子.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/吃粽子.webm) | [![Candied fruit](previews/whale/吃糖葫芦.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/吃糖葫芦.webm) | [![Laba porridge](previews/whale/吃腊八粥.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/吃腊八粥.webm) |

| 40 · Watermelon | 41 · Chongyang cake | 42 · Longevity noodles |
| :---: | :---: | :---: |
| [![Watermelon](previews/whale/吃西瓜.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/吃西瓜.webm) | [![Chongyang cake](previews/whale/吃重阳糕.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/吃重阳糕.webm) | [![Longevity noodles](previews/whale/吃长寿面.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/吃长寿面.webm) |

| 43 · Qingtuan | 44 · Rice bowl | 45 · Rice ball |
| :---: | :---: | :---: |
| [![Qingtuan](previews/whale/吃青团.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/吃青团.webm) | [![Rice bowl](previews/whale/吃饭·碗饭.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/吃饭·碗饭.webm) | [![Rice ball](previews/whale/吃饭团.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/吃饭团.webm) |

| 46 · Dumplings | 47 · Inflate a balloon | 48 · Play the flute |
| :---: | :---: | :---: |
| [![Dumplings](previews/whale/吃饺子.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/吃饺子.webm) | [![Inflate a balloon](previews/whale/吹气球.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/吹气球.webm) | [![Play the flute](previews/whale/吹笛子.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/吹笛子.webm) |

</details>

<details>
<summary>49–60　Sleepy yawns  →  Victory hop</summary>

| 49 · Sleepy yawns | 50 · Build a snowman | 51 · Snack time |
| :---: | :---: | :---: |
| [![Sleepy yawns](previews/whale/哈欠连天.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/哈欠连天.webm) | [![Build a snowman](previews/whale/堆雪人.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/堆雪人.webm) | [![Snack time](previews/whale/大口吃零食.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/大口吃零食.webm) |

| 52 · Maid curtsy | 53 · Full spin | 54 · Play violin |
| :---: | :---: | :---: |
| [![Maid curtsy](previews/whale/女仆屈膝礼仪.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/女仆屈膝礼仪.webm) | [![Full spin](previews/whale/小幅度原地360度旋转展示.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/小幅度原地360度旋转展示.webm) | [![Play violin](previews/whale/小提琴演奏.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/小提琴演奏.webm) |

| 55 · Pace and peek | 56 · Sigh and sweat | 57 · Busy tapping |
| :---: | :---: | :---: |
| [![Pace and peek](previews/whale/工作状态-原地踱步张望.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/工作状态-原地踱步张望.webm) | [![Sigh and sweat](previews/whale/工作状态-垂头叹气冒汗.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/工作状态-垂头叹气冒汗.webm) | [![Busy tapping](previews/whale/工作状态-忙碌点按.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/工作状态-忙碌点按.webm) |

| 58 · Thought bubbles | 59 · File and sort | 60 · Victory hop |
| :---: | :---: | :---: |
| [![Thought bubbles](previews/whale/工作状态-思考冒泡.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/工作状态-思考冒泡.webm) | [![File and sort](previews/whale/工作状态-清点归档.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/工作状态-清点归档.webm) | [![Victory hop](previews/whale/工作状态-雀跃庆祝.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/工作状态-雀跃庆祝.webm) |

</details>

<details>
<summary>61–72　Happy jog  →  Sky lantern</summary>

| 61 · Happy jog | 62 · Quiet breathing | 63 · Hum a tune |
| :---: | :---: | :---: |
| [![Happy jog](previews/whale/开心小跑.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/开心小跑.webm) | [![Quiet breathing](previews/whale/待机呼吸休闲.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/待机呼吸休闲.webm) | [![Hum a tune](previews/whale/悠闲哼歌.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/悠闲哼歌.webm) |

| 64 · Card trick | 65 · Startled awake | 66 · Spinning top |
| :---: | :---: | :---: |
| [![Card trick](previews/whale/扑克魔术.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/扑克魔术.webm) | [![Startled awake](previews/whale/打瞌睡被惊醒.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/打瞌睡被惊醒.webm) | [![Spinning top](previews/whale/抽陀螺.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/抽陀螺.webm) |

| 67 · Unwrap a gift | 68 · Autumn flowers | 69 · Cool off |
| :---: | :---: | :---: |
| [![Unwrap a gift](previews/whale/拆礼物.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/拆礼物.webm) | [![Autumn flowers](previews/whale/插茱萸赏菊.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/插茱萸赏菊.webm) | [![Cool off](previews/whale/摇扇纳凉.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/摇扇纳凉.webm) |

| 70 · Pet a cat | 71 · Red envelope | 72 · Sky lantern |
| :---: | :---: | :---: |
| [![Pet a cat](previews/whale/撸猫.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/撸猫.webm) | [![Red envelope](previews/whale/收红包.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/收红包.webm) | [![Sky lantern](previews/whale/放孔明灯.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/放孔明灯.webm) |

</details>

<details>
<summary>73–84　River lantern  →  Shy surprise</summary>

| 73 · River lantern | 74 · Fireworks | 75 · Fly a kite |
| :---: | :---: | :---: |
| [![River lantern](previews/whale/放河灯.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/放河灯.webm) | [![Fireworks](previews/whale/放烟花.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/放烟花.webm) | [![Fly a kite](previews/whale/放风筝.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/放风筝.webm) |

| 76 · Outfit swap | 77 · What to eat | 78 · Brush teeth |
| :---: | :---: | :---: |
| [![Outfit swap](previews/whale/整体换装试色.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/整体换装试色.webm) | [![What to eat](previews/whale/是啊，吃什么.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/是啊，吃什么.webm) | [![Brush teeth](previews/whale/晨间刷牙.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/晨间刷牙.webm) |

| 79 · Waiting for dinner | 80 · Hot pot | 81 · Think aloud |
| :---: | :---: | :---: |
| [![Waiting for dinner](previews/whale/期待开饭.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/期待开饭.webm) | [![Hot pot](previews/whale/涮火锅.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/涮火锅.webm) | [![Think aloud](previews/whale/深度思考碎碎念.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/深度思考碎碎念.webm) |

| 82 · Pout | 83 · Big wave | 84 · Shy surprise |
| :---: | :---: | :---: |
| [![Pout](previews/whale/点击回应-傲娇生气.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/点击回应-傲娇生气.webm) | [![Big wave](previews/whale/点击回应-元气挥手.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/点击回应-元气挥手.webm) | [![Shy surprise](previews/whale/点击回应-害羞惊讶.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/点击回应-害羞惊讶.webm) |

</details>

<details>
<summary>85–96　Happy bounce  →  Wipe the desk</summary>

| 85 · Happy bounce | 86 · Tickled | 87 · Mirror check |
| :---: | :---: | :---: |
| [![Happy bounce](previews/whale/点击回应-开心跃动.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/点击回应-开心跃动.webm) | [![Tickled](previews/whale/点击回应-挠痒咯咯笑.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/点击回应-挠痒咯咯笑.webm) | [![Mirror check](previews/whale/照镜子.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/照镜子.webm) |

| 88 · Water pistol | 89 · Game rage | 90 · Tail slap |
| :---: | :---: | :---: |
| [![Water pistol](previews/whale/玩水枪.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/玩水枪.webm) | [![Game rage](previews/whale/玩游戏气急败坏.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/玩游戏气急败坏.webm) | [![Tail slap](previews/whale/用鲸鱼尾巴拍打地面.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/用鲸鱼尾巴拍打地面.webm) |

| 91 · Fall asleep | 92 · Deep sleep | 93 · Wake up |
| :---: | :---: | :---: |
| [![Fall asleep](previews/whale/睡觉-开始.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/睡觉-开始.webm) | [![Deep sleep](previews/whale/睡觉-循环.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/睡觉-循环.webm) | [![Wake up](previews/whale/睡觉-起来.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/睡觉-起来.webm) |

| 94 · Daydream | 95 · Talk to screen | 96 · Wipe the desk |
| :---: | :---: | :---: |
| [![Daydream](previews/whale/碎碎念-发呆碎碎念.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/碎碎念-发呆碎碎念.webm) | [![Talk to screen](previews/whale/碎碎念-对屏碎碎念.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/碎碎念-对屏碎碎念.webm) | [![Wipe the desk](previews/whale/碎碎念-擦桌碎碎念.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/碎碎念-擦桌碎碎念.webm) |

</details>

<details>
<summary>97–108　Dizzy bump  →  Trim the tree</summary>

| 97 · Dizzy bump | 98 · Thread a needle | 99 · Lion dance |
| :---: | :---: | :---: |
| [![Dizzy bump](previews/whale/碰撞回应-眩晕扶额.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/碰撞回应-眩晕扶额.webm) | [![Thread a needle](previews/whale/穿针乞巧.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/穿针乞巧.webm) | [![Lion dance](previews/whale/舞狮头.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/舞狮头.webm) |

| 100 · Swing ride | 101 · Little ghost | 102 · Blue whale |
| :---: | :---: | :---: |
| [![Swing ride](previews/whale/荡秋千.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/荡秋千.webm) | [![Little ghost](previews/whale/萌化小幽灵.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/萌化小幽灵.webm) | [![Blue whale](previews/whale/蓝鲸现世.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/蓝鲸现世.webm) |

| 103 · Butterflies and bees | 104 · Crab walk | 105 · Jump scare |
| :---: | :---: | :---: |
| [![Butterflies and bees](previews/whale/蝴蝶蜜蜂环绕头顶开花.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/蝴蝶蜜蜂环绕头顶开花.webm) | [![Crab walk](previews/whale/螃蟹走路.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/螃蟹走路.webm) | [![Jump scare](previews/whale/被吓一跳.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/被吓一跳.webm) |

| 106 · Buried in leaves | 107 · Picked up | 108 · Trim the tree |
| :---: | :---: | :---: |
| [![Buried in leaves](previews/whale/被落叶淹没.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/被落叶淹没.webm) | [![Picked up](previews/whale/被鼠标拖拽悬空反馈.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/被鼠标拖拽悬空反馈.webm) | [![Trim the tree](previews/whale/装点圣诞树.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/装点圣诞树.webm) |

</details>

<details>
<summary>109–115　Jack-o’-lantern  →  Whale bubbles</summary>

| 109 · Jack-o’-lantern | 110 · Big stretch | 111 · Kick shuttlecock |
| :---: | :---: | :---: |
| [![Jack-o’-lantern](previews/whale/讨糖南瓜灯.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/讨糖南瓜灯.webm) | [![Big stretch](previews/whale/超大伸懒腰.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/超大伸懒腰.webm) | [![Kick shuttlecock](previews/whale/踢毽子.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/踢毽子.webm) |

| 112 · Swing dance | 113 · Quick notes | 114 · Rocking horse |
| :---: | :---: | :---: |
| [![Swing dance](previews/whale/轻快摇摆舞.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/轻快摇摆舞.webm) | [![Quick notes](previews/whale/轻快记录.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/轻快记录.webm) | [![Rocking horse](previews/whale/骑木马.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/骑木马.webm) |

| 115 · Whale bubbles |
| :---: |
| [![Whale bubbles](previews/whale/鲸鱼吐泡泡特效.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/鲸鱼吐泡泡特效.webm) |

</details>

<a id="pika"></a>

## Pika · 120

[Originals 01–60](https://github.com/hzq1995/CodexPet/releases/download/assets-1.7.1/pika.zip) · [New clips 61–93](https://github.com/hzq1995/CodexPet/releases/download/assets-1.9.0/pika-1.9.0.zip) · [New clips 94–120](https://github.com/hzq1995/CodexPet/releases/download/assets-2.0.0/pika-2.0.0.zip)

<details>
<summary>01–12　Breathe  →  Typing</summary>

| 01 · Breathe | 02 · Look around | 03 · Stretch |
| :---: | :---: | :---: |
| [![Breathe](previews/pika/breathe.webp)](previews/pika/breathe.webp) | [![Look around](previews/pika/look.webp)](previews/pika/look.webp) | [![Stretch](previews/pika/stretch.webp)](previews/pika/stretch.webp) |

| 04 · Fix bangs | 05 · Gentle sway | 06 · Star charm |
| :---: | :---: | :---: |
| [![Fix bangs](previews/pika/hair.webp)](previews/pika/hair.webp) | [![Gentle sway](previews/pika/sway.webp)](previews/pika/sway.webp) | [![Star charm](previews/pika/star.webp)](previews/pika/star.webp) |

| 07 · Yawn | 08 · Happy sway | 09 · Chin in hand |
| :---: | :---: | :---: |
| [![Yawn](previews/pika/yawn.webp)](previews/pika/yawn.webp) | [![Happy sway](previews/pika/hum.webp)](previews/pika/hum.webp) | [![Chin in hand](previews/pika/ponder.webp)](previews/pika/ponder.webp) |

| 10 · Trace a plan | 11 · Aha moment | 12 · Typing |
| :---: | :---: | :---: |
| [![Trace a plan](previews/pika/count.webp)](previews/pika/count.webp) | [![Aha moment](previews/pika/idea.webp)](previews/pika/idea.webp) | [![Typing](previews/pika/type.webp)](previews/pika/type.webp) |

</details>

<details>
<summary>13–24　Take notes  →  Picked up</summary>

| 13 · Take notes | 14 · Tune gears | 15 · Checklist |
| :---: | :---: | :---: |
| [![Take notes](previews/pika/note.webp)](previews/pika/note.webp) | [![Tune gears](previews/pika/gear.webp)](previews/pika/gear.webp) | [![Checklist](previews/pika/review.webp)](previews/pika/review.webp) |

| 16 · File and sort | 17 · Await approval | 18 · Cheer |
| :---: | :---: | :---: |
| [![File and sort](previews/pika/sort.webp)](previews/pika/sort.webp) | [![Await approval](previews/pika/wait.webp)](previews/pika/wait.webp) | [![Cheer](previews/pika/cheer.webp)](previews/pika/cheer.webp) |

| 19 · Frustration | 20 · Applaud | 21 · Wave |
| :---: | :---: | :---: |
| [![Frustration](previews/pika/oops.webp)](previews/pika/oops.webp) | [![Applaud](previews/pika/clap.webp)](previews/pika/clap.webp) | [![Wave](previews/pika/wave.webp)](previews/pika/wave.webp) |

| 22 · Signature pose | 23 · Bow | 24 · Picked up |
| :---: | :---: | :---: |
| [![Signature pose](previews/pika/salute.webp)](previews/pika/salute.webp) | [![Bow](previews/pika/bow.webp)](previews/pika/bow.webp) | [![Picked up](previews/pika/lift.webp)](previews/pika/lift.webp) |

</details>

<details>
<summary>25–36　Dizzy bump  →  Blow bubbles</summary>

| 25 · Dizzy bump | 26 · Walk | 27 · Jog |
| :---: | :---: | :---: |
| [![Dizzy bump](previews/pika/dizzy.webp)](previews/pika/dizzy.webp) | [![Walk](previews/pika/walk.webp)](previews/pika/walk.webp) | [![Jog](previews/pika/run.webp)](previews/pika/run.webp) |

| 28 · Fall asleep | 29 · Deep sleep | 30 · Wake up |
| :---: | :---: | :---: |
| [![Fall asleep](previews/pika/doze.webp)](previews/pika/doze.webp) | [![Deep sleep](previews/pika/sleep.webp)](previews/pika/sleep.webp) | [![Wake up](previews/pika/wake.webp)](previews/pika/wake.webp) |

| 31 · Trip and recover | 32 · Running tumble | 33 · Pet a cat |
| :---: | :---: | :---: |
| [![Trip and recover](previews/pika/fall.webp)](previews/pika/fall.webp) | [![Running tumble](previews/pika/trip.webp)](previews/pika/trip.webp) | [![Pet a cat](previews/pika/kitten.webp)](previews/pika/kitten.webp) |

| 34 · Pinwheel | 35 · Wind-up car | 36 · Blow bubbles |
| :---: | :---: | :---: |
| [![Pinwheel](previews/pika/pinwheel.webp)](previews/pika/pinwheel.webp) | [![Wind-up car](previews/pika/car.webp)](previews/pika/car.webp) | [![Blow bubbles](previews/pika/bubble.webp)](previews/pika/bubble.webp) |

</details>

<details>
<summary>37–48　Catch a balloon  →  Calculator</summary>

| 37 · Catch a balloon | 38 · Cool off | 39 · Watermelon |
| :---: | :---: | :---: |
| [![Catch a balloon](previews/pika/balloon.webp)](previews/pika/balloon.webp) | [![Cool off](previews/pika/fan.webp)](previews/pika/fan.webp) | [![Watermelon](previews/pika/melon.webp)](previews/pika/melon.webp) |

| 40 · Orange juice | 41 · Hug a bear | 42 · Water a plant |
| :---: | :---: | :---: |
| [![Orange juice](previews/pika/juice.webp)](previews/pika/juice.webp) | [![Hug a bear](previews/pika/bear.webp)](previews/pika/bear.webp) | [![Water a plant](previews/pika/sprout.webp)](previews/pika/sprout.webp) |

| 43 · Build a snowman | 44 · Magnifying glass | 45 · Puzzle cube |
| :---: | :---: | :---: |
| [![Build a snowman](previews/pika/snow.webp)](previews/pika/snow.webp) | [![Magnifying glass](previews/pika/lens.webp)](previews/pika/lens.webp) | [![Puzzle cube](previews/pika/cube.webp)](previews/pika/cube.webp) |

| 46 · Plan a move | 47 · Tune a robot | 48 · Calculator |
| :---: | :---: | :---: |
| [![Plan a move](previews/pika/chess.webp)](previews/pika/chess.webp) | [![Tune a robot](previews/pika/robot.webp)](previews/pika/robot.webp) | [![Calculator](previews/pika/calc.webp)](previews/pika/calc.webp) |

</details>

<details>
<summary>49–60　Draw a flower  →  Hat trick</summary>

| 49 · Draw a flower | 50 · Take a photo | 51 · Tighten a nut |
| :---: | :---: | :---: |
| [![Draw a flower](previews/pika/paint.webp)](previews/pika/paint.webp) | [![Take a photo](previews/pika/camera.webp)](previews/pika/camera.webp) | [![Tighten a nut](previews/pika/fix.webp)](previews/pika/fix.webp) |

| 52 · File box | 53 · Stamp approval | 54 · Turn hourglass |
| :---: | :---: | :---: |
| [![File box](previews/pika/box.webp)](previews/pika/box.webp) | [![Stamp approval](previews/pika/stamp.webp)](previews/pika/stamp.webp) | [![Turn hourglass](previews/pika/sand.webp)](previews/pika/sand.webp) |

| 55 · Unwrap a gift | 56 · Offer flowers | 57 · Broken pencil |
| :---: | :---: | :---: |
| [![Unwrap a gift](previews/pika/gift.webp)](previews/pika/gift.webp) | [![Offer flowers](previews/pika/flowers.webp)](previews/pika/flowers.webp) | [![Broken pencil](previews/pika/pencil.webp)](previews/pika/pencil.webp) |

| 58 · Paper plane | 59 · Catch a heart | 60 · Hat trick |
| :---: | :---: | :---: |
| [![Paper plane](previews/pika/plane.webp)](previews/pika/plane.webp) | [![Catch a heart](previews/pika/heart.webp)](previews/pika/heart.webp) | [![Hat trick](previews/pika/bunny.webp)](previews/pika/bunny.webp) |

</details>

<a id="pika-190"></a>

<details>
<summary>61–72　Catch the ball  →  Feather sneeze</summary>

| 61 · Catch the ball | 62 · Curious tiptoes | 63 · Spring hammer |
| :---: | :---: | :---: |
| [![Catch the ball](previews/pika/rebound.webp)](previews/pika/rebound.webp) | [![Curious tiptoes](previews/pika/tiptoe.webp)](previews/pika/tiptoe.webp) | [![Spring hammer](previews/pika/hammer.webp)](previews/pika/hammer.webp) |

| 64 · Sway and smile | 65 · Tug the drawstrings | 66 · Windy umbrella |
| :---: | :---: | :---: |
| [![Sway and smile](previews/pika/pendulum.webp)](previews/pika/pendulum.webp) | [![Tug the drawstrings](previews/pika/hoodstrings.webp)](previews/pika/hoodstrings.webp) | [![Windy umbrella](previews/pika/raincoat.webp)](previews/pika/raincoat.webp) |

| 67 · Badminton jump | 68 · Wrap up warm | 69 · Too spicy |
| :---: | :---: | :---: |
| [![Badminton jump](previews/pika/shuttle.webp)](previews/pika/shuttle.webp) | [![Wrap up warm](previews/pika/scarf.webp)](previews/pika/scarf.webp) | [![Too spicy](previews/pika/bento.webp)](previews/pika/bento.webp) |

| 70 · Chick snuggle | 71 · Jump rope | 72 · Feather sneeze |
| :---: | :---: | :---: |
| [![Chick snuggle](previews/pika/chick.webp)](previews/pika/chick.webp) | [![Jump rope](previews/pika/skipping.webp)](previews/pika/skipping.webp) | [![Feather sneeze](previews/pika/sneeze.webp)](previews/pika/sneeze.webp) |

</details>


<details>
<summary>73–84　Sweep the dust  →  Balance the books</summary>

| 73 · Sweep the dust | 74 · Puzzle pieces | 75 · Spyglass |
| :---: | :---: | :---: |
| [![Sweep the dust](previews/pika/broom.webp)](previews/pika/broom.webp) | [![Puzzle pieces](previews/pika/puzzle.webp)](previews/pika/puzzle.webp) | [![Spyglass](previews/pika/periscope.webp)](previews/pika/periscope.webp) |

| 76 · Weigh the options | 77 · Upside-down map | 78 · Duck in a box |
| :---: | :---: | :---: |
| [![Weigh the options](previews/pika/scales.webp)](previews/pika/scales.webp) | [![Upside-down map](previews/pika/map.webp)](previews/pika/map.webp) | [![Duck in a box](previews/pika/jackbox.webp)](previews/pika/jackbox.webp) |

| 79 · Pancake flip | 80 · Whisk eggs | 81 · Polish a star |
| :---: | :---: | :---: |
| [![Pancake flip](previews/pika/chef.webp)](previews/pika/chef.webp) | [![Whisk eggs](previews/pika/stir.webp)](previews/pika/stir.webp) | [![Polish a star](previews/pika/polish.webp)](previews/pika/polish.webp) |

| 82 · Tie a bow | 83 · Love letter | 84 · Balance the books |
| :---: | :---: | :---: |
| [![Tie a bow](previews/pika/parcel.webp)](previews/pika/parcel.webp) | [![Love letter](previews/pika/mailbox.webp)](previews/pika/mailbox.webp) | [![Balance the books](previews/pika/piled.webp)](previews/pika/piled.webp) |

</details>


<details>
<summary>85–93　Knock and listen  →  Fox snuggle</summary>

| 85 · Knock and listen | 86 · Ring a bell | 87 · Trophy jump |
| :---: | :---: | :---: |
| [![Knock and listen](previews/pika/knock.webp)](previews/pika/knock.webp) | [![Ring a bell](previews/pika/ringbell.webp)](previews/pika/ringbell.webp) | [![Trophy jump](previews/pika/trophy.webp)](previews/pika/trophy.webp) |

| 88 · Pom-pom cheer | 89 · Burnt toast | 90 · Tape recoil |
| :---: | :---: | :---: |
| [![Pom-pom cheer](previews/pika/pompom.webp)](previews/pika/pompom.webp) | [![Burnt toast](previews/pika/toast.webp)](previews/pika/toast.webp) | [![Tape recoil](previews/pika/tape.webp)](previews/pika/tape.webp) |

| 91 · Peekaboo | 92 · High five | 93 · Fox snuggle |
| :---: | :---: | :---: |
| [![Peekaboo](previews/pika/peekaboo.webp)](previews/pika/peekaboo.webp) | [![High five](previews/pika/highfive.webp)](previews/pika/highfive.webp) | [![Fox snuggle](previews/pika/puppet.webp)](previews/pika/puppet.webp) |

</details>

<a id="pika-new"></a>

<details>
<summary>94–105　Hands in pockets  →  Claw machine</summary>

| 94 · Hands in pockets | 95 · Catch the popcorn | 96 · Crank pencil sharpener |
| :---: | :---: | :---: |
| [![Hands in pockets](previews/pika/pockets.webp)](previews/pika/pockets.webp) | [![Catch the popcorn](previews/pika/popcorn.webp)](previews/pika/popcorn.webp) | [![Crank pencil sharpener](previews/pika/sharpener.webp)](previews/pika/sharpener.webp) |

| 97 · Warm her hands | 98 · Straighten her hoodie | 99 · Check her hair clip |
| :---: | :---: | :---: |
| [![Warm her hands](previews/pika/warmhands.webp)](previews/pika/warmhands.webp) | [![Straighten her hoodie](previews/pika/hem.webp)](previews/pika/hem.webp) | [![Check her hair clip](previews/pika/clipcheck.webp)](previews/pika/clipcheck.webp) |

| 100 · Marble maze | 101 · Fold a paper cube | 102 · Find the pattern |
| :---: | :---: | :---: |
| [![Marble maze](previews/pika/maze.webp)](previews/pika/maze.webp) | [![Fold a paper cube](previews/pika/paperbox.webp)](previews/pika/paperbox.webp) | [![Find the pattern](previews/pika/sequence.webp)](previews/pika/sequence.webp) |

| 103 · Catch a roller skate | 104 · Jack-in-the-box | 105 · Claw machine |
| :---: | :---: | :---: |
| [![Catch a roller skate](previews/pika/roller.webp)](previews/pika/roller.webp) | [![Jack-in-the-box](previews/pika/surprise.webp)](previews/pika/surprise.webp) | [![Claw machine](previews/pika/claw.webp)](previews/pika/claw.webp) |

</details>


<details>
<summary>106–117　Melting ice cream  →  Party popper</summary>

| 106 · Melting ice cream | 107 · Roller printing | 108 · Staple the pages |
| :---: | :---: | :---: |
| [![Melting ice cream](previews/pika/icecream.webp)](previews/pika/icecream.webp) | [![Roller printing](previews/pika/rollerprint.webp)](previews/pika/rollerprint.webp) | [![Staple the pages](previews/pika/stapler.webp)](previews/pika/stapler.webp) |

| 109 · Share a snapshot | 110 · Star sticker | 111 · Share an earbud |
| :---: | :---: | :---: |
| [![Share a snapshot](previews/pika/instant.webp)](previews/pika/instant.webp) | [![Star sticker](previews/pika/sticker.webp)](previews/pika/sticker.webp) | [![Share an earbud](previews/pika/earbud.webp)](previews/pika/earbud.webp) |

| 112 · Scan a parcel | 113 · Sign here | 114 · Raise a hand |
| :---: | :---: | :---: |
| [![Scan a parcel](previews/pika/scanner.webp)](previews/pika/scanner.webp) | [![Sign here](previews/pika/clipboard.webp)](previews/pika/clipboard.webp) | [![Raise a hand](previews/pika/question.webp)](previews/pika/question.webp) |

| 115 · Hello? | 116 · Cross the finish line | 117 · Party popper |
| :---: | :---: | :---: |
| [![Hello?](previews/pika/receiver.webp)](previews/pika/receiver.webp) | [![Cross the finish line](previews/pika/finish.webp)](previews/pika/finish.webp) | [![Party popper](previews/pika/popper.webp)](previews/pika/popper.webp) |

</details>


<details>
<summary>118–120　Tangled in tape  →  Falling dominoes</summary>

| 118 · Tangled in tape | 119 · Ink on her nose | 120 · Falling dominoes |
| :---: | :---: | :---: |
| [![Tangled in tape](previews/pika/tapehands.webp)](previews/pika/tapehands.webp) | [![Ink on her nose](previews/pika/inkspot.webp)](previews/pika/inkspot.webp) | [![Falling dominoes](previews/pika/domino.webp)](previews/pika/domino.webp) |

</details>

<a id="license"></a>

## Credits and licensing

Built on [PC2005-cloud/dsh-pet](https://github.com/PC2005-cloud/dsh-pet), with Codex session tracking, multi-task bubbles, character switching and a standalone launcher. Code is licensed under [MIT](LICENSE). This community project is independent of OpenAI and DeepSeek.

- **GPT White Dragon** draws on artwork by [ZipZipPipe](https://space.bilibili.com/4168597). Character art, marks and animations are excluded from MIT.
- **DeepSeek Whale** is based on Mingyue by [上善无形](https://space.bilibili.com/4456176), with the maid design by [ZipZipPipe](https://space.bilibili.com/4168597). The original animations, downsampled previews and modified icon follow [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/). Credit the creators, indicate changes, use only for noncommercial purposes and share adaptations alike. [Character statement](https://www.bilibili.com/opus/1247156596114456581)
- **Pika** is an independent character. Its art and animations are excluded from MIT.

Builds containing Whale assets are for noncommercial use only. See [asset notices](NOTICE.txt) and [third-party licenses](THIRD_PARTY.txt).
