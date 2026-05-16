# PopClip Translate — Feature Specification (v1.0)

**配套视觉方向**：Variation B · Warm Crafted（陶土橙强调，米白珍珠材质）
**配套 Demo**：见 `Demo.html`
**作者**：Magnus
**最后更新**：2026-05-16

---

## 1. 这份文档是什么

把已经在 Demo 里确定下来的视觉/交互决策，沉淀成一份可执行的功能规格。`PRD.md` 描述「要做什么、为什么」，本文档描述「做出来长什么样、怎么交互、用什么参数」。后续如果改设计或扩功能，先改本文档再改代码。

---

## 2. 文件构成与部署

```
PopClipTranslate.popclipext/    ← 真正的插件，整个目录就是一个包
├── Config.json                 ← 声明、配置项定义、Action 注册
└── translate.js                ← 翻译逻辑（JavaScriptCore 运行）

Demo.html                       ← 视觉演示用，不参与发布
desktop-scene.jsx
settings-panel.jsx
app.jsx
design-canvas.jsx
feature.md                      ← 本文档
PRD.md
```

### 2.1 开发环境

- macOS（PopClip 只支持 macOS）
- 任意文本编辑器（VS Code / nvim 都行）
- 不需要任何编译、打包、依赖管理工具

### 2.2 本地安装

1. 双击 `PopClipTranslate.popclipext/` 文件夹 → PopClip 弹安装确认
2. PopClip 菜单 → Extensions → Translate → 齿轮 → 填 API Key
3. 任意应用划词 → 工具栏出现 → 点 Translate

修改 `translate.js` 后**重新双击文件夹**即可热加载。

### 2.3 发布打包

```bash
cd PopClipTranslate.popclipext/..
zip -r PopClipTranslate.popclipextz PopClipTranslate.popclipext
# 把 .popclipextz 分发给别人，双击即可安装
```

### 2.4 关于「服务器」

**插件本体不需要任何服务器** —— 代码全跑在用户的 Mac 上。

只有 LLM 推理需要远端：
- **常规路径**：用 DeepSeek / OpenAI / Qwen 的官方 API，配置好 URL + Key 即完事
- **自建路径**（可选）：Linux 服务器跑 Ollama / vLLM，插件 `apiUrl` 指向你那台机器的 `:11434/v1/chat/completions`。此时需要保证 Mac 能通过公网或内网访问该端口（注意 firewall + TLS）

---

## 3. 视觉规范（Variation B · Warm Crafted）

### 3.1 设计意图

PopClip 自带的「插件应该看起来像 macOS 的一部分」是一种保守选择。Variation B 反其道而行：**给这个个人工具一点工匠味道**，让翻译气泡读起来像「Magnus 做的东西」而不是「另一个系统弹窗」。配色保留 macOS 的中性感，但用单一陶土橙强调色 + 米白珍珠材质把它从系统 UI 里轻轻拎出来。

### 3.2 颜色

| Token | 值 | 用途 |
|---|---|---|
| `--accent` | `#c96442` | 强调色：气泡左边竖线、Loading 圆点、设置面板 Done 按钮、translate 图标 focus 态 |
| `--accent-soft` | `rgba(201, 100, 66, 0.12)` | translate 图标 hover/focus 背景 |
| `--toolbar-bg` | `linear-gradient(180deg, #fbf6f1 0%, #f3eae0 100%)` | 工具栏珍珠材质 |
| `--toolbar-border` | `rgba(91, 52, 40, 0.18)` | 工具栏 0.5px 边框 |
| `--bubble-bg` | `#fdf8f2` | 气泡米白底 |
| `--bubble-fg` | `#2a1a12` | 气泡文字 |
| `--bubble-border` | `rgba(91, 52, 40, 0.12)` | 气泡描边 |
| `--error` | `#e15554` | 错误图标 |

> 不引入第二个强调色。所有强调统一陶土橙；错误红只用在错误图标本身。

