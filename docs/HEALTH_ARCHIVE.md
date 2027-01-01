# 健康档案：独立本机数据授权

初次安装没有任何健康记录、账号或自动同步计划。只保留原有本机档案界面和数据结构。用户本次明确愿意导入自己的文件时，自己的 Dot 可在本机整理原始资料，按实际来源生成结构化批次；不应自动查找其它资料、上传至模型服务、提取账号密码、填补猜测值或把健康数据放进普通 Team Chat、项目、报告或 SIWC 请求的上下文。源文件保留原样。合法数据源由使用者自己提供；软件并不包含第三方设备或账户自动同步适配。

## 已有本人数据与初次使用

迁移已有 1.x 的本人数据库时，初始配置和原有记录仍在自己的本地数据库中，原文件不改。用户从健康档案页面查看已有健康记录；手动身体指标保存通过本机 owner session。界面日期当前采用 Asia/Shanghai；输入的日期和带时区时间需按这个约定计算。未记录值保持未知、未同步或缺失，不填零。未设置自动同步时不会显示预设的同步时间。

## 明确授权后进行本机导入

1. 问用户本次要导入的本机数据路径、类型和范围（用户已在本次请求明确指定时不重复询问）。只处理其指定文件。不能直接把原始健康文件发往其它服务，禁止账号密码、定位坐标、完整聊天历史或与导入无关的敏感内容进入批次。原件不得覆盖。按照 `worker/health-archive-store.js` 中 `healthArchiveTools` 的 schema 和 `normalizeHealthArchiveBatch` 转换；字段范围、日期、类型和精度按实际来源；同一真实记录使用稳定、不含私人链接或秘密的标识。`batchId` 和同批次正文重试保持一致。
2. 核对本次请求已明确授权的资料及范围；已明确授权无需再次要求用户确认每个 JSON，范围变更或不清楚时才询问。随后在 owner 私有目录内准备精确的 UTF-8 JSON 参数文件。根对象字段为 `batchId, sourceKind, sourceSystem, sourceRevision, observedAt, dataThrough, syncStatus, dayPatches, events`，按真实记录选择 sourceKind（watch/diet/measurement/training）；日字段与事件类型独立校验，每批最多 30 天补丁、100 条事件，总请求不超 128 KiB。`dataThrough` 仅有实测值才传，否则 null。不要把采样缺失当作零或同步成功。工具 schema 以当前源为准，不接受原始二进制作为外部文件上传。
3. 使用下面的命令（应用必须已启动；路径以本人已明确指定的参数文件为准）：

源代码安装（Node；Windows PowerShell 如 `npm.ps1` 被本机策略拦截，使用已安装的 `npm.cmd run health -- …`，不修改执行策略）：
```sh
npm run health -- sync_health_archive_batch /path/to/approved-batch.json --owner-approved
```

Windows 便携版（不要求另外安装 Node），从发行目录的 PowerShell：
```powershell
.\health.ps1 -Tool sync_health_archive_batch -ArgumentsFile 'D:\path\approved-batch.json' -OwnerApproved
```

这两个助手独立生成一个仅在本次操作有效、五分钟内失效的本机授权。授权绑定该安装及精确请求正文的 SHA-256，成功验证时立即消费且 SQLite 记录用过的随机授权哈希，旧授权文件恢复也不能重放。发送本次真实正文之前，客户端先用无健康内容、无 bearer 的随机挑战核对本机服务 HMAC 证明；临时证明密钥在 Windows 使用 CurrentUser DPAPI，在 POSIX 使用仅当前用户可访问的文件；无正确证明即停止，防止其他程序偶然占用端口接收资料。没有长期健康令牌，不复用 task bridge 或 owner MCP 令牌，不向外部网络发请求。操作未确认时不能当作成功，不自动重试；先读取档案 revision 再核实具体已保存记录。确定仍需重试时，使用相同已授权 batchId/正文和新的本次明确授权。

读取本次导入修订（不输出健康测量）：
```sh
npm run health -- read_health_archive_revision - --owner-approved
```
```powershell
.\health.ps1 -Tool read_health_archive_revision -OwnerApproved
```

旧版用户消息型健康记录的兼容读写亦只通过独立授权的 `read_role_health`/`sync_health_records`；只有确实来自该用户并已验证真实来源时使用，不能伪造 source_message_id。浏览器档案读/手动记录使用 owner 会话。普通 `/mcp`、窄权限 `/bridge`、普通 AI 对话、TVA 和项目搜索均不能读取/写入健康档案。SCOPED 本机导入不是外部服务账号授权；没有额外同步按钮或默认后台模型调用。
