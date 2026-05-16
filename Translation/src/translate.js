// PopClip Translate — translate.js
//
// PopClip wraps this file in an async arrow function. Inputs come from
// the global `popclip` object; HTTP via the bundled axios.
//
// Display strategy: PopClip's compact bubble can't wrap text or persist
// until clicked, so we render the result as an HTML page and hand it to
// the default browser via popclip.openUrl(data:...). Bonus: full text is
// also copied to the clipboard so paste-anywhere works without the tab.

const axios = require("axios");

const TIMEOUT_MS = 30000;
const DEFAULT_MAX_TOKENS = 2000;
const DEFAULT_BUBBLE_LIMIT = 40;

const HTTP_ERROR = {
  401: "❌ API Key 无效，请在插件设置中重新填写",
  429: "⏳ API 调用超限，请稍后重试",
  400: "❌ 模型名称有误，请检查配置",
  404: "❌ 模型名称有误，请检查配置",
};

const escapeHtml = (s) =>
  String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const buildResultPage = (source, translated, targetLang) => {
  const html = `<!DOCTYPE html>
<html lang="zh">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>译文 · ${escapeHtml(targetLang)}</title>
<style>
:root { color-scheme: light dark; }
* { box-sizing: border-box; }
body {
  font: 16px/1.75 -apple-system, "PingFang SC", "Helvetica Neue", sans-serif;
  max-width: 680px;
  margin: 40px auto;
  padding: 0 28px 48px;
  color: #1a1a1a;
  background: #fafafa;
}
@media (prefers-color-scheme: dark) {
  body { color: #e8e8e8; background: #1a1a1a; }
  .src { color: #888; }
  .label { color: #888; }
  .btn { border-color: #555; }
  .btn:hover { background: rgba(255,255,255,0.08); }
}
.label {
  font-size: 11px; letter-spacing: 0.08em;
  text-transform: uppercase; color: #999;
  margin-top: 24px; margin-bottom: 8px;
}
.label:first-child { margin-top: 0; }
.src {
  white-space: pre-wrap; word-wrap: break-word;
  color: #666; font-size: 14px;
  padding-bottom: 16px;
  border-bottom: 1px solid rgba(128,128,128,0.2);
}
.out {
  white-space: pre-wrap; word-wrap: break-word;
  font-size: 17px;
}
.actions { margin-top: 28px; }
.btn {
  display: inline-block;
  padding: 7px 16px; margin-right: 8px;
  border: 1px solid #bbb; border-radius: 6px;
  background: transparent; color: inherit;
  font: inherit; font-size: 13px;
  cursor: pointer;
  transition: background 0.15s;
}
.btn:hover { background: rgba(0,0,0,0.05); }
</style>
</head>
<body>
<div class="label">原文</div>
<div class="src">${escapeHtml(source)}</div>
<div class="label">译文 · ${escapeHtml(targetLang)}</div>
<div class="out" id="out">${escapeHtml(translated)}</div>
<div class="actions">
  <button class="btn" id="copyBtn">复制译文</button>
</div>
<script>
document.getElementById('copyBtn').addEventListener('click', function() {
  const text = document.getElementById('out').innerText;
  navigator.clipboard.writeText(text).then(
    () => { this.textContent = '✓ 已复制'; },
    () => { this.textContent = '⚠ 复制失败，请手动选中'; },
  );
});
</script>
</body>
</html>`;
  return "data:text/html;charset=utf-8," + encodeURIComponent(html);
};

const opts = popclip.options;
const text = (popclip.input.text || "").trim();
const targetLang = opts.targetLang || "简体中文";

if (!text) {
  // nothing selected — silently no-op
} else if (!opts.apiKey) {
  popclip.showText("⚠️ 请先在插件设置中填写 API Key");
} else {
  popclip.showText("⏳ 翻译中...");

  const systemPrompt = (opts.systemPrompt || "").replace(
    /\{targetLang\}/g,
    targetLang,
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
      popclip.copyText(result);
      // 0 is a valid setting ("always use browser"), so use Number.isFinite
      // rather than `|| DEFAULT` to avoid silently converting 0 → 40.
      const parsedLimit = parseInt(opts.bubbleLimit, 10);
      const limit = Number.isFinite(parsedLimit) ? parsedLimit : DEFAULT_BUBBLE_LIMIT;
      if (result.length <= limit) {
        popclip.showText(result);
      } else {
        popclip.showText("✓ 已在浏览器打开");
        // macOS has no system handler for `data:` URLs, so we route the page
        // to a specific browser by bundle id.
        popclip.openUrl(buildResultPage(text, result, targetLang), {
          app: "com.google.Chrome",
        });
      }
    }
  } catch (e) {
    if (e.code === "ECONNABORTED") {
      popclip.showText("⏱ 请求超时，请检查网络");
    } else if (e.response) {
      popclip.showText(
        HTTP_ERROR[e.response.status] || `❌ 请求失败 (HTTP ${e.response.status})`,
      );
    } else {
      popclip.showText(`❌ 网络请求失败：${e.message || "未知错误"}`);
    }
  }
}
