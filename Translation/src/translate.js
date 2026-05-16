// PopClip Translate — translate.js
//
// PopClip loads this file as a script and wraps it in an async arrow
// function. So: no module exports, no top-level function wrapper.
// Inputs come from the global `popclip` object:
//   popclip.input.text    — selected text
//   popclip.options.xxx   — option values from Config.json
// Display results via popclip.showText / popclip.copyText.

const axios = require("axios");

const TIMEOUT_MS = 15000;
const DEFAULT_MAX_TOKENS = 2000;

const HTTP_ERROR = {
  401: "❌ API Key 无效，请在插件设置中重新填写",
  429: "⏳ API 调用超限，请稍后重试",
  400: "❌ 模型名称有误，请检查配置",
  404: "❌ 模型名称有误，请检查配置",
};

const opts = popclip.options;
const text = (popclip.input.text || "").trim();

if (!text) {
  // nothing selected — silently no-op
} else if (!opts.apiKey) {
  popclip.showText("⚠️ 请先在插件设置中填写 API Key");
} else {
  const systemPrompt = (opts.systemPrompt || "").replace(
    /\{targetLang\}/g,
    opts.targetLang || "简体中文",
  );

  try {
    const response = await axios.post(
      opts.apiUrl,
      {
        model: opts.model,
        max_tokens: parseInt(opts.maxTokens, 10) || DEFAULT_MAX_TOKENS,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: text },
        ],
      },
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${opts.apiKey}`,
        },
        timeout: TIMEOUT_MS,
      },
    );

    const result = response.data?.choices?.[0]?.message?.content?.trim();
    if (!result) {
      popclip.showText("⚠️ 翻译结果为空");
    } else {
      popclip.showText(result);
      popclip.copyText(result);
    }
  } catch (e) {
    if (e.code === "ECONNABORTED") {
      popclip.showText("⏱ 请求超时（15s），请检查网络");
    } else if (e.response) {
      popclip.showText(
        HTTP_ERROR[e.response.status] || `❌ 请求失败 (HTTP ${e.response.status})`,
      );
    } else {
      popclip.showText(`❌ 网络请求失败：${e.message || "未知错误"}`);
    }
  }
}
