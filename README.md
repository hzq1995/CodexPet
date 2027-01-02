# CodexPet

<p align="center">
  <a href="build.py"><img alt="版本 v2.1.0" src="https://img.shields.io/badge/%E7%89%88%E6%9C%AC-v2.1.0-1686ca?style=flat"></a>
  <a href="https://github.com/hzq1995/CodexPet/releases"><img alt="资源下载" src="https://img.shields.io/github/downloads/hzq1995/CodexPet/total?label=%E8%B5%84%E6%BA%90%E4%B8%8B%E8%BD%BD&amp;color=7656c9&amp;style=flat"></a>
  <a href="https://github.com/hzq1995/CodexPet/stargazers"><img alt="Stars" src="https://img.shields.io/github/stars/hzq1995/CodexPet?label=Stars&amp;color=da8d12&amp;logo=github&amp;logoColor=white"></a>
  <a href="https://github.com/hzq1995/CodexPet/issues"><img alt="问题" src="https://img.shields.io/github/issues/hzq1995/CodexPet?label=%E9%97%AE%E9%A2%98&amp;color=339765"></a>
  <a href="LICENSE"><img alt="代码许可 MIT" src="https://img.shields.io/badge/%E4%BB%A3%E7%A0%81%E8%AE%B8%E5%8F%AF-MIT-e57532?style=flat"></a>
  <a href="https://github.com/hzq1995/CodexPet/actions/workflows/windows.yml"><img alt="Windows CI" src="https://github.com/hzq1995/CodexPet/actions/workflows/windows.yml/badge.svg"></a>
  <br>
  <a href="https://github.com/hzq1995/CodexPet"><img alt="仓库大小" src="https://img.shields.io/github/repo-size/hzq1995/CodexPet?label=%E4%BB%93%E5%BA%93%E5%A4%A7%E5%B0%8F&amp;color=147ec2&amp;style=flat"></a>
  <img alt="平台 Windows x64" src="https://img.shields.io/badge/%E5%B9%B3%E5%8F%B0-Windows%20x64-6e44c8?style=flat">
  <a href="docs/usage.md"><img alt="会话 Local + SSH" src="https://img.shields.io/badge/%E4%BC%9A%E8%AF%9D-Local%20%2B%20SSH-018e9f?style=flat"></a>
  <a href="#dragon"><img alt="角色 3" src="https://img.shields.io/badge/%E8%A7%92%E8%89%B2-3-d44e90?style=flat"></a>
  <a href="#dragon"><img alt="动画 364" src="https://img.shields.io/badge/%E5%8A%A8%E7%94%BB-364-c73c73?style=flat"></a>
</p>

**简体中文** · [English](README.en.md)

**在 Windows 桌面上看 Codex 进度。** 本地与 SSH 任务共用一个气泡，需要确认时点标题，直接回到对应的对话。

