# 本机 Dot / Agent 请求协议（2.0）

这是本机工作记录和真实执行回执协议，不是原生 Dot 平台的私有 API。当前用户自己的 Dot 必须获得本机电脑的明确授权，而且要实际拥有执行所需的子代理、普通 Codex 或其他工具。软件不自行调用原生 Dot，也不声称网页能唤醒一个离线 Agent。普通 Chat、任务协作与单独的 ChatGPT 官方授权普通文本是三种不同能力。

## 1. 本机配对和能力发现

按 README 取得并核验正式版本、运行本机服务、打开一次性本机界面。用户明确同意后由 Dot 从左下角「我的工作区」选择「连接我的 Dot」。在同一台电脑的本地临时 JSON 参数文件写入实际挑战，仅调用窄权限客户端：

```sh
npm run --silent bridge -- list
npm run --silent bridge -- call confirm_local_bridge /absolute/local/challenge.json
npm run --silent bridge -- call read_bridge_status
```

Windows 便携版使用同目录 `agent.ps1`，例如 `powershell -NoProfile -File .\agent.ps1 -Bridge -Action call -Tool read_bridge_status`。参数文件用 `-ArgumentsFile`；使用 UTF-8（无 BOM），不要将凭据、挑战文件、用户私有历史或 OAuth 数据发送到外部。禁止自动修改系统执行策略。

源码 CLI 使用 `--silent` 获得无 npm 标题的 JSON-RPC 输出；Windows PowerShell 可使用已安装 Node 自带的 `npm.cmd run --silent bridge -- …`，不要改系统执行策略。源码 CLI 成功时只输出 result 对象，解析 `.content[0].text`；便携版 PowerShell 输出完整 RPC envelope，解析 `.result.content[0].text`。核对退出码、错误与已配对状态后读取 `read_bridge_status` 的实际 `workspaceId` 和 `bindingEpoch`，先在当前本机参数文件中保存此二者（不是凭据），再用下一节的真实路径读取队列。每次工具参数以最新实际 tools/list 为准。配对仅证明这份独立本机凭据能往返；不能据此认定任何原生代理身份、后台在线或可用模型。当前配对被撤销或改变之后，旧队列不会泄露给新的执行者，未领取旧消息必须在工作台逐条明确授权。

## 2. 用户请求和领取

用户在「团队群聊」页面选择逻辑角色，默认普通消息不创建任务或项目。明确选择 Task 后选真实项目，可新建或接续对应项目的未结任务。实际完成普通 Chat 后可明确转为任务；旧消息不会被重写。真实发送请求后，当前 Dot 可由用户直接唤起处理工作台待领取工作：

```sh
npm run --silent bridge -- call bridge_list_agent_requests /absolute/local/binding.json
```

绑定 JSON 的结构为：

```json
{"workspaceId":"<实际当前workspaceId>","bindingEpoch":"<实际当前bindingEpoch>","limit":20}
```

使用实际返回值，不执行占位文字。分页如返回非空 `nextCursor`，后续读取保持同一绑定和 cursor，不猜测。此队列只含当前授权且明确提交的请求。旧的 HOLD/已领取记录在 `bridge_list_agent_holds` 中独立分页，不能挤占新排队项，也不能重新执行。

在本机生成一个新的 UUID 作为 claimId（不要用新的 UUID 自动重试同一次领取），调用：

```sh
npm run --silent bridge -- call bridge_claim_agent_request /absolute/local/claim.json
```

本机参数 JSON：在当前 binding 两字段之外添加实际 `requestId`、稳定新 `claimId`。领取只预留请求；它不证实原生派工，也不授权实际执行。重复回执的 `duplicate:true` 不能当作新任务。配对撤销、过期、重启、未知状态应保持 HOLD，不自动重领或重发。实际工作未结束、原租约仍有效时可使用同一绑定/claim 调用 `bridge_renew_agent_request` 续约；不是后台心跳。

普通对话继续时可用 `bridge_read_agent_context`，在领取字段之外包含实际 `conversationId`，只读取同角色/同 epoch 先前实际完成的对话；任务上下文仅限用户明确接续的同一任务。禁止从其他工作区、其他角色或整个数据库注入历史。

## 3. 每个真正派工先记录一次性意图

Root 根据真实任务难度确定是否自己完成、分派实际子代理、邀请独立审查者或使用本工作区中经授权且实际可用的普通 Codex 对话。映射到七个逻辑角色只记录实际调度，不猜测底层具体身份。可用实际普通 Codex 作为执行类型 `codex-thread`；没有受支持的连接时不能冒充一个已在线的额外角色。复杂任务可以有多项工作、多个角色和独立复核；普通对话只有相应角色的一项工作。

每项实际外部执行前，用当前 binding/claim 创建稳定 UUID **workId** 与唯一、无秘密的 **intentRef**，调用 `bridge_create_dispatch_intent`。参数：

- binding 的 `workspaceId`、`bindingEpoch`，实际 `requestId`、`claimId`。
- `workId`：本机 UUID，独立于 requestId。
- `roleKey`：实际选用的逻辑角色。 `purpose`：`execute`、`review` 或 `aggregate`。
- `executorKind`：实际计划执行者类型 `dot-root`、`dot-child`、`codex-thread` 或 `local-agent`；`executorAlias` 为本机不含私人会话 ID 的稳定别名。它是 root 的记录，不是平台认证身份。
- `intentRef` 与 `summary`：实际准备执行的唯一引用和用户可见摘要；不要保存系统提示、内部推理、隐私资料或聊天凭据。
- 独立审核需 `reviewOfWorkId` 指向真实已完成工作；实际改版需 `revisesWorkId` 指向原真实工作。

