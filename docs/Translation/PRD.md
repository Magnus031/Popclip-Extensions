# PopClip Translate Extension — 产品需求文档

**类型**：个人工具 / macOS PopClip 插件  
**版本**：v1.0  
**状态**：草稿  
**开发者**：Magnus  

---

## 目录

1. [项目背景与动机](#1-项目背景与动机)
2. [产品目标](#2-产品目标)
3. [目标用户与使用场景](#3-目标用户与使用场景)
4. [功能需求](#4-功能需求)
5. [技术实现方案](#5-技术实现方案)
6. [开发计划与里程碑](#6-开发计划与里程碑)
7. [安装与使用指南](#7-安装与使用指南)
8. [附录](#8-附录)

---

## 1. 项目背景与动机

### 1.1 问题来源

在 macOS 日常使用中，频繁需要对网页、PDF、代码注释等英文内容进行快速翻译。现有方案存在以下问题：

- **Bob**：提供 PopClip 联动的划词翻译功能，但需要 58 元买断，功能冗余（OCR、多词典、截图翻译等），用户实际只需其中的划词翻译一项
- **系统自带翻译**：不支持自定义模型，质量不稳定
- **浏览器插件**：需要切换焦点，打断阅读心流
- **直接粘贴到 ChatGPT/Claude Web**：操作路径过长，效率低

### 1.2 解决思路

PopClip 是 macOS 上成熟的划词增强工具，支持以 `.popclipextz` 格式打包的自定义插件，插件内可运行 JavaScript 并发起网络请求。因此完全可以自行开发一个轻量插件：

- 在任意应用中划选文字 → 弹出翻译按钮 → 一键调用 LLM API → 展示翻译结果
- API Endpoint、API Key、模型名称等参数均可在 PopClip 设置界面中配置，无需修改代码
- 插件体积极小（两个文件），无任何第三方依赖，完全本地运行

### 1.3 与 Bob 的对比定位

| 维度 | Bob PopClip Extension | 本项目 |
|---|---|---|
| 价格 | 58 元买断 | 免费（自行开发） |
| 功能范围 | 完整翻译工具套件 | 仅划词翻译，专注核心需求 |
| 自定义 API | 支持，配置路径较深 | 原生支持，设置界面直接填写 |
| 模型支持 | 固定集成服务商 | 任意 OpenAI 兼容接口 |
| 维护依赖 | 依赖第三方维护 | 完全自主可控 |

---

## 2. 产品目标

### 2.1 核心目标

- 在 macOS 任意应用（Chrome、Safari、PDF Viewer、Terminal、VS Code 等）中，通过划词 + 单击即可完成翻译
- 翻译结果以气泡形式就近展示，不打断当前操作上下文
- 用户可在 PopClip 设置界面配置任意兼容 OpenAI Chat Completions 协议的 API（OpenAI、DeepSeek、Qwen、本地 Ollama 等）

### 2.2 非目标（Out of Scope）

- 不提供 OCR 截图翻译
- 不支持多语言自动检测切换（初版固定中文输出）
- 不提供翻译历史记录
- 不做词典释义、音标等字典功能
- 不提供 Windows / Linux 支持

### 2.3 成功指标

| 指标 | 目标值 | 备注 |
|---|---|---|
| 从划词到结果展示的延迟 | ≤ 2 秒（网络正常） | 不含 LLM 首 token 延迟 |
| 安装步骤数 | ≤ 3 步 | 下载 → 双击安装 → 填写 API Key |
| 插件包体积 | < 10 KB | 纯文本文件 |
| 支持的 API 类型 | 所有 OpenAI 兼容接口 | 含本地 Ollama |

---

## 3. 目标用户与使用场景

### 3.1 目标用户

主要用户即开发者本人，同时适合所有满足以下条件的 macOS 用户：

- 已购买并安装 PopClip（App Store，约 ¥30）
- 已持有 OpenAI、DeepSeek、Qwen 等 LLM 服务的 API Key，或在本地运行 Ollama
- 有高频英文内容阅读需求（技术文档、论文、英文新闻等）

### 3.2 核心使用场景

#### 场景 A：浏览器中阅读英文技术文档

1. 在 Chrome 中阅读 Linux Kernel 文档，遇到不熟悉的段落
2. 用鼠标拖选该段落（或双击选词）
3. PopClip 工具栏弹出，用户点击「翻译」图标
4. 插件调用配置好的 DeepSeek API，约 1~2 秒后气泡展示中文翻译
5. 用户阅读翻译结果后继续，无需切换窗口或应用

#### 场景 B：PDF 阅读器中翻译论文

1. 在 Preview.app 或 Skim 中阅读英文论文
2. 划选 Abstract 中的一段
3. 点击翻译按钮，气泡展示翻译结果
4. 不影响当前 PDF 阅读视图

#### 场景 C：翻译代码注释

1. 在 VS Code 中阅读开源项目，遇到英文注释块
2. 三击选中整行注释，触发 PopClip
3. 点击翻译，气泡展示中文含义

---

## 4. 功能需求

### 4.1 用户配置项（Options）

以下配置项在 PopClip → 插件设置界面中展示，用户无需编辑代码：

| 配置项标识 | 显示名称 | 类型 | 默认值 | 说明 |
|---|---|---|---|---|
| `apiUrl` | API Endpoint URL | string | `https://api.openai.com/v1/chat/completions` | LLM 服务地址 |
| `apiKey` | API Key | string（secure） | 无 | 存储于 macOS Keychain，界面显示为密码框 |
| `model` | Model Name | string | `gpt-4o-mini` | 模型标识符 |
| `systemPrompt` | System Prompt | string | 见 4.4 | 翻译指令，高级用户可自定义 |
| `targetLang` | 目标语言 | string | `简体中文` | 翻译输出语言 |

### 4.2 翻译动作（Action）

- **触发条件**：用户在任意应用中选中文字后，PopClip 工具栏中显示翻译图标
- **执行流程**：插件读取 `input.text`，结合配置项构造 API 请求，请求完成后调用 `popclip.showText()` 在气泡中展示翻译结果
- **异常行为**：请求失败或 API 返回错误时，展示友好错误提示，不崩溃

### 4.3 API 请求规范

遵循 OpenAI Chat Completions 协议（`POST /v1/chat/completions`）：

```json
{
  "model": "<用户配置>",
  "max_tokens": 1000,
  "messages": [
    { "role": "system", "content": "<systemPrompt>" },
    { "role": "user",   "content": "<选中文本>" }
  ]
}
```

响应解析路径：`data.choices[0].message.content`

### 4.4 默认 System Prompt

```
将以下内容翻译为简体中文。只输出译文，不要解释，不要重复原文。
```

当用户自定义 System Prompt 时，完整替换默认值。

### 4.5 错误处理

| 错误类型 | 处理方式 |
|---|---|
| 网络请求失败（超时/DNS） | 气泡展示：「网络请求失败，请检查网络连接」 |
| API Key 无效（401） | 气泡展示：「API Key 无效，请在插件设置中重新填写」 |
| 模型不存在（400/404） | 气泡展示：「模型名称有误，请检查配置」 |
| API 限额用尽（429） | 气泡展示：「API 调用超限，请稍后重试」 |
| 返回内容为空 | 气泡展示：「翻译结果为空」 |

---

## 5. 技术实现方案

### 5.1 文件结构

```
PopClipTranslate.popclipext/
├── Config.json      # 插件声明、配置项定义、Action 注册
└── translate.js     # 翻译逻辑（JavaScript）
```

- **开发阶段**：直接双击 `.popclipext` 文件夹即可在 PopClip 中加载，修改代码后重新双击刷新
- **发布阶段**：`zip -r PopClipTranslate.popclipextz PopClipTranslate.popclipext`，双击即可分发安装

### 5.2 Config.json

```json
{
  "name": "Translate",
  "identifier": "com.magnus.popclip-translate",
  "description": "Translate selected text via custom LLM API",
  "popclipVersion": 4151,
  "entitlements": ["network"],
  "options": [
    {
      "identifier": "apiUrl",
      "label": "API Endpoint URL",
      "type": "string",
      "defaultValue": "https://api.openai.com/v1/chat/completions"
    },
    {
      "identifier": "apiKey",
      "label": "API Key",
      "type": "string",
      "secure": true
    },
    {
      "identifier": "model",
      "label": "Model Name",
      "type": "string",
      "defaultValue": "gpt-4o-mini"
    },
    {
      "identifier": "systemPrompt",
      "label": "System Prompt",
      "type": "string",
      "defaultValue": "将以下内容翻译为简体中文。只输出译文，不要解释，不要重复原文。"
    }
  ],
  "actions": [
    {
      "title": "Translate",
      "icon": "symbol:character.bubble",
      "javascript file": "translate.js"
    }
  ]
}
```

### 5.3 translate.js

```javascript
const translate = async (input, options) => {
  const text = input.text.trim();
  if (!text) return;

  let result;
  try {
    const response = await fetch(options.apiUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${options.apiKey}`
      },
      body: JSON.stringify({
        model: options.model,
        max_tokens: 1000,
        messages: [
          { role: "system", content: options.systemPrompt },
          { role: "user",   content: text }
        ]
      })
    });

    if (response.status === 401) { popclip.showText("❌ API Key 无效，请在插件设置中重新填写"); return; }
    if (response.status === 429) { popclip.showText("⏳ API 调用超限，请稍后重试"); return; }
    if (response.status === 404 || response.status === 400) { popclip.showText("❌ 模型名称有误，请检查配置"); return; }

    const data = await response.json();
    result = data?.choices?.[0]?.message?.content?.trim();

    if (!result) { popclip.showText("⚠️ 翻译结果为空"); return; }

  } catch (e) {
    popclip.showText("❌ 网络请求失败，请检查网络连接");
    return;
  }

  popclip.showText(result);
};

exports.actions = [{ code: translate }];
```

### 5.4 JS 执行环境说明

| 特性 | 说明 |
|---|---|
| 运行时 | PopClip 内置 JavaScriptCore，支持 async/await |
| 网络 | 内置 `fetch` API，无需 Node.js 或任何 npm 包 |
| 选中文本 | 通过 `input.text` 访问 |
| 用户配置 | 通过 `options.xxx` 访问；`secure` 字段由 Keychain 自动注入 |
| 展示结果 | `popclip.showText(string)` 弹出气泡 |
| 替换原文模式 | 如需替换选中文字，改用 `popclip.pasteText(result)` |

### 5.5 兼容的 API 接入示例

| LLM 服务 | API URL |
|---|---|
| OpenAI | `https://api.openai.com/v1/chat/completions` |
| DeepSeek | `https://api.deepseek.com/v1/chat/completions` |
| Qwen（阿里云） | `https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions` |
| 本地 Ollama | `http://localhost:11434/v1/chat/completions` |
| 自建代理 | `https://your-proxy.example.com/v1/chat/completions` |

---

## 6. 开发计划与里程碑

### 6.1 迭代规划

| 阶段 | 内容 | 预计工时 |
|---|---|---|
| v1.0 MVP | 核心翻译功能 + 基础配置（URL / Key / Model / SystemPrompt） | 1~2 小时 |
| v1.1 | 错误处理完善 + 5 秒请求超时控制 | 30 分钟 |
| v1.2 | 增加「替换原文」模式选项（`pasteText`） | 20 分钟 |
| v2.0（可选） | 流式输出支持（SSE），提升长文本体验 | 待评估 |

### 6.2 MVP 验收标准

- [ ] 在 Chrome 页面中划选英文段落，点击插件图标，气泡正确展示中文翻译
- [ ] 在 PopClip 插件设置中修改 API URL 后，下次翻译使用新地址
- [ ] API Key 字段在设置界面以密码形式掩码显示
- [ ] 网络断开时，插件展示错误提示而非崩溃
- [ ] 插件在 PopClip 重启后仍保留所有配置

---

## 7. 安装与使用指南

### 7.1 前置条件

1. macOS 系统，已安装 PopClip（App Store 购买，约 ¥30）
2. 持有至少一个兼容 OpenAI 协议的 LLM API Key

### 7.2 安装步骤

1. 克隆或下载插件源码，得到 `PopClipTranslate.popclipext/` 文件夹
2. 双击该文件夹，PopClip 弹出安装确认对话框，点击「安装」
3. 打开 PopClip 菜单栏图标 → 插件列表 → Translate → 点击齿轮图标进入设置
4. 填写 API Endpoint URL、API Key、Model Name，保存
5. 在任意应用中划选文字，点击 PopClip 工具栏中的翻译图标，完成

### 7.3 配置示例

**DeepSeek（推荐，性价比高）：**
```
API URL   : https://api.deepseek.com/v1/chat/completions
API Key   : sk-xxxxxxxxxxxxxxxxxxxx（在 platform.deepseek.com 获取）
Model     : deepseek-chat
```

**本地 Ollama（离线使用）：**
```
API URL   : http://localhost:11434/v1/chat/completions
API Key   : ollama（任意字符串即可）
Model     : qwen2.5:7b（或其他已 pull 的模型）
```

---

## 8. 附录

### 8.1 参考资料

- [PopClip Extensions Developer Reference](https://www.popclip.app/dev/)
- [PopClip JavaScript Actions 文档](https://www.popclip.app/dev/js-environment)
- [OpenAI Chat Completions API Reference](https://platform.openai.com/docs/api-reference/chat)

### 8.2 术语表

| 术语 | 说明 |
|---|---|
| PopClip | macOS 划词增强工具，选中文字后弹出操作工具栏 |
| `.popclipext` | PopClip 插件的源码目录格式，开发阶段直接使用 |
| `.popclipextz` | PopClip 插件的发布打包格式（zip 压缩后改扩展名） |
| Chat Completions | OpenAI 定义的对话式 LLM 调用协议，已成为行业标准接口 |
| `popclip.showText()` | PopClip JS API，以气泡形式在选区附近展示文本 |
| `input.text` | PopClip JS 环境变量，包含用户当前选中的文本内容 |
| `secure: true` | Config.json 配置项属性，使该字段存入 macOS Keychain |