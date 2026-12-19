# dsh-dma-master — 技术说明

版本：1.1.0（在 1.0.0 的设置面板与自动随行之上，增加输入框旁的创意入口）。

## 入口

- Bundle：`cordis.patch.yml` 插一条 `id: dma-master` / `name: dsh-dma-master`。
- 宿主入口：`index.js`，导出 `name`、`Config`、`apply`。
- 浏览器入口：`client.js`，`window.__ModuleLoader__.load({ id: 'dsh-dma-master', factory(require) { … } })`。只用 `require('react')`，不静态导入其他包。注册了主区域、左栏入口与输入区插槽三处界面。

## 宿主端

### 配置

`Config` 是 Schemastery `z.object({...}).volatile()`。键：`enabled`、`discipline`、`taste`、`tone`、`pace`、`audience`、`tasteWords`、`redLines`。`enabled` 默认 `true`；`taste` 默认 `quiet`；`tone` 默认 `friend`；`pace` 默认 `balanced`。

### RPC

唯一路由：`dma-master.store`，挂在 `/api` 上。客户端调用：

```js
const result = await connection.rpc.call('/api', 'dma-master.store', { action: 'state' })
if (!result.ok) throw new Error(result.error?.message || '调用失败')
return result.value
```

宿主用 `connection.fetch.register(route)` 注册。请求信封是 `{ type: 'client-request', rpcId, method: 'dma-master.store', payload }`；响应信封是 `{ type: 'server-response', rpcId, result: { ok: true, value } }` 或 `{ ok: false, error: { code, message } }`。路由自己做 `content-type`、`origin`/`host` 和 `POST` 校验。

动作：

- `state`：返回 `{ state, options, prompt, knowledge }`。
- `save`：局部 patch，校验后经 `settings.mutate(ns, [{ op: 'set', ... }])` 写回；返回最新 state/options/prompt。
- `reset`：恢复默认口味偏好并保留当前 `enabled` 开关状态，返回最新结果。

### 提示词

启用时，`ctx.effect(() => ctx.systemPrompt.section({ name: 'dma-master', order: 24, text: buildPrompt(...) }))` 注册一段提示词。`text` 每轮重新计算，所以改设置后下一轮就生效。关闭时 `text` 为空字符串。

提示词只约束“判断与表达方式”，不新增模型工具；它要求模型：先复述用户的真实问题；用大白话；术语带括号解释；空泛词必须拆开；2–3 条方案各写“具体改什么／观众感受／代价”；最后留一句“所以你现在只需要做的一件事是……”。同时引用随包的 `knowledge/SKILL.md` 与 7 个参考库。

## 浏览器端

### 插槽

- `ctx.slots.register({ name: 'main', key: 'dma-master' }, …)`：主区域面板；点击 `sidebar.panellist` 里的 id 会切过来。
- `ctx.slots.register({ name: 'sidebar.panellist', id: 'dma-master', order: 1.4, label: 'DMA 视觉军师' }, NavMark)`：左栏条目。
- `ctx.slots.register({ name: 'conversation.input.left', id: 'dma-creative', order: 20 }, CreativeMenu)`：输入框下方工具行左侧的「✦ 军师帮我想」菜单。插槽是 list、session 作用域，只有该插槽存在时才注册。三个注册都包在 `ctx.slots.inject(slotName, () => …)` 里，等对应插槽出现再注册。

### 输入区创意菜单

