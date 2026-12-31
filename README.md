# NOELUM Media

面向多账号创作者的 Codex 技能。给出本期成片和要发布的账号，用一句「自媒体分发」开始准备封面、文案和各个平台的排期。

[下载自媒体分发技能 ZIP](https://github.com/15905829826-star/NOELUM-Media/raw/refs/heads/main/social-media-dispatch-skill.zip) · [查看技能源码](./social-media-dispatch/SKILL.md) · [平台适配](./social-media-dispatch/references/platforms.md) · [时区核验](./social-media-dispatch/references/timing.md)

## 安装

下载上面的 ZIP 并解压，把整个 `social-media-dispatch` 文件夹放进个人 Codex 技能目录。默认目录是 `~/.codex/skills/`，设置过 `CODEX_HOME` 时使用其下的 `skills` 目录。

确认安装后的文件路径以 `skills/social-media-dispatch/SKILL.md` 结尾。在新的 Codex 对话里说「自媒体分发」，也可以直接输入 `$social-media-dispatch`。

## 试一次

> 自媒体分发。用当前品牌的这条成片，准备抖音和 Instagram 的中英文封面、标题和文案。先给我看预览，暂不上传。

确认作品、账号和封面后，可以继续指定范围和时间。

> 用我刚选的封面。把这条定稿安排在下周五，抖音按北京时间晚上 7 点，Instagram 按巴黎时间晚上 7 点。提交后给我看各自的后台回执。

## 工作流程

| 阶段 | 交付 |
| --- | --- |
| 选定账号和成片 | 只使用当前项目和已选账号的资料，核对已有预约 |
| 制作与审稿 | 分平台写文案、选封面、准备字幕，按需检查裁切和音频 |
| 发布与核验 | 按已授权范围提交，核对时区、账号、版本和条数 |
| 复盘 | 保存回执，按平台和内容类型分析结果 |

## 使用条件

- 这里提供通用技能和可离线运行的时间核验脚本。使用时可对接已有的 NOELUM Media 工作台，也可在项目内保存清单。
- 实际制作和发布依赖当前环境可用的工具、账号登录状态、平台功能及用户授权。缺少权限的账号会单独标明，不会把制作好的排期当成已发布。
- 附带的 `scripts/plan.cjs` 使用 Node.js 18 或更高版本，无需安装额外依赖。它只核算时间，不连接任何平台。
- 个人账号配置、素材和平台回执保留在自己的项目中。请勿把密码、验证码、会话或客户资料提交到此仓库。