### 3.3 字体

| 语言 | 字体栈 |
|---|---|
| 拉丁 | `-apple-system, BlinkMacSystemFont, "SF Pro Text", system-ui, sans-serif` |
| 中文（译文/错误文案） | `"PingFang SC", "Hiragino Sans GB", -apple-system, system-ui, sans-serif` |
| 等宽（设置面板里的 URL/Model） | `"SF Mono", "JetBrains Mono", ui-monospace, monospace` |

PopClip 的 `showText` 本身不允许富文本，所以**字体规范只对设置面板有效**；气泡里的字体由系统决定，但 macOS 默认就能 fallback 到 PingFang SC，OK。

### 3.4 工具栏（PopClip toolbar）

```
┌─────────────────────────────────┐
│  📋   🔍   📖   🌐*   ↗        │   高度 32px，圆角 9px
└────────────────▼────────────────┘   下方 10×10 旋转 45° 小三角
```

- 横向 inline-flex，每个图标 32×32px
- 图标间 0.5px 灰色分隔线
- `translate` 图标是当前 focus 态：背景 `--accent-soft`，描边色 `--accent`
- 其余图标描边色 `#3a2a22`（深棕黑，比纯黑柔和）
- 投影：`0 8px 24px rgba(40, 20, 10, 0.25), 0 1px 0 rgba(255, 255, 255, 0.7) inset`
- 出现动画：0.18s ease-out，`opacity 0→1` + `translateY 4→0` + `scale 0.96→1`

> 注意：上面是 Demo 里的样子，实际上 **PopClip 工具栏的视觉由 PopClip App 本身控制**，我们只能提供 `symbol:character.bubble` 系统图标和图标颜色（深色模式自动反相）。因此 3.4 严格来说是 Demo 的视觉，真插件继承宿主样式。

### 3.5 结果气泡

```
┌╔═══════════════════════════════════╗   ╔═══ 是 3px 陶土橙竖条
│║  当 slab 缓存收到一个分配请求时，    ║   左 padding 14px
│║  它会从已有的 slab 中切出下一个空闲  ║   字号 15px / 行高 1.55
│║  对象……                          ║
└╚═══════════════════════════════════╝
                ▼                       下方 12×12 旋转 45° 小三角
```

- 最大宽 380px，最小 240px
- 内边距 `14px 16px`，左边因竖条额外 `padding-left: 14px`
- 圆角 10px，0.5px 边框
- 投影：`0 14px 40px rgba(0, 0, 0, 0.22), 0 2px 6px rgba(0, 0, 0, 0.12)`

> 同样：**这是 Demo 的设计**。`popclip.showText()` 实际渲染由 PopClip 控制，我们没有自定义气泡样式的入口。如果未来 PopClip 开放 HTML rendering，可以把这套样式真正落地。

### 3.6 加载态

- 三个 7×7 圆点，横排，间距 6px
- 颜色 `--accent`，初始 opacity 0.4
- 1.2s 循环呼吸，每个圆点错开 0.18s
- 实际插件里**不展示加载态** —— 因为 `popclip.showText` 是单次调用，请求期间 UI 完全静默。这条规范保留给「未来如果切到 HTML/streaming 渲染」用。

### 3.7 错误态

- 16×16 红色实心圆 + 白色感叹号
- 文案在右侧，与图标顶部对齐
- 全部错误文案参见 §5

### 3.8 设置面板

- 460×Auto 圆角 11px 卡片
- 顶部 38px 标题栏（macOS 风格三个交通灯）
- 头部：44×44 圆角 10px 应用图标（陶土橙渐变） + 标题「Translate」+ 副标「by Magnus · v1.0」
- 表单字段顺序固定：API URL → API Key → Model → Target Language → System Prompt
- 字段间距 14px
- 底部：连接状态指示（绿点 + 测试延迟）+ Reset 按钮 + Done 按钮（陶土橙实心）