- 组件 props：`sessionId`、`useInput`、`inputActions`。`useInput` 读输入状态；当前依赖 `draft`、`attachmentIds` 和 `phase`。不读取或修改 DSH 的 DOM。
- 按钮常驻在输入框下方工具行，`aria-label="打开军师创意菜单"`、`aria-expanded` 表明开合，`aria-haspopup="menu"`。菜单用 `role="menu"` / `menuitem`，打开后聚焦第一项；支持上下方向键、Home/End、Enter/空格选择、Esc 与点击外部关闭。窄屏时菜单限制高度并可滚动。
- 五个选项集中在 `CREATIVE_ITEMS`：`idea`（创意点）、`how`（我该怎么办）、`notes`（我有一些想法）、`advice`（建议）、`prompt`（提示词）。每项有短标题、说明和一段要追加的中文指令；指令要求先接住用户的话，再按其领域给可执行的回答。
- 激活时先关菜单并加同步锁，防止连点。当前输入框已有文字则保留，把指令用两个换行接在后面；没有文字就只发指令。用 `inputActions.setDraft(next)` 写入，约 90ms 后 `inputActions.submit()`。附件不删除；`submit` 自身读取最新输入投影，默认以排队方式发送，所以 DSH 正在执行时显示为排队消息，该轮结束后 DSH 自动把它作为新 turn 连同附件发给模型。若当前 `phase` 不是 `plain` 或界面处于忙碌态，按钮置灰，不触发输入动作。
- 写入后若 `submit` 抛错，菜单下方显示一行可读错误并解除锁；组件卸载会清掉计时器与键盘/指针监听，不会向已卸载会话发送。
- 菜单抬头按当前 `useInput().attachmentIds.length` 显示“已经带上你上传的 N 份内容…”或“还没看到图片或文件…”。它不解析附件内容，真正理解附件的是随后收到消息的 DSH 对话模型。
- 这个入口不新增 RPC、不写配置，也不改变自动随行的提示词。样式只使用独立的 `.dmc-*` 类、跟随主题的 CSS 变量并带亮暗回退；不改宿主的全局样式。

### 状态

`Studio` 挂载时 `state`，拿到 settings/options/prompt/knowledge。`draft` 与已保存 `state` 分开；未保存时显示“有改动”。保存只提交与 `state` 不同的键，成功后同时更新 `state`/`draft`/`prompt`。出错时保留草稿并显示提示。

### 样式

所有颜色用 DSH 主题 token（`--dsw-alias-bg-base`、`--dsw-alias-bg-layer-1/2`、`--dsw-alias-border-l1/l2`、`--dsw-alias-brand-primary`、`--dsw-alias-label-primary/secondary` 等），并写深色回退值。不直接改宿主 DOM。响应式：窄屏时侧栏导航横排、选项列单列。用户偏好较少动效时去掉入场与过渡。

## 知识

`knowledge/SKILL.md` 与 `knowledge/references/{translation,composition,color,lighting,editing,vfx,design}.md` 从现有 `.dsh/skills/dma-master` 原样复制。参考库共 102 条，条目格式统一。它们是给模型看的判断底稿，不是给用户端的菜单。

## 验证

- 静态：`node --check index.js`、`node --check client.js`。
- 面板与随行（1.0.0 起已实测）：本机安装并启用后，左栏入口与三标签页可打开；修改观众并保存后，下一轮即看到规则里有该观众；关闭自动随行并保存后注入被撤销，提示词页显示已停用、0 字；恢复默认后口味清空、开关状态保留；重新启用后刷新，设置仍在且默认规则恢复注入。浅色主题对比度另做过一轮调整并刷新核对，主面板三页可读。
- 创意入口（1.1.0 已实测）：热更新后按钮出现在输入行；鼠标点开菜单，键盘 Esc 与外部点击可关闭。通过原生文件对话框上传输入区截图后，菜单抬头由“还没看到图片或文件”变成“已经带上你上传的 1 份内容”；点「创意点」后菜单关闭、草稿清空、排队条出现并带图片图标，完成后队列自动变成新对话 turn，模型结合所传截图用大白话给出三个方向。另用一张真实风景照片重复上传与自动回答，确认不是只对某张图硬编码。未带附件时也能打开菜单并显示无附件提示。
- 覆盖限制：五个选项共用同一激活与发送路径，端到端逐轮实点的是「创意点」；其余四项做了结构/代码检查与共用路径验证，发布前未逐项人工点击。旧版 DSH 若无 `conversation.input.left` 或主题变量不同，输入区入口/样式可能不可用。
- 维护回归：改代码后再跑 `node --check`、刷新 GUI，输入区按钮至少点开一次、带附件走完排队到回答，并复查面板保存与刷新；需回退时通过 DSH 插件管理停用或卸载。
- 安装验证边界：工程上已按 DSH bundle 约定打包；是否可被全新机器用 GitHub 一句话安装，以实际发布后的远程拉取测试为准。