只有新意图回执 `dispatchAuthorized:true` 才允许 root **执行一次自己确实拥有权限的外部动作**。成功创建意图不代表工作已经派发。重复意图、错误绑定或超时返回拒绝/false，不重复调用代理。若在发送与回执之间断线，检查实际原生执行证据；不知道是否已派发时保留 HOLD，不新造意图补发。整个应用不会自动调用 native 或 Codex。

真实派发后调用 `bridge_record_work_receipt`：重复带上 binding、requestId、claimId、workId，生成稳定独立 UUID receiptId、唯一实际 sourceRef（不同于 intentRef）、真实 observedAt（ISO UTC）、confirmed:true、phase:`dispatched`、summary 和可展示的 message，并从实际派工证据生成唯一不含私人会话 ID 的 executionRef。Progress/Completed/Failed 记录使用同一 workId、executionRef、各自真实时间和稳定 receiptId/sourceRef，绝不以计划/任务名称代替真实回执。派发前实际失败可如实记录失败（无 executionRef）；不制造一个已工作的角色。独立 review 完成时传真实 verdict（pass/revise/fail）。

用户实际任务的工作移交通过已应用的事件写入项目/角色/进度与历史。某个子工作的完成并不自动完成父任务。普通对话不创建 task/project/role-work 记录。程序只读取可展示的实际回执，不将私人原生对话 ID 或系统信息进入工作台。

如果已记录 receipt 的投影因中断未完成，用完全相同字段重试，或调用 `bridge_recover_agent_receipt`（仅 binding、requestId、claimId、receiptId）。它只核对并补齐已存本机回执，不会执行任何原生任务、重发消息或续租老 HOLD。重复回执返回相同结果；同 ID 不同正文、证据冲突和非法绑定应停止并核实。

## 4. 真实交付、独立验收和用户审核

实际工作完成回执有效后，用户需要交付时调用 `bridge_submit_local_report`，参数：

- 当前 binding、requestId、claimId、真实已应用的 workId、receiptId。
- revision（首版 1）、title、summary、body。body 必须等于该实际完成回执的可展示文字；不可替换、捏造或引用虚假的 ChatGPT 消息 ID。
- 若用户拒绝上版后真实执行修改，另建真实修订工作（revisesWorkId），再提交新 revision 与 previousReviewId。

需要用户决定时调用 `bridge_request_local_review`，带相同 binding/claim、实际 reportId、revision、expectedContentHash、title、decision、scope（可选 expiresAt）。它只生成本地明确审核请求。用户通过界面查看原报告及具体范围，亲自批准或拒绝；决定同时核对实际 request_hash、revision 及 receipt。Root 可使用 `bridge_read_local_review_decision`（binding/claim、reviewId）读取该决定。严禁替用户确认、又用旧批准处理新修订或将本地审核作为原生安全批准。

用户拒绝后，root 需真修改并用新的实际执行/完成回执提交新修订、请用户再次审核。需要审核的具体版本未通过时不得汇总为完成。独立 reviewer 必须有不同的实际执行者别名及 executionRef；有修订时应验最新实际工作，不能用旧版验收证明替代。

## 5. Root 汇总与最后回执

只有真实子工作全部结束或已确认失败、所有必要的独立复核与本地审核完成后，root 才能调用 `bridge_complete_agent_request`。参数为当前 binding/claim、新稳定 receiptId、唯一 sourceRef、真实 observedAt、confirmed:true，result:`completed` 或 `failed`，reply（实际要回传用户的文本）、summary、acceptedWorkIds（完成结果对应的真实工作和独立验收）。如果是 Task 模式，明确实际父任务的 `taskState` 为 complete/failed/in_progress；普通 Chat 则不传 taskState。不把部分子工作结束视为整项任务完成。无法执行时可记录有证据的真实失败，不虚构派发或结果。

用户可以在工作台同一角色 Chat 读取原请求和实际回执，在任务/项目/交付/待审核中查看对应真实工作。刷新和正常重启不会重复记账或自动重新执行。始终分开汇报：本机桥接是否验证、root 是否实际处理、各角色是否真的派工/返回、官方 ChatGPT 文本授权是否实际通过、是否有 HOLD 或独立验收未完成。

## 6. 用户的模型偏好与实际派发

只有当前已配对 root 能通过 `bridge_report_role_capabilities` 回报在自己的实际运行环境中已经确认支持的角色模型/思考强度组合。参数为 current `workspaceId`、`bindingEpoch`、`roleKey`、无秘密且真实唯一的 `sourceRef`、ISO UTC `observedAt`、`confirmed:true`、`models:[{name,efforts:[…]}]`。不猜测提供商型号，只有证据确实支持默认项时才使用 null。能力报告最多一小时有效，不代表身份或在线状态。用户在「团队群聊」的角色「模型设置」点击「保存偏好」；仅新的真实 `bridge_create_dispatch_intent`（普通 Chat 和任务均适用）冻结该角色当时的 `work.requestedPreference`。真正调用代理前核对能力、偏好状态及派发权限；不支持或无法使用时保持 HOLD 或如实返回失败，不偷偷替换。实际可证实的分派配置通过 `bridge_record_work_receipt` 的 `executionConfig` 回报（`source_kind:'confirmed_dispatch'`,`confirmed:true`,`model_selection:'explicit'|'inherited'|'unknown'`,`model_name`,`reasoning_effort`，实际无法确认时相应值为 null）。requested 与 confirmed 分开，不用预设替代实际观测。

TVA 时间线是这些实际任务和应用后的事件的只读投影。普通无任务 Chat 不生成项目分支；派工意图不是已执行，真实未完成工作不显示已合并。只有实际汇总接受的工作才产生合并。