> 同样的 caveat：真插件的设置 UI 由 PopClip 自动生成，**我们只能控制字段顺序和 label 文案**。本节是 Demo 的视觉，不强制对应真实 UI。

---

## 4. 配置项规范

| identifier | label | type | secure | default |
|---|---|---|---|---|
| `apiUrl` | API Endpoint URL | string | — | `https://api.deepseek.com/v1/chat/completions` |
| `apiKey` | API Key | string | ✅ | （空） |
| `model` | Model Name | string | — | `deepseek-chat` |
| `targetLang` | Target Language | string | — | `简体中文` |
| `systemPrompt` | System Prompt | string | — | `将以下内容翻译为简体中文。只输出译文，不要解释，不要重复原文。` |

> 默认值改用 DeepSeek（不再是 OpenAI），原因：DeepSeek 性价比高 + 国内可直连 + 是 Magnus 本人最可能用的。OpenAI 用户改一次 URL 即可。

---

## 5. 错误处理矩阵

| HTTP / 异常 | 气泡文案 | 触发条件 |
|---|---|---|
| 401 | `❌ API Key 无效，请在插件设置中重新填写` | Key 错或失效 |
| 429 | `⏳ API 调用超限，请稍后重试` | 频控/额度 |
| 400, 404 | `❌ 模型名称有误，请检查配置` | model 拼错或服务不支持 |
| 其他 4xx/5xx | `❌ 请求失败 (HTTP {status})` | 兜底 |
| AbortError | `⏱ 请求超时（15s），请检查网络` | 超时 |
| 其他 catch | `❌ 网络请求失败，请检查网络连接` | DNS / TLS / 连接拒绝 |
| 响应解析为空 | `⚠️ 翻译结果为空` | `choices[0].message.content` 为空或缺失 |
| `apiKey` 未配置 | `⚠️ 请先在插件设置中填写 API Key` | 安装后未做配置就触发 |

---

## 6. API 请求规范

```
POST {apiUrl}
Authorization: Bearer {apiKey}
Content-Type: application/json

{
  "model": "{model}",
  "max_tokens": 1000,
  "messages": [
    { "role": "system", "content": "{systemPrompt}" },
    { "role": "user",   "content": "{selected text}" }
  ]
}
```

响应解析：`data.choices[0].message.content`，trim 后直接 `popclip.showText()`。

请求超时：**15 秒**（AbortController）。

---

## 7. 验收清单（MVP）

- [ ] 双击 `.popclipext` 安装成功，工具栏出现 Translate 按钮
- [ ] 设置面板出现 5 个字段，顺序与 §4 一致
- [ ] API Key 字段以密码框形式显示
- [ ] 在浏览器划选英文段落，点 Translate，1.5s 内出现中文译文
- [ ] 断网时点 Translate，气泡显示「网络请求失败」而不是崩溃
- [ ] Key 留空时点 Translate，气泡提示「请先填写 API Key」
- [ ] 把 Key 改成乱码，气泡显示「API Key 无效」
- [ ] PopClip 重启后所有配置仍在

---

## 8. 不做（再次确认）

- 不做 OCR / 截图翻译
- 不做翻译历史
- 不做词典释义、音标
- 不做语言自动检测（v1.0 固定 §4 里的 `targetLang`）
- 不做流式（PopClip API 不支持流式渲染）
- 不做 Windows / Linux 移植（PopClip 限定 macOS）

---

## 9. 后续路线（非承诺）

| 版本 | 内容 |
|---|---|
| v1.1 | 现在的 15s 超时改成可配置；增加「Replace selection」second action（用 `pasteText`） |
| v1.2 | 切换 system prompt 的预设下拉：翻译 / 改写 / 解释术语 |
| v2.0 | 如果 PopClip 后续开放 HTML 渲染，把 §3 的视觉规范真正落地 |
