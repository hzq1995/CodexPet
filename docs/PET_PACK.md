# 外部角色包 · Custom companions

## 加载角色

1. 点气泡 **⋯ → 设置 → 打开角色目录**。在 `%LOCALAPPDATA%\CodexPet\pets` 下新建 `my-pet`。
2. 复制 [pet.json](../examples/starter/pet.json) 到新目录，旁边放一段自己的无声透明 VP9 WebM，命名为 `rest.webm`。建议 16:9、人物居中、脚底贴近下缘。实际比例由播放器决定。
3. 点击 **刷新角色包**，再点 **My Pet**。选择会保存。修改后再次刷新即可，删除目录并刷新会恢复上一次内置角色。

Open **⋯ → 设置 → 打开角色目录**. Create a directory named `my-pet` there. Put the [starter manifest](../examples/starter/pet.json) and your own silent, transparent VP9 clip named `rest.webm` side by side. Use **刷新角色包** to reload and select **My Pet**. Removing the folder and refreshing restores your last built-in companion.

## 动作映射 · Mapping

```json
{
  "name": "Lumi",
  "actions": {
    "idle": ["rest.webm", "wave.webm"],
    "working": ["type.webm"],
    "clicks": ["wave.webm"],
    "travel": ["walk.webm"],
    "sleep": ["doze.webm", "nap.webm", "wake.webm"]
  }
}
```

| 组名 · Group | 用途 · Behavior |
|---|---|
| idle | 必填。第一段是默认待机。Required. First clip is the fallback. |
| thinking / working / result | 思考、执行、整理 · Reasoning, tool use, results |
| waiting / success / error | 等待确认、完成、出错 · Approval, completion, error |
| clicks / drag / impacts | 单击、拖动、碰撞 · Click, drag, collision |
| travel | 仅移动时使用，未提供则不走动 · Optional roaming clips |
| sleep | 按入睡、循环、醒来提供三段 · Exactly three clips, in sleep, loop, wake order |

未提供的静止动作使用第一段待机。每组是非空数组，最多 128 项。列出的文件必须存在。只接受同级文件名，使用字母、数字、空格、连字符或下划线及小写 `.webm`。名称不超过 32 个字符，UTF-8 清单不超过 64 KiB。刷新报错时检查文件名和视频格式。角色包不执行脚本。

Omitted stationary groups use the first idle clip. Each listed group must contain 1–128 entries. Use existing sibling filenames with letters, digits, spaces, hyphens or underscores and lowercase `.webm`. Limit names to 32 characters and UTF-8 JSON to 64 KiB. No scripts or remote URLs. Verify the files and codecs if playback fails.

## ZIP 导入 · ZIP import

```powershell
./import-pet.ps1 -Zip ./Lumi.zip -Id lumi
```

ZIP 根目录直接放 `pet.json`、视频和可选的 `LICENSE.txt`。不套子目录，最多 512 项，解压总计不超过 1 GiB。不会覆盖同名包。导入后点刷新。只安装可信来源的素材，发布前请确认再分发权利。

Place the manifest, clips and optional LICENSE.txt at the archive root. Limit the archive to 512 entries and 1 GiB uncompressed. Existing IDs are never overwritten. Refresh after importing. Only install trusted media and check redistribution rights before sharing.