[AI 一句话安装](#install) · [添加外部角色](docs/PET_PACK.md) · [364 段动作](#gallery) · [从源码构建](#build)

| [GPT 白龙娘](#dragon) · 129 | [DeepSeek 大肥鱼](#whale) · 115 | [Pika](#pika) · 120 |
| :---: | :---: | :---: |
| [![展翼庆祝](previews/dragon/cheer.webp)](previews/dragon/cheer.webp) | [![点击回应-元气挥手](previews/whale/点击回应-元气挥手.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/点击回应-元气挥手.webm) | [![招牌手势](previews/pika/salute.webp)](previews/pika/salute.webp) |

**2.1.0 更新** · [白龙娘新增六种长循环与三个一分钟故事](#dragon-long)。她可以拢袖坐着、读书，或在同一台电脑前写上几分钟。等待确认、完成、出错和直接互动仍然优先响应。

<a id="install"></a>

## AI 一句话安装

在 Windows x64 上，把下面这段话复制给编程助手。

```text
请从 https://github.com/hzq1995/CodexPet 安装桌宠，阅读 AGENTS.md，检查依赖后运行 install.ps1，创建桌面快捷方式、启动并验证，保留我的 Codex 配置和已有角色。
```

安装脚本需要 Python 3.10+ 和 .NET Framework 4.x 编译器，自动下载运行环境和角色包。桌宠无需管理员权限或 API 密钥。Releases 只提供角色素材。

## 看看桌宠怎么工作

<p align="center"><img src="docs/desktop.webp" width="360" alt="双任务并行、等待确认、任务结束与切换外部角色的实际窗口录制"></p>

这段 26 秒的 Windows 桌宠窗口实录使用隔离的测试会话。先看两个任务的进度和确认提醒，再看三个内置角色与一个单动作外部角色之间的切换。

| 角色 | 动作 | 特色 |
|---|---:|---|
| GPT 白龙娘 | 129 | 拢袖陪你、陪你写代码、一句晚安 |
| DeepSeek 大肥鱼 | 115 | 女仆舞、节日美食、鲸尾拍地 |
| Pika | 120 | 推回力车、放纸飞机、调试机器人 |

## 开始使用

1. 双击桌面快捷方式启动。点 **⋯ → 设置 → 打开角色目录** 可以[加入自己的角色](docs/PET_PACK.md)，放好文件后点 **刷新角色包** 即可切换。只要一段待机视频就能开始。
2. 打开 Codex Desktop 并开始对话。气泡每 4 秒轮换标题，悬停暂停，点击箭头可查看多个任务。橙色时钟表示需要确认，绿色勾表示本轮回复结束。
3. 点 **⋯ → 设置 → 桌宠角色** 切换角色。按住角色拖动，单击互动，开启「闲逛」后角色会自行走动。点 **⋯** 可暂停或恢复联动。隐藏后，左键单击托盘图标、右键勾选 **显示宠物** 或再次运行 EXE，都能恢复当前角色。

**隐私提示**　共享屏幕前可在设置中隐藏标题。程序在本机读取会话记录、桌面日志和 SSH 会话关联信息，不会连接远端主机或上传聊天正文。SSH 状态由日志推断，可能延迟或遗漏。程序不会代你审批。[使用与卸载指南](docs/usage.md)

## 手动安装和卸载

```powershell
git clone https://github.com/hzq1995/CodexPet.git
cd CodexPet
./install.ps1
```

未签名的启动程序安装到 `%LOCALAPPDATA%\CodexPet`。更新前先退出桌宠，拉取新代码后重新运行安装脚本。可用 `-NoLaunch -NoShortcut` 跳过启动和创建快捷方式。卸载前先关闭开机自启并退出桌宠，再运行 `./uninstall.ps1`。脚本保留设置、角色包和运行缓存。

<a id="build"></a>

## 从源码构建

需要 Python 3.10+ 和 .NET Framework 4.x 的 C# 编译器。运行测试另需 Node.js 24+。

```powershell
node --test monitor.test.cjs packs.test.cjs pastimes.test.cjs
python -X utf8 build.py
```

构建脚本校验 dsh-pet 0.4.15 和 Electron 45.2.3 的下载摘要，生成未签名的单文件程序。构建会自动下载并校验两套基础包及 1.9.0、2.0.0、2.1.0 的增量包。离线构建可将 dragon.zip、pika.zip、dragon-1.9.0.zip、pika-1.9.0.zip、dragon-2.0.0.zip、pika-2.0.0.zip 和 dragon-2.1.0.zip 放入 `build/`，大肥鱼随上游包加载。

构建会逐段校验原片。如需在测试中复核，可将环境变量 `PET_HELPER` 指向构建脚本打印的暂存目录下的 `resources/app/runtime/electron-helper` 再运行测试。

<a id="gallery"></a>

## 全部动作

展开分组查看循环动图，预览为每秒 5 帧，原片保留透明通道。请先阅读[素材许可](#license)。

<a id="dragon"></a>

## GPT 白龙娘 · 129

[基础包 01–60](https://github.com/hzq1995/CodexPet/releases/download/assets-1.7.1/dragon.zip) · [新增动作 61–90](https://github.com/hzq1995/CodexPet/releases/download/assets-1.9.0/dragon-1.9.0.zip) · [新动作 91–120 和 17 段边缘修复](https://github.com/hzq1995/CodexPet/releases/download/assets-2.0.0/dragon-2.0.0.zip)

<a id="dragon-long"></a>

### 长循环与一分钟故事

[下载 46 段透明素材](https://github.com/hzq1995/CodexPet/releases/download/assets-2.1.0/dragon-2.1.0.zip)

六种姿势共用部分进出动作。预览展示每个姿势的两种循环和三篇完整故事。桌宠中，故事结束后还会在最后一个姿势停留。

<details>
<summary>6 种长循环</summary>

| 121 · 拢袖陪你 | 122 · 借尾巴靠一下 | 123 · 上次读到这儿 |
| :---: | :---: | :---: |
| [![拢袖陪你](previews/dragon/long/sit.webp)](previews/dragon/long/sit.webp) | [![借尾巴靠一下](previews/dragon/long/cuddle.webp)](previews/dragon/long/cuddle.webp) | [![上次读到这儿](previews/dragon/long/read.webp)](previews/dragon/long/read.webp) |

| 124 · 下一个词 | 125 · 陪你写代码 | 126 · 等你这一句 |
| :---: | :---: | :---: |
| [![下一个词](previews/dragon/long/write.webp)](previews/dragon/long/write.webp) | [![陪你写代码](previews/dragon/long/code.webp)](previews/dragon/long/code.webp) | [![等你这一句](previews/dragon/long/letter.webp)](previews/dragon/long/letter.webp) |

</details>

<details>
<summary>3 篇故事 · 每篇约一分钟</summary>

| 127 · 一句晚安 | 128 · 找到 Bug 了 | 129 · 下一页，还是海 |
| :---: | :---: | :---: |
| [![一句晚安](previews/dragon/long/moon.webp)](previews/dragon/long/moon.webp) | [![找到 Bug 了](previews/dragon/long/ladybug.webp)](previews/dragon/long/ladybug.webp) | [![下一页，还是海](previews/dragon/long/ocean.webp)](previews/dragon/long/ocean.webp) |

</details>

### 原有 120 个动作

<details>
<summary>01–12　轻扇龙翼  →  小跑</summary>

| 01 · 轻扇龙翼 | 02 · 托腮思考 | 03 · 敲键盘 |
| :---: | :---: | :---: |
| [![轻扇龙翼](previews/dragon/breathe.webp)](previews/dragon/breathe.webp) | [![托腮思考](previews/dragon/ponder.webp)](previews/dragon/ponder.webp) | [![敲键盘](previews/dragon/type.webp)](previews/dragon/type.webp) |

| 04 · 核对卷轴 | 05 · 等你确认 | 06 · 展翼庆祝 |
| :---: | :---: | :---: |
| [![核对卷轴](previews/dragon/review.webp)](previews/dragon/review.webp) | [![等你确认](previews/dragon/wait.webp)](previews/dragon/wait.webp) | [![展翼庆祝](previews/dragon/cheer.webp)](previews/dragon/cheer.webp) |

| 07 · 出错懊恼 | 08 · 挥手问好 | 09 · 悬空振翅 |
| :---: | :---: | :---: |
| [![出错懊恼](previews/dragon/oops.webp)](previews/dragon/oops.webp) | [![挥手问好](previews/dragon/wave.webp)](previews/dragon/wave.webp) | [![悬空振翅](previews/dragon/lift.webp)](previews/dragon/lift.webp) |

| 10 · 跌倒再爬起 | 11 · 慢步 | 12 · 小跑 |
| :---: | :---: | :---: |
| [![跌倒再爬起](previews/dragon/fall.webp)](previews/dragon/fall.webp) | [![慢步](previews/dragon/walk.webp)](previews/dragon/walk.webp) | [![小跑](previews/dragon/run.webp)](previews/dragon/run.webp) |

</details>

<details>
<summary>13–24　蜷尾入睡  →  抱小飞龙</summary>

| 13 · 蜷尾入睡 | 14 · 安睡 | 15 · 睡醒起身 |
| :---: | :---: | :---: |
| [![蜷尾入睡](previews/dragon/doze.webp)](previews/dragon/doze.webp) | [![安睡](previews/dragon/sleep.webp)](previews/dragon/sleep.webp) | [![睡醒起身](previews/dragon/wake.webp)](previews/dragon/wake.webp) |

| 16 · 好奇张望 | 17 · 展翅伸懒腰 | 18 · 整理发饰 |
| :---: | :---: | :---: |
| [![好奇张望](previews/dragon/look.webp)](previews/dragon/look.webp) | [![展翅伸懒腰](previews/dragon/stretch.webp)](previews/dragon/stretch.webp) | [![整理发饰](previews/dragon/hair.webp)](previews/dragon/hair.webp) |

| 19 · 摸摸尾巴 | 20 · 掩袖哈欠 | 21 · 摇折扇 |
| :---: | :---: | :---: |
| [![摸摸尾巴](previews/dragon/tail.webp)](previews/dragon/tail.webp) | [![掩袖哈欠](previews/dragon/yawn.webp)](previews/dragon/yawn.webp) | [![摇折扇](previews/dragon/fan.webp)](previews/dragon/fan.webp) |

| 22 · 喝花茶 | 23 · 抚摸小猫 | 24 · 抱小飞龙 |
| :---: | :---: | :---: |
| [![喝花茶](previews/dragon/tea.webp)](previews/dragon/tea.webp) | [![抚摸小猫](previews/dragon/kitten.webp)](previews/dragon/kitten.webp) | [![抱小飞龙](previews/dragon/dragon.webp)](previews/dragon/dragon.webp) |

</details>

<details>
<summary>25–36　咬一口梨  →  掰着手指数</summary>

| 25 · 咬一口梨 | 26 · 点亮小灯笼 | 27 · 抛接绒球 |
| :---: | :---: | :---: |
| [![咬一口梨](previews/dragon/pear.webp)](previews/dragon/pear.webp) | [![点亮小灯笼](previews/dragon/lantern.webp)](previews/dragon/lantern.webp) | [![抛接绒球](previews/dragon/ball.webp)](previews/dragon/ball.webp) |

| 28 · 吹纸风车 | 29 · 堆小雪人 | 30 · 折纸鹤 |
| :---: | :---: | :---: |
| [![吹纸风车](previews/dragon/windmill.webp)](previews/dragon/windmill.webp) | [![堆小雪人](previews/dragon/snowman.webp)](previews/dragon/snowman.webp) | [![折纸鹤](previews/dragon/paper.webp)](previews/dragon/paper.webp) |

| 31 · 追着羽毛 | 32 · 吃曲奇 | 33 · 照小镜子 |
| :---: | :---: | :---: |
| [![追着羽毛](previews/dragon/feather.webp)](previews/dragon/feather.webp) | [![吃曲奇](previews/dragon/cookie.webp)](previews/dragon/cookie.webp) | [![照小镜子](previews/dragon/mirror.webp)](previews/dragon/mirror.webp) |

| 34 · 摇铃铛 | 35 · 抱星星枕 | 36 · 掰着手指数 |
| :---: | :---: | :---: |
| [![摇铃铛](previews/dragon/bells.webp)](previews/dragon/bells.webp) | [![抱星星枕](previews/dragon/pillow.webp)](previews/dragon/pillow.webp) | [![掰着手指数](previews/dragon/count.webp)](previews/dragon/count.webp) |

</details>

<details>
<summary>37–48　放大镜观察  →  盖章验收</summary>

| 37 · 放大镜观察 | 38 · 转魔方 | 39 · 思索落子 |
| :---: | :---: | :---: |
| [![放大镜观察](previews/dragon/lens.webp)](previews/dragon/lens.webp) | [![转魔方](previews/dragon/cube.webp)](previews/dragon/cube.webp) | [![思索落子](previews/dragon/chess.webp)](previews/dragon/chess.webp) |

| 40 · 灵光一闪 | 41 · 羽毛笔记录 | 42 · 组装齿轮 |
| :---: | :---: | :---: |
| [![灵光一闪](previews/dragon/idea.webp)](previews/dragon/idea.webp) | [![羽毛笔记录](previews/dragon/note.webp)](previews/dragon/note.webp) | [![组装齿轮](previews/dragon/gear.webp)](previews/dragon/gear.webp) |

| 43 · 按计算器 | 44 · 画小花 | 45 · 拍照记录 |
| :---: | :---: | :---: |
| [![按计算器](previews/dragon/calc.webp)](previews/dragon/calc.webp) | [![画小花](previews/dragon/paint.webp)](previews/dragon/paint.webp) | [![拍照记录](previews/dragon/camera.webp)](previews/dragon/camera.webp) |

| 46 · 调配药剂 | 47 · 整理文件 | 48 · 盖章验收 |
| :---: | :---: | :---: |
| [![调配药剂](previews/dragon/potion.webp)](previews/dragon/potion.webp) | [![整理文件](previews/dragon/sort.webp)](previews/dragon/sort.webp) | [![盖章验收](previews/dragon/stamp.webp)](previews/dragon/stamp.webp) |

</details>

<details>
<summary>49–60　收进宝箱  →  碰撞晕眩</summary>

| 49 · 收进宝箱 | 50 · 翻转沙漏 | 51 · 看怀表 |
| :---: | :---: | :---: |
| [![收进宝箱](previews/dragon/box.webp)](previews/dragon/box.webp) | [![翻转沙漏](previews/dragon/sand.webp)](previews/dragon/sand.webp) | [![看怀表](previews/dragon/watch.webp)](previews/dragon/watch.webp) |

| 52 · 拍手鼓励 | 53 · 送花庆祝 | 54 · 打开礼盒 |
| :---: | :---: | :---: |
| [![拍手鼓励](previews/dragon/clap.webp)](previews/dragon/clap.webp) | [![送花庆祝](previews/dragon/flowers.webp)](previews/dragon/flowers.webp) | [![打开礼盒](previews/dragon/gift.webp)](previews/dragon/gift.webp) |

| 55 · 铅笔断了 | 56 · 线团打结 | 57 · 提裙行礼 |
| :---: | :---: | :---: |
| [![铅笔断了](previews/dragon/pencil.webp)](previews/dragon/pencil.webp) | [![线团打结](previews/dragon/knot.webp)](previews/dragon/knot.webp) | [![提裙行礼](previews/dragon/bow.webp)](previews/dragon/bow.webp) |

| 58 · 双手比心 | 59 · 眨眼敬礼 | 60 · 碰撞晕眩 |
| :---: | :---: | :---: |
| [![双手比心](previews/dragon/heart.webp)](previews/dragon/heart.webp) | [![眨眼敬礼](previews/dragon/wink.webp)](previews/dragon/wink.webp) | [![碰撞晕眩](previews/dragon/dizzy.webp)](previews/dragon/dizzy.webp) |

</details>

<a id="dragon-190"></a>

<details>
<summary>61–72　奋力敲太鼓  →  斗篷蒙住眼</summary>

| 61 · 奋力敲太鼓 | 62 · 拢袖探头 | 63 · 揉面团 |
| :---: | :---: | :---: |
| [![奋力敲太鼓](previews/dragon/drum.webp)](previews/dragon/drum.webp) | [![拢袖探头](previews/dragon/tuck.webp)](previews/dragon/tuck.webp) | [![揉面团](previews/dragon/dough.webp)](previews/dragon/dough.webp) |

| 64 · 踮脚拍翼 | 65 · 藏袖偷笑 | 66 · 龙蛋破壳 |
| :---: | :---: | :---: |
| [![踮脚拍翼](previews/dragon/skipbeat.webp)](previews/dragon/skipbeat.webp) | [![藏袖偷笑](previews/dragon/shysmile.webp)](previews/dragon/shysmile.webp) | [![龙蛋破壳](previews/dragon/hatch.webp)](previews/dragon/hatch.webp) |

| 67 · 柠檬酸到打颤 | 68 · 悠悠球弹跳 | 69 · 松鼠抢橡果 |
| :---: | :---: | :---: |
| [![柠檬酸到打颤](previews/dragon/lemon.webp)](previews/dragon/lemon.webp) | [![悠悠球弹跳](previews/dragon/yo.webp)](previews/dragon/yo.webp) | [![松鼠抢橡果](previews/dragon/acorn.webp)](previews/dragon/acorn.webp) |

| 70 · 纸船乘风 | 71 · 滑板找平衡 | 72 · 斗篷蒙住眼 |
| :---: | :---: | :---: |
| [![纸船乘风](previews/dragon/sail.webp)](previews/dragon/sail.webp) | [![滑板找平衡](previews/dragon/skate.webp)](previews/dragon/skate.webp) | [![斗篷蒙住眼](previews/dragon/scarflet.webp)](previews/dragon/scarflet.webp) |

</details>


<details>
<summary>73–84　罗盘找方向  →  咬金牌庆祝</summary>

| 73 · 罗盘找方向 | 74 · 拼出正方形 | 75 · 水晶球占卜 |
| :---: | :---: | :---: |
| [![罗盘找方向](previews/dragon/compass.webp)](previews/dragon/compass.webp) | [![拼出正方形](previews/dragon/tangram.webp)](previews/dragon/tangram.webp) | [![水晶球占卜](previews/dragon/crystal.webp)](previews/dragon/crystal.webp) |

| 76 · 搭积木塔 | 77 · 锻造金冠 | 78 · 挥笔画月牙 |
| :---: | :---: | :---: |
| [![搭积木塔](previews/dragon/blocks.webp)](previews/dragon/blocks.webp) | [![锻造金冠](previews/dragon/forge.webp)](previews/dragon/forge.webp) | [![挥笔画月牙](previews/dragon/sweepink.webp)](previews/dragon/sweepink.webp) |

| 79 · 拉线织围巾 | 80 · 火漆封信 | 81 · 扎好卷轴 |
| :---: | :---: | :---: |
| [![拉线织围巾](previews/dragon/loom.webp)](previews/dragon/loom.webp) | [![火漆封信](previews/dragon/seal.webp)](previews/dragon/seal.webp) | [![扎好卷轴](previews/dragon/bundle.webp)](previews/dragon/bundle.webp) |

| 82 · 敲响小铜锣 | 83 · 挥小旗招手 | 84 · 咬金牌庆祝 |
| :---: | :---: | :---: |
| [![敲响小铜锣](previews/dragon/knocker.webp)](previews/dragon/knocker.webp) | [![挥小旗招手](previews/dragon/flag.webp)](previews/dragon/flag.webp) | [![咬金牌庆祝](previews/dragon/medal.webp)](previews/dragon/medal.webp) |

</details>


<details>
<summary>85–90　接住彩花  →  白兔贴贴</summary>

| 85 · 接住彩花 | 86 · 喷火呛到 | 87 · 小伞遇强风 |
| :---: | :---: | :---: |
| [![接住彩花](previews/dragon/bouquet.webp)](previews/dragon/bouquet.webp) | [![喷火呛到](previews/dragon/smoke.webp)](previews/dragon/smoke.webp) | [![小伞遇强风](previews/dragon/umbrella.webp)](previews/dragon/umbrella.webp) |

| 88 · 伸手点鼻尖 | 89 · 龙翼躲猫猫 | 90 · 白兔贴贴 |
| :---: | :---: | :---: |
| [![伸手点鼻尖](previews/dragon/boop.webp)](previews/dragon/boop.webp) | [![龙翼躲猫猫](previews/dragon/peekwing.webp)](previews/dragon/peekwing.webp) | [![白兔贴贴](previews/dragon/bunny.webp)](previews/dragon/bunny.webp) |

</details>

<a id="dragon-new"></a>

<details>
<summary>91–102　耳尖听风  →  翅膀挡雨</summary>

| 91 · 耳尖听风 | 92 · 尾尖救布丁 | 93 · 龙息烧玻璃 |
| :---: | :---: | :---: |
| [![耳尖听风](previews/dragon/earwind.webp)](previews/dragon/earwind.webp) | [![尾尖救布丁](previews/dragon/custard.webp)](previews/dragon/custard.webp) | [![龙息烧玻璃](previews/dragon/glassbead.webp)](previews/dragon/glassbead.webp) |

| 94 · 尾巴绕脚 | 95 · 羽翼收拢 | 96 · 指尖理袖 |
| :---: | :---: | :---: |
| [![尾巴绕脚](previews/dragon/tailcurl.webp)](previews/dragon/tailcurl.webp) | [![羽翼收拢](previews/dragon/foldwing.webp)](previews/dragon/foldwing.webp) | [![指尖理袖](previews/dragon/sleevetidy.webp)](previews/dragon/sleevetidy.webp) |

| 97 · 垂眸小憩 | 98 · 扶正龙角上的发丝 | 99 · 星点连线 |
| :---: | :---: | :---: |
| [![垂眸小憩](previews/dragon/slowblink.webp)](previews/dragon/slowblink.webp) | [![扶正龙角上的发丝](previews/dragon/hornlock.webp)](previews/dragon/hornlock.webp) | [![星点连线](previews/dragon/starmap.webp)](previews/dragon/starmap.webp) |

| 100 · 古钥匙试锁 | 101 · 分辨回声 | 102 · 翅膀挡雨 |
| :---: | :---: | :---: |
| [![古钥匙试锁](previews/dragon/lockpick.webp)](previews/dragon/lockpick.webp) | [![分辨回声](previews/dragon/seashell.webp)](previews/dragon/seashell.webp) | [![翅膀挡雨](previews/dragon/rainwing.webp)](previews/dragon/rainwing.webp) |

</details>


<details>
<summary>103–114　龙角挂袜子  →  星图归位</summary>

| 103 · 龙角挂袜子 | 104 · 尾巴卷毛毯 | 105 · 吹出冰花 |
| :---: | :---: | :---: |
| [![龙角挂袜子](previews/dragon/sock.webp)](previews/dragon/sock.webp) | [![尾巴卷毛毯](previews/dragon/rollrug.webp)](previews/dragon/rollrug.webp) | [![吹出冰花](previews/dragon/frost.webp)](previews/dragon/frost.webp) |

| 106 · 小鸟停龙角 | 107 · 羽翼给炉火送风 | 108 · 研磨星砂 |
| :---: | :---: | :---: |
| [![小鸟停龙角](previews/dragon/bird.webp)](previews/dragon/bird.webp) | [![羽翼给炉火送风](previews/dragon/bellows.webp)](previews/dragon/bellows.webp) | [![研磨星砂](previews/dragon/mortar.webp)](previews/dragon/mortar.webp) |

| 109 · 尾尖拉陶坯 | 110 · 尾尖碰指 | 111 · 掌心放萤火 |
| :---: | :---: | :---: |
| [![尾尖拉陶坯](previews/dragon/pottery.webp)](previews/dragon/pottery.webp) | [![尾尖碰指](previews/dragon/tailtouch.webp)](previews/dragon/tailtouch.webp) | [![掌心放萤火](previews/dragon/fireflies.webp)](previews/dragon/fireflies.webp) |

| 112 · 龙鳞小盾 | 113 · 天平称宝石 | 114 · 星图归位 |
| :---: | :---: | :---: |
| [![龙鳞小盾](previews/dragon/shield.webp)](previews/dragon/shield.webp) | [![天平称宝石](previews/dragon/balance.webp)](previews/dragon/balance.webp) | [![星图归位](previews/dragon/orrery.webp)](previews/dragon/orrery.webp) |

</details>


<details>
<summary>115–120　尾尖敲地  →  书页夹住尾巴</summary>

| 115 · 尾尖敲地 | 116 · 递出两枚宝石 | 117 · 点亮小王冠 |
| :---: | :---: | :---: |
| [![尾尖敲地](previews/dragon/tailtap.webp)](previews/dragon/tailtap.webp) | [![递出两枚宝石](previews/dragon/choices.webp)](previews/dragon/choices.webp) | [![点亮小王冠](previews/dragon/crown.webp)](previews/dragon/crown.webp) |

| 118 · 龙尾放花 | 119 · 魔杖长蘑菇 | 120 · 书页夹住尾巴 |
| :---: | :---: | :---: |
| [![龙尾放花](previews/dragon/petals.webp)](previews/dragon/petals.webp) | [![魔杖长蘑菇](previews/dragon/mushroom.webp)](previews/dragon/mushroom.webp) | [![书页夹住尾巴](previews/dragon/bookmark.webp)](previews/dragon/bookmark.webp) |

</details>

<a id="whale"></a>

## DeepSeek 大肥鱼 · 115

[下载原片](https://github.com/PC2005-cloud/dsh-pet/tree/v0.4.15/dsh-pet/assets/webm)

<details>
<summary>01–12　三球抛接  →  侧身急躁跑</summary>

| 01 · 三球抛接 | 02 · 下五子棋 | 03 · 东张西望 |
| :---: | :---: | :---: |
| [![三球抛接](previews/whale/三球抛接.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/三球抛接.webm) | [![下五子棋](previews/whale/下五子棋.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/下五子棋.webm) | [![东张西望](previews/whale/东张西望.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/东张西望.webm) |

| 04 · 中秋赏月吃月饼 | 05 · 优雅女仆舞 | 06 · 余额-分文不剩 |
| :---: | :---: | :---: |
| [![中秋赏月吃月饼](previews/whale/中秋赏月吃月饼.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/中秋赏月吃月饼.webm) | [![优雅女仆舞](previews/whale/优雅女仆舞.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/优雅女仆舞.webm) | [![余额-分文不剩](previews/whale/余额-分文不剩.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/余额-分文不剩.webm) |

| 07 · 余额-数金皱眉 | 08 · 余额-袋空如洗 | 09 · 余额-金袋叮当 |
| :---: | :---: | :---: |
| [![余额-数金皱眉](previews/whale/余额-数金皱眉.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/余额-数金皱眉.webm) | [![余额-袋空如洗](previews/whale/余额-袋空如洗.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/余额-袋空如洗.webm) | [![余额-金袋叮当](previews/whale/余额-金袋叮当.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/余额-金袋叮当.webm) |

| 10 · 余额-钱袋如常 | 11 · 余额-钱袋满溢 | 12 · 侧身急躁跑 |
| :---: | :---: | :---: |
| [![余额-钱袋如常](previews/whale/余额-钱袋如常.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/余额-钱袋如常.webm) | [![余额-钱袋满溢](previews/whale/余额-钱袋满溢.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/余额-钱袋满溢.webm) | [![侧身急躁跑](previews/whale/侧身急躁跑.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/侧身急躁跑.webm) |

</details>

<details>
<summary>13–24　偷吃零食被抓住  →  原地蹲下玩玩具汽车</summary>

| 13 · 偷吃零食被抓住 | 14 · 写代码 | 15 · 写福字 |
| :---: | :---: | :---: |
| [![偷吃零食被抓住](previews/whale/偷吃零食被抓住.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/偷吃零食被抓住.webm) | [![写代码](previews/whale/写代码.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/写代码.webm) | [![写福字](previews/whale/写福字.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/写福字.webm) |

| 16 · 凭空生花 | 17 · 动物环绕 | 18 · 原地专心玩魔方 |
| :---: | :---: | :---: |
| [![凭空生花](previews/whale/凭空生花.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/凭空生花.webm) | [![动物环绕](previews/whale/动物环绕.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/动物环绕.webm) | [![原地专心玩魔方](previews/whale/原地专心玩魔方.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/原地专心玩魔方.webm) |

| 19 · 原地小憩沉眠 | 20 · 原地左转奔跑 | 21 · 原地敲击桌面互动 |
| :---: | :---: | :---: |
| [![原地小憩沉眠](previews/whale/原地小憩沉眠.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/原地小憩沉眠.webm) | [![原地左转奔跑](previews/whale/原地左转奔跑.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/原地左转奔跑.webm) | [![原地敲击桌面互动](previews/whale/原地敲击桌面互动.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/原地敲击桌面互动.webm) |

| 22 · 原地漂浮踏步 | 23 · 原地跳跃抓碎头顶物品 | 24 · 原地蹲下玩玩具汽车 |
| :---: | :---: | :---: |
| [![原地漂浮踏步](previews/whale/原地漂浮踏步.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/原地漂浮踏步.webm) | [![原地跳跃抓碎头顶物品](previews/whale/原地跳跃抓碎头顶物品.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/原地跳跃抓碎头顶物品.webm) | [![原地蹲下玩玩具汽车](previews/whale/原地蹲下玩玩具汽车.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/原地蹲下玩玩具汽车.webm) |

</details>

<details>
<summary>25–36　原地重力下蹲压缩  →  吃白饭</summary>

| 25 · 原地重力下蹲压缩 | 26 · 变鸽子 | 27 · 可爱宅舞 |
| :---: | :---: | :---: |
| [![原地重力下蹲压缩](previews/whale/原地重力下蹲压缩.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/原地重力下蹲压缩.webm) | [![变鸽子](previews/whale/变鸽子.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/变鸽子.webm) | [![可爱宅舞](previews/whale/可爱宅舞.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/可爱宅舞.webm) |

| 28 · 吃Token | 29 · 吃冰淇淋融化 | 30 · 吃午餐 |
| :---: | :---: | :---: |
| [![吃Token](previews/whale/吃Token.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/吃Token.webm) | [![吃冰淇淋融化](previews/whale/吃冰淇淋融化.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/吃冰淇淋融化.webm) | [![吃午餐](previews/whale/吃午餐.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/吃午餐.webm) |

| 31 · 吃大闸蟹 | 32 · 吃年糕 | 33 · 吃早餐 |
| :---: | :---: | :---: |
| [![吃大闸蟹](previews/whale/吃大闸蟹.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/吃大闸蟹.webm) | [![吃年糕](previews/whale/吃年糕.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/吃年糕.webm) | [![吃早餐](previews/whale/吃早餐.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/吃早餐.webm) |

| 34 · 吃晚餐 | 35 · 吃汤圆 | 36 · 吃白饭 |
| :---: | :---: | :---: |
| [![吃晚餐](previews/whale/吃晚餐.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/吃晚餐.webm) | [![吃汤圆](previews/whale/吃汤圆.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/吃汤圆.webm) | [![吃白饭](previews/whale/吃白饭.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/吃白饭.webm) |

</details>

<details>
<summary>37–48　吃粽子  →  吹笛子</summary>

| 37 · 吃粽子 | 38 · 吃糖葫芦 | 39 · 吃腊八粥 |
| :---: | :---: | :---: |
| [![吃粽子](previews/whale/吃粽子.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/吃粽子.webm) | [![吃糖葫芦](previews/whale/吃糖葫芦.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/吃糖葫芦.webm) | [![吃腊八粥](previews/whale/吃腊八粥.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/吃腊八粥.webm) |

| 40 · 吃西瓜 | 41 · 吃重阳糕 | 42 · 吃长寿面 |
| :---: | :---: | :---: |
| [![吃西瓜](previews/whale/吃西瓜.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/吃西瓜.webm) | [![吃重阳糕](previews/whale/吃重阳糕.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/吃重阳糕.webm) | [![吃长寿面](previews/whale/吃长寿面.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/吃长寿面.webm) |

| 43 · 吃青团 | 44 · 吃饭·碗饭 | 45 · 吃饭团 |
| :---: | :---: | :---: |
| [![吃青团](previews/whale/吃青团.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/吃青团.webm) | [![吃饭·碗饭](previews/whale/吃饭·碗饭.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/吃饭·碗饭.webm) | [![吃饭团](previews/whale/吃饭团.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/吃饭团.webm) |

| 46 · 吃饺子 | 47 · 吹气球 | 48 · 吹笛子 |
| :---: | :---: | :---: |
| [![吃饺子](previews/whale/吃饺子.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/吃饺子.webm) | [![吹气球](previews/whale/吹气球.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/吹气球.webm) | [![吹笛子](previews/whale/吹笛子.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/吹笛子.webm) |

</details>

<details>
<summary>49–60　哈欠连天  →  工作状态-雀跃庆祝</summary>

| 49 · 哈欠连天 | 50 · 堆雪人 | 51 · 大口吃零食 |
| :---: | :---: | :---: |
| [![哈欠连天](previews/whale/哈欠连天.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/哈欠连天.webm) | [![堆雪人](previews/whale/堆雪人.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/堆雪人.webm) | [![大口吃零食](previews/whale/大口吃零食.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/大口吃零食.webm) |

| 52 · 女仆屈膝礼仪 | 53 · 小幅度原地360度旋转展示 | 54 · 小提琴演奏 |
| :---: | :---: | :---: |
| [![女仆屈膝礼仪](previews/whale/女仆屈膝礼仪.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/女仆屈膝礼仪.webm) | [![小幅度原地360度旋转展示](previews/whale/小幅度原地360度旋转展示.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/小幅度原地360度旋转展示.webm) | [![小提琴演奏](previews/whale/小提琴演奏.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/小提琴演奏.webm) |

| 55 · 工作状态-原地踱步张望 | 56 · 工作状态-垂头叹气冒汗 | 57 · 工作状态-忙碌点按 |
| :---: | :---: | :---: |
| [![工作状态-原地踱步张望](previews/whale/工作状态-原地踱步张望.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/工作状态-原地踱步张望.webm) | [![工作状态-垂头叹气冒汗](previews/whale/工作状态-垂头叹气冒汗.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/工作状态-垂头叹气冒汗.webm) | [![工作状态-忙碌点按](previews/whale/工作状态-忙碌点按.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/工作状态-忙碌点按.webm) |

| 58 · 工作状态-思考冒泡 | 59 · 工作状态-清点归档 | 60 · 工作状态-雀跃庆祝 |
| :---: | :---: | :---: |
| [![工作状态-思考冒泡](previews/whale/工作状态-思考冒泡.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/工作状态-思考冒泡.webm) | [![工作状态-清点归档](previews/whale/工作状态-清点归档.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/工作状态-清点归档.webm) | [![工作状态-雀跃庆祝](previews/whale/工作状态-雀跃庆祝.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/工作状态-雀跃庆祝.webm) |

</details>

<details>
<summary>61–72　开心小跑  →  放孔明灯</summary>

| 61 · 开心小跑 | 62 · 待机呼吸休闲 | 63 · 悠闲哼歌 |
| :---: | :---: | :---: |
| [![开心小跑](previews/whale/开心小跑.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/开心小跑.webm) | [![待机呼吸休闲](previews/whale/待机呼吸休闲.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/待机呼吸休闲.webm) | [![悠闲哼歌](previews/whale/悠闲哼歌.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/悠闲哼歌.webm) |

| 64 · 扑克魔术 | 65 · 打瞌睡被惊醒 | 66 · 抽陀螺 |
| :---: | :---: | :---: |
| [![扑克魔术](previews/whale/扑克魔术.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/扑克魔术.webm) | [![打瞌睡被惊醒](previews/whale/打瞌睡被惊醒.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/打瞌睡被惊醒.webm) | [![抽陀螺](previews/whale/抽陀螺.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/抽陀螺.webm) |

| 67 · 拆礼物 | 68 · 插茱萸赏菊 | 69 · 摇扇纳凉 |
| :---: | :---: | :---: |
| [![拆礼物](previews/whale/拆礼物.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/拆礼物.webm) | [![插茱萸赏菊](previews/whale/插茱萸赏菊.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/插茱萸赏菊.webm) | [![摇扇纳凉](previews/whale/摇扇纳凉.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/摇扇纳凉.webm) |

| 70 · 撸猫 | 71 · 收红包 | 72 · 放孔明灯 |
| :---: | :---: | :---: |
| [![撸猫](previews/whale/撸猫.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/撸猫.webm) | [![收红包](previews/whale/收红包.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/收红包.webm) | [![放孔明灯](previews/whale/放孔明灯.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/放孔明灯.webm) |

</details>

<details>
<summary>73–84　放河灯  →  点击回应-害羞惊讶</summary>

| 73 · 放河灯 | 74 · 放烟花 | 75 · 放风筝 |
| :---: | :---: | :---: |
| [![放河灯](previews/whale/放河灯.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/放河灯.webm) | [![放烟花](previews/whale/放烟花.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/放烟花.webm) | [![放风筝](previews/whale/放风筝.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/放风筝.webm) |

| 76 · 整体换装试色 | 77 · 是啊，吃什么 | 78 · 晨间刷牙 |
| :---: | :---: | :---: |
| [![整体换装试色](previews/whale/整体换装试色.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/整体换装试色.webm) | [![是啊，吃什么](previews/whale/是啊，吃什么.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/是啊，吃什么.webm) | [![晨间刷牙](previews/whale/晨间刷牙.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/晨间刷牙.webm) |

| 79 · 期待开饭 | 80 · 涮火锅 | 81 · 深度思考碎碎念 |
| :---: | :---: | :---: |
| [![期待开饭](previews/whale/期待开饭.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/期待开饭.webm) | [![涮火锅](previews/whale/涮火锅.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/涮火锅.webm) | [![深度思考碎碎念](previews/whale/深度思考碎碎念.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/深度思考碎碎念.webm) |

| 82 · 点击回应-傲娇生气 | 83 · 点击回应-元气挥手 | 84 · 点击回应-害羞惊讶 |
| :---: | :---: | :---: |
| [![点击回应-傲娇生气](previews/whale/点击回应-傲娇生气.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/点击回应-傲娇生气.webm) | [![点击回应-元气挥手](previews/whale/点击回应-元气挥手.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/点击回应-元气挥手.webm) | [![点击回应-害羞惊讶](previews/whale/点击回应-害羞惊讶.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/点击回应-害羞惊讶.webm) |

</details>

<details>
<summary>85–96　点击回应-开心跃动  →  碎碎念-擦桌碎碎念</summary>

| 85 · 点击回应-开心跃动 | 86 · 点击回应-挠痒咯咯笑 | 87 · 照镜子 |
| :---: | :---: | :---: |
| [![点击回应-开心跃动](previews/whale/点击回应-开心跃动.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/点击回应-开心跃动.webm) | [![点击回应-挠痒咯咯笑](previews/whale/点击回应-挠痒咯咯笑.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/点击回应-挠痒咯咯笑.webm) | [![照镜子](previews/whale/照镜子.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/照镜子.webm) |

| 88 · 玩水枪 | 89 · 玩游戏气急败坏 | 90 · 用鲸鱼尾巴拍打地面 |
| :---: | :---: | :---: |
| [![玩水枪](previews/whale/玩水枪.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/玩水枪.webm) | [![玩游戏气急败坏](previews/whale/玩游戏气急败坏.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/玩游戏气急败坏.webm) | [![用鲸鱼尾巴拍打地面](previews/whale/用鲸鱼尾巴拍打地面.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/用鲸鱼尾巴拍打地面.webm) |

| 91 · 睡觉-开始 | 92 · 睡觉-循环 | 93 · 睡觉-起来 |
| :---: | :---: | :---: |
| [![睡觉-开始](previews/whale/睡觉-开始.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/睡觉-开始.webm) | [![睡觉-循环](previews/whale/睡觉-循环.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/睡觉-循环.webm) | [![睡觉-起来](previews/whale/睡觉-起来.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/睡觉-起来.webm) |

| 94 · 碎碎念-发呆碎碎念 | 95 · 碎碎念-对屏碎碎念 | 96 · 碎碎念-擦桌碎碎念 |
| :---: | :---: | :---: |
| [![碎碎念-发呆碎碎念](previews/whale/碎碎念-发呆碎碎念.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/碎碎念-发呆碎碎念.webm) | [![碎碎念-对屏碎碎念](previews/whale/碎碎念-对屏碎碎念.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/碎碎念-对屏碎碎念.webm) | [![碎碎念-擦桌碎碎念](previews/whale/碎碎念-擦桌碎碎念.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/碎碎念-擦桌碎碎念.webm) |

</details>

<details>
<summary>97–108　碰撞回应-眩晕扶额  →  装点圣诞树</summary>

| 97 · 碰撞回应-眩晕扶额 | 98 · 穿针乞巧 | 99 · 舞狮头 |
| :---: | :---: | :---: |
| [![碰撞回应-眩晕扶额](previews/whale/碰撞回应-眩晕扶额.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/碰撞回应-眩晕扶额.webm) | [![穿针乞巧](previews/whale/穿针乞巧.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/穿针乞巧.webm) | [![舞狮头](previews/whale/舞狮头.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/舞狮头.webm) |

| 100 · 荡秋千 | 101 · 萌化小幽灵 | 102 · 蓝鲸现世 |
| :---: | :---: | :---: |
| [![荡秋千](previews/whale/荡秋千.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/荡秋千.webm) | [![萌化小幽灵](previews/whale/萌化小幽灵.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/萌化小幽灵.webm) | [![蓝鲸现世](previews/whale/蓝鲸现世.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/蓝鲸现世.webm) |

| 103 · 蝴蝶蜜蜂环绕头顶开花 | 104 · 螃蟹走路 | 105 · 被吓一跳 |
| :---: | :---: | :---: |
| [![蝴蝶蜜蜂环绕头顶开花](previews/whale/蝴蝶蜜蜂环绕头顶开花.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/蝴蝶蜜蜂环绕头顶开花.webm) | [![螃蟹走路](previews/whale/螃蟹走路.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/螃蟹走路.webm) | [![被吓一跳](previews/whale/被吓一跳.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/被吓一跳.webm) |

| 106 · 被落叶淹没 | 107 · 被鼠标拖拽悬空反馈 | 108 · 装点圣诞树 |
| :---: | :---: | :---: |
| [![被落叶淹没](previews/whale/被落叶淹没.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/被落叶淹没.webm) | [![被鼠标拖拽悬空反馈](previews/whale/被鼠标拖拽悬空反馈.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/被鼠标拖拽悬空反馈.webm) | [![装点圣诞树](previews/whale/装点圣诞树.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/装点圣诞树.webm) |

</details>

<details>
<summary>109–115　讨糖南瓜灯  →  鲸鱼吐泡泡特效</summary>

| 109 · 讨糖南瓜灯 | 110 · 超大伸懒腰 | 111 · 踢毽子 |
| :---: | :---: | :---: |
| [![讨糖南瓜灯](previews/whale/讨糖南瓜灯.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/讨糖南瓜灯.webm) | [![超大伸懒腰](previews/whale/超大伸懒腰.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/超大伸懒腰.webm) | [![踢毽子](previews/whale/踢毽子.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/踢毽子.webm) |

| 112 · 轻快摇摆舞 | 113 · 轻快记录 | 114 · 骑木马 |
| :---: | :---: | :---: |
| [![轻快摇摆舞](previews/whale/轻快摇摆舞.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/轻快摇摆舞.webm) | [![轻快记录](previews/whale/轻快记录.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/轻快记录.webm) | [![骑木马](previews/whale/骑木马.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/骑木马.webm) |

| 115 · 鲸鱼吐泡泡特效 |
| :---: |
| [![鲸鱼吐泡泡特效](previews/whale/鲸鱼吐泡泡特效.webp)](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.15/dsh-pet/assets/webm/鲸鱼吐泡泡特效.webm) |

</details>

<a id="pika"></a>

## Pika · 120

[基础包 01–60](https://github.com/hzq1995/CodexPet/releases/download/assets-1.7.1/pika.zip) · [新增动作 61–93](https://github.com/hzq1995/CodexPet/releases/download/assets-1.9.0/pika-1.9.0.zip) · [新动作 94–120](https://github.com/hzq1995/CodexPet/releases/download/assets-2.0.0/pika-2.0.0.zip)

<details>
<summary>01–12　轻轻呼吸  →  专注敲键盘</summary>

| 01 · 轻轻呼吸 | 02 · 四处张望 | 03 · 懒腰 |
| :---: | :---: | :---: |
| [![轻轻呼吸](previews/pika/breathe.webp)](previews/pika/breathe.webp) | [![四处张望](previews/pika/look.webp)](previews/pika/look.webp) | [![懒腰](previews/pika/stretch.webp)](previews/pika/stretch.webp) |

| 04 · 整理刘海 | 05 · 随风轻摆 | 06 · 拨弄星坠 |
| :---: | :---: | :---: |
| [![整理刘海](previews/pika/hair.webp)](previews/pika/hair.webp) | [![随风轻摆](previews/pika/sway.webp)](previews/pika/sway.webp) | [![拨弄星坠](previews/pika/star.webp)](previews/pika/star.webp) |

| 07 · 打哈欠 | 08 · 开心摇摆 | 09 · 托腮思考 |
| :---: | :---: | :---: |
| [![打哈欠](previews/pika/yawn.webp)](previews/pika/yawn.webp) | [![开心摇摆](previews/pika/hum.webp)](previews/pika/hum.webp) | [![托腮思考](previews/pika/ponder.webp)](previews/pika/ponder.webp) |

| 10 · 指尖推演 | 11 · 灵光一闪 | 12 · 专注敲键盘 |
| :---: | :---: | :---: |
| [![指尖推演](previews/pika/count.webp)](previews/pika/count.webp) | [![灵光一闪](previews/pika/idea.webp)](previews/pika/idea.webp) | [![专注敲键盘](previews/pika/type.webp)](previews/pika/type.webp) |

</details>

<details>
<summary>13–24　动笔记录  →  拖起悬空</summary>

| 13 · 动笔记录 | 14 · 调试齿轮 | 15 · 核对清单 |
| :---: | :---: | :---: |
| [![动笔记录](previews/pika/note.webp)](previews/pika/note.webp) | [![调试齿轮](previews/pika/gear.webp)](previews/pika/gear.webp) | [![核对清单](previews/pika/review.webp)](previews/pika/review.webp) |

| 16 · 整理归档 | 17 · 等你确认 | 18 · 完成欢呼 |
| :---: | :---: | :---: |
| [![整理归档](previews/pika/sort.webp)](previews/pika/sort.webp) | [![等你确认](previews/pika/wait.webp)](previews/pika/wait.webp) | [![完成欢呼](previews/pika/cheer.webp)](previews/pika/cheer.webp) |

| 19 · 出错懊恼 | 20 · 拍手鼓励 | 21 · 招手 |
| :---: | :---: | :---: |
| [![出错懊恼](previews/pika/oops.webp)](previews/pika/oops.webp) | [![拍手鼓励](previews/pika/clap.webp)](previews/pika/clap.webp) | [![招手](previews/pika/wave.webp)](previews/pika/wave.webp) |

| 22 · 招牌手势 | 23 · 鞠躬致意 | 24 · 拖起悬空 |
| :---: | :---: | :---: |
| [![招牌手势](previews/pika/salute.webp)](previews/pika/salute.webp) | [![鞠躬致意](previews/pika/bow.webp)](previews/pika/bow.webp) | [![拖起悬空](previews/pika/lift.webp)](previews/pika/lift.webp) |

</details>

<details>
<summary>25–36　碰撞晕眩  →  吹泡泡</summary>

| 25 · 碰撞晕眩 | 26 · 慢步 | 27 · 小跑 |
| :---: | :---: | :---: |
| [![碰撞晕眩](previews/pika/dizzy.webp)](previews/pika/dizzy.webp) | [![慢步](previews/pika/walk.webp)](previews/pika/walk.webp) | [![小跑](previews/pika/run.webp)](previews/pika/run.webp) |

| 28 · 入睡 | 29 · 熟睡 | 30 · 醒来 |
| :---: | :---: | :---: |
| [![入睡](previews/pika/doze.webp)](previews/pika/doze.webp) | [![熟睡](previews/pika/sleep.webp)](previews/pika/sleep.webp) | [![醒来](previews/pika/wake.webp)](previews/pika/wake.webp) |

| 31 · 绊倒再爬起 | 32 · 跑着摔倒再起身 | 33 · 蹲下摸猫 |
| :---: | :---: | :---: |
| [![绊倒再爬起](previews/pika/fall.webp)](previews/pika/fall.webp) | [![跑着摔倒再起身](previews/pika/trip.webp)](previews/pika/trip.webp) | [![蹲下摸猫](previews/pika/kitten.webp)](previews/pika/kitten.webp) |

| 34 · 吹小风车 | 35 · 推回力小车 | 36 · 吹泡泡 |
| :---: | :---: | :---: |
| [![吹小风车](previews/pika/pinwheel.webp)](previews/pika/pinwheel.webp) | [![推回力小车](previews/pika/car.webp)](previews/pika/car.webp) | [![吹泡泡](previews/pika/bubble.webp)](previews/pika/bubble.webp) |

</details>

<details>
<summary>37–48　接住气球  →  按计算器</summary>

| 37 · 接住气球 | 38 · 摇扇纳凉 | 39 · 吃西瓜 |
| :---: | :---: | :---: |
| [![接住气球](previews/pika/balloon.webp)](previews/pika/balloon.webp) | [![摇扇纳凉](previews/pika/fan.webp)](previews/pika/fan.webp) | [![吃西瓜](previews/pika/melon.webp)](previews/pika/melon.webp) |

| 40 · 喝橙汁 | 41 · 抱小熊 | 42 · 给小苗浇水 |
| :---: | :---: | :---: |
| [![喝橙汁](previews/pika/juice.webp)](previews/pika/juice.webp) | [![抱小熊](previews/pika/bear.webp)](previews/pika/bear.webp) | [![给小苗浇水](previews/pika/sprout.webp)](previews/pika/sprout.webp) |

| 43 · 堆小雪人 | 44 · 放大镜观察 | 45 · 拧魔方 |
| :---: | :---: | :---: |
| [![堆小雪人](previews/pika/snow.webp)](previews/pika/snow.webp) | [![放大镜观察](previews/pika/lens.webp)](previews/pika/lens.webp) | [![拧魔方](previews/pika/cube.webp)](previews/pika/cube.webp) |

| 46 · 落子推演 | 47 · 调试机器人 | 48 · 按计算器 |
| :---: | :---: | :---: |
| [![落子推演](previews/pika/chess.webp)](previews/pika/chess.webp) | [![调试机器人](previews/pika/robot.webp)](previews/pika/robot.webp) | [![按计算器](previews/pika/calc.webp)](previews/pika/calc.webp) |

</details>

<details>
<summary>49–60　画小花  →  帽子变兔子</summary>

| 49 · 画小花 | 50 · 拍照记录 | 51 · 扳手拧螺母 |
| :---: | :---: | :---: |
| [![画小花](previews/pika/paint.webp)](previews/pika/paint.webp) | [![拍照记录](previews/pika/camera.webp)](previews/pika/camera.webp) | [![扳手拧螺母](previews/pika/fix.webp)](previews/pika/fix.webp) |

| 52 · 收进档案盒 | 53 · 盖章验收 | 54 · 翻转沙漏 |
| :---: | :---: | :---: |
| [![收进档案盒](previews/pika/box.webp)](previews/pika/box.webp) | [![盖章验收](previews/pika/stamp.webp)](previews/pika/stamp.webp) | [![翻转沙漏](previews/pika/sand.webp)](previews/pika/sand.webp) |

| 55 · 拆礼物 | 56 · 送花庆祝 | 57 · 铅笔断了 |
| :---: | :---: | :---: |
| [![拆礼物](previews/pika/gift.webp)](previews/pika/gift.webp) | [![送花庆祝](previews/pika/flowers.webp)](previews/pika/flowers.webp) | [![铅笔断了](previews/pika/pencil.webp)](previews/pika/pencil.webp) |

| 58 · 放纸飞机 | 59 · 接住爱心 | 60 · 帽子变兔子 |
| :---: | :---: | :---: |
| [![放纸飞机](previews/pika/plane.webp)](previews/pika/plane.webp) | [![接住爱心](previews/pika/heart.webp)](previews/pika/heart.webp) | [![帽子变兔子](previews/pika/bunny.webp)](previews/pika/bunny.webp) |

</details>

<a id="pika-190"></a>

<details>
<summary>61–72　救回弹力球  →  羽毛挠鼻尖</summary>

| 61 · 救回弹力球 | 62 · 踮脚探头 | 63 · 弹簧锤敲钉 |
| :---: | :---: | :---: |
| [![救回弹力球](previews/pika/rebound.webp)](previews/pika/rebound.webp) | [![踮脚探头](previews/pika/tiptoe.webp)](previews/pika/tiptoe.webp) | [![弹簧锤敲钉](previews/pika/hammer.webp)](previews/pika/hammer.webp) |

| 64 · 背手小摆步 | 65 · 轻拉帽绳 | 66 · 顶风撑小伞 |
| :---: | :---: | :---: |
| [![背手小摆步](previews/pika/pendulum.webp)](previews/pika/pendulum.webp) | [![轻拉帽绳](previews/pika/hoodstrings.webp)](previews/pika/hoodstrings.webp) | [![顶风撑小伞](previews/pika/raincoat.webp)](previews/pika/raincoat.webp) |

| 67 · 跳起打羽球 | 68 · 系上长围巾 | 69 · 辣到扇风 |
| :---: | :---: | :---: |
| [![跳起打羽球](previews/pika/shuttle.webp)](previews/pika/shuttle.webp) | [![系上长围巾](previews/pika/scarf.webp)](previews/pika/scarf.webp) | [![辣到扇风](previews/pika/bento.webp)](previews/pika/bento.webp) |

| 70 · 小鸡蹭脸 | 71 · 跳绳双连跳 | 72 · 羽毛挠鼻尖 |
| :---: | :---: | :---: |
| [![小鸡蹭脸](previews/pika/chick.webp)](previews/pika/chick.webp) | [![跳绳双连跳](previews/pika/skipping.webp)](previews/pika/skipping.webp) | [![羽毛挠鼻尖](previews/pika/sneeze.webp)](previews/pika/sneeze.webp) |

</details>


<details>
<summary>73–84　扫帚追灰团  →  稳住一摞书</summary>

| 73 · 扫帚追灰团 | 74 · 拼图试错 | 75 · 单筒望远镜 |
| :---: | :---: | :---: |
| [![扫帚追灰团](previews/pika/broom.webp)](previews/pika/broom.webp) | [![拼图试错](previews/pika/puzzle.webp)](previews/pika/puzzle.webp) | [![单筒望远镜](previews/pika/periscope.webp)](previews/pika/periscope.webp) |

| 76 · 左右权衡 | 77 · 地图拿反了 | 78 · 摇出小黄鸭 |
| :---: | :---: | :---: |
| [![左右权衡](previews/pika/scales.webp)](previews/pika/scales.webp) | [![地图拿反了](previews/pika/map.webp)](previews/pika/map.webp) | [![摇出小黄鸭](previews/pika/jackbox.webp)](previews/pika/jackbox.webp) |

| 79 · 平底锅翻饼 | 80 · 卖力打蛋 | 81 · 擦亮小星星 |
| :---: | :---: | :---: |
| [![平底锅翻饼](previews/pika/chef.webp)](previews/pika/chef.webp) | [![卖力打蛋](previews/pika/stir.webp)](previews/pika/stir.webp) | [![擦亮小星星](previews/pika/polish.webp)](previews/pika/polish.webp) |

| 82 · 打包系蝴蝶结 | 83 · 送出爱心信 | 84 · 稳住一摞书 |
| :---: | :---: | :---: |
| [![打包系蝴蝶结](previews/pika/parcel.webp)](previews/pika/parcel.webp) | [![送出爱心信](previews/pika/mailbox.webp)](previews/pika/mailbox.webp) | [![稳住一摞书](previews/pika/piled.webp)](previews/pika/piled.webp) |

</details>


<details>
<summary>85–93　敲门探听  →  小狐狸蹭脸</summary>

| 85 · 敲门探听 | 86 · 举铃提醒 | 87 · 捧杯欢跃 |
| :---: | :---: | :---: |
| [![敲门探听](previews/pika/knock.webp)](previews/pika/knock.webp) | [![举铃提醒](previews/pika/ringbell.webp)](previews/pika/ringbell.webp) | [![捧杯欢跃](previews/pika/trophy.webp)](previews/pika/trophy.webp) |

| 88 · 双花球欢呼 | 89 · 面包烤糊了 | 90 · 卷尺突然回弹 |
| :---: | :---: | :---: |
| [![双花球欢呼](previews/pika/pompom.webp)](previews/pika/pompom.webp) | [![面包烤糊了](previews/pika/toast.webp)](previews/pika/toast.webp) | [![卷尺突然回弹](previews/pika/tape.webp)](previews/pika/tape.webp) |

| 91 · 捂脸做鬼脸 | 92 · 隔屏击掌 | 93 · 小狐狸蹭脸 |
| :---: | :---: | :---: |
| [![捂脸做鬼脸](previews/pika/peekaboo.webp)](previews/pika/peekaboo.webp) | [![隔屏击掌](previews/pika/highfive.webp)](previews/pika/highfive.webp) | [![小狐狸蹭脸](previews/pika/puppet.webp)](previews/pika/puppet.webp) |

</details>

<a id="pika-new"></a>

<details>
<summary>94–105　揣兜点脚  →  夹娃娃</summary>

| 94 · 揣兜点脚 | 95 · 爆米花飞出桶 | 96 · 手摇削笔机 |
| :---: | :---: | :---: |
| [![揣兜点脚](previews/pika/pockets.webp)](previews/pika/pockets.webp) | [![爆米花飞出桶](previews/pika/popcorn.webp)](previews/pika/popcorn.webp) | [![手摇削笔机](previews/pika/sharpener.webp)](previews/pika/sharpener.webp) |

| 97 · 袖口暖手 | 98 · 拍平衣摆 | 99 · 轻按发夹 |
| :---: | :---: | :---: |
| [![袖口暖手](previews/pika/warmhands.webp)](previews/pika/warmhands.webp) | [![拍平衣摆](previews/pika/hem.webp)](previews/pika/hem.webp) | [![轻按发夹](previews/pika/clipcheck.webp)](previews/pika/clipcheck.webp) |

| 100 · 旋转迷宫盘 | 101 · 试折立方体 | 102 · 找规律排卡片 |
| :---: | :---: | :---: |
| [![旋转迷宫盘](previews/pika/maze.webp)](previews/pika/maze.webp) | [![试折立方体](previews/pika/paperbox.webp)](previews/pika/paperbox.webp) | [![找规律排卡片](previews/pika/sequence.webp)](previews/pika/sequence.webp) |

| 103 · 溜走的溜冰鞋 | 104 · 弹簧小丑盒 | 105 · 夹娃娃 |
| :---: | :---: | :---: |
| [![溜走的溜冰鞋](previews/pika/roller.webp)](previews/pika/roller.webp) | [![弹簧小丑盒](previews/pika/surprise.webp)](previews/pika/surprise.webp) | [![夹娃娃](previews/pika/claw.webp)](previews/pika/claw.webp) |

</details>


<details>
<summary>106–117　冰淇淋快化了  →  拉开庆祝拉炮</summary>

| 106 · 冰淇淋快化了 | 107 · 滚筒印花 | 108 · 手压装订器 |
| :---: | :---: | :---: |
| [![冰淇淋快化了](previews/pika/icecream.webp)](previews/pika/icecream.webp) | [![滚筒印花](previews/pika/rollerprint.webp)](previews/pika/rollerprint.webp) | [![手压装订器](previews/pika/stapler.webp)](previews/pika/stapler.webp) |

| 109 · 给你看刚拍的照片 | 110 · 贴上星形贴纸 | 111 · 递一只耳机 |
| :---: | :---: | :---: |
| [![给你看刚拍的照片](previews/pika/instant.webp)](previews/pika/instant.webp) | [![贴上星形贴纸](previews/pika/sticker.webp)](previews/pika/sticker.webp) | [![递一只耳机](previews/pika/earbud.webp)](previews/pika/earbud.webp) |

| 112 · 扫描条码 | 113 · 递出签字板 | 114 · 举手想提问 |
| :---: | :---: | :---: |
| [![扫描条码](previews/pika/scanner.webp)](previews/pika/scanner.webp) | [![递出签字板](previews/pika/clipboard.webp)](previews/pika/clipboard.webp) | [![举手想提问](previews/pika/question.webp)](previews/pika/question.webp) |

| 115 · 电话那头有人吗 | 116 · 冲过终点带 | 117 · 拉开庆祝拉炮 |
| :---: | :---: | :---: |
| [![电话那头有人吗](previews/pika/receiver.webp)](previews/pika/receiver.webp) | [![冲过终点带](previews/pika/finish.webp)](previews/pika/finish.webp) | [![拉开庆祝拉炮](previews/pika/popper.webp)](previews/pika/popper.webp) |

</details>


<details>
<summary>118–120　胶带粘住两只手  →  积木骨牌提前倒</summary>

| 118 · 胶带粘住两只手 | 119 · 笔帽拔得太猛 | 120 · 积木骨牌提前倒 |
| :---: | :---: | :---: |
| [![胶带粘住两只手](previews/pika/tapehands.webp)](previews/pika/tapehands.webp) | [![笔帽拔得太猛](previews/pika/inkspot.webp)](previews/pika/inkspot.webp) | [![积木骨牌提前倒](previews/pika/domino.webp)](previews/pika/domino.webp) |

</details>

<a id="license"></a>

## 署名与许可

本项目基于 [PC2005-cloud/dsh-pet](https://github.com/PC2005-cloud/dsh-pet) 开发，增加 Codex 会话联动、多任务气泡、角色切换与独立启动器。代码采用 [MIT](LICENSE)。这是社区项目，与 OpenAI、DeepSeek 无官方关联。

- **GPT 白龙娘** 参考 [ZipZipPipe](https://space.bilibili.com/4168597) 的角色设计。角色、标识与动画不适用代码许可。
- **DeepSeek 大肥鱼** 的原型「溟月」来自 [上善无形](https://space.bilibili.com/4456176)，女仆鲸鱼娘由 [ZipZipPipe](https://space.bilibili.com/4168597) 设计。动画、缩小降帧的预览和修改后的图标沿用 [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/deed.zh-hans)。请署名、注明改动、仅非商业使用，改编作品以相同方式共享。[形象声明](https://www.bilibili.com/opus/1247156596114456581)
- **Pika** 为独立角色，角色与动画不适用代码许可。

含大肥鱼素材的版本限非商业使用。详见[素材与改动说明](NOTICE.txt)和[第三方许可](THIRD_PARTY.txt)。
