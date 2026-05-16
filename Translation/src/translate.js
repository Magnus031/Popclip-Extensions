// PopClip Translate — translate.js
// Runs inside PopClip's JavaScriptCore. `popclip`, `input`, `options` are
// injected by the host at runtime; there is no module system or npm.

const TIMEOUT_MS = 15000;
const DEFAULT_MAX_TOKENS = 2000;

const HTTP_ERROR = {
  401: '❌ API Key 无效，请在插件设置中重新填写',
  429: '⏳ API 调用超限，请稍后重试',
  400: '❌ 模型名称有误，请检查配置',
  404: '❌ 模型名称有误，请检查配置',
};

const renderPrompt = (template, targetLang) =>
  (template || '').replace(/\{targetLang\}/g, targetLang || '简体中文');

const callLLM = async (text, options, signal) => {
  const response = await fetch(options.apiUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${options.apiKey}`,
    },
    body: JSON.stringify({
      model: options.model,
      max_tokens: parseInt(options.maxTokens, 10) || DEFAULT_MAX_TOKENS,
      messages: [
        { role: 'system', content: renderPrompt(options.systemPrompt, options.targetLang) },
        { role: 'user',   content: text },
      ],
    }),
    signal,
  });

  if (!response.ok) {
    return { ok: false, msg: HTTP_ERROR[response.status] || `❌ 请求失败 (HTTP ${response.status})` };
  }

  const data = await response.json();
  const result = data?.choices?.[0]?.message?.content?.trim();
  return result
    ? { ok: true,  msg: result }
    : { ok: false, msg: '⚠️ 翻译结果为空' };
};

const translate = async (input, options) => {
  const text = (input.text || '').trim();
  if (!text) return;

  if (!options.apiKey) {
    popclip.showText('⚠️ 请先在插件设置中填写 API Key');
    return;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const { ok, msg } = await callLLM(text, options, controller.signal);
    popclip.showText(msg);
    if (ok) popclip.copyText(msg);
  } catch (e) {
    popclip.showText(e.name === 'AbortError'
      ? '⏱ 请求超时（15s），请检查网络'
      : '❌ 网络请求失败，请检查网络连接');
  } finally {
    clearTimeout(timer);
  }
};

exports.actions = [{ code: translate }];
