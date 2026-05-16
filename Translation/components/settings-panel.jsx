// settings-panel.jsx — the PopClip extension settings sheet.
// Styled like a macOS preferences pane: titled card with stacked form rows.

function SPField({ label, helper, children }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
      <label style={{ fontSize: 12, fontWeight: 500, color: '#5a5a5e', letterSpacing: 0.1 }}>
        {label}
      </label>
      {children}
      {helper && <div style={{ fontSize: 11, color: '#9a9aa0', lineHeight: 1.4 }}>{helper}</div>}
    </div>
  );
}

function SPInput({ value, mono, type = 'text', variant }) {
  const accent = variant === 'B' ? '#c96442' : '#0a84ff';
  return (
    <div style={{
      height: 30, borderRadius: 6, background: '#fff',
      border: '0.5px solid #d0d0d4',
      boxShadow: 'inset 0 1px 0 rgba(0,0,0,0.04)',
      display: 'flex', alignItems: 'center', padding: '0 9px',
      fontFamily: mono ? '"SF Mono", "JetBrains Mono", ui-monospace, monospace'
                       : '-apple-system, BlinkMacSystemFont, system-ui, sans-serif',
      fontSize: 13, color: '#1a1a1a',
      position: 'relative',
    }}>
      <span style={{ flex: 1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
        {type === 'password'
          ? <span style={{ letterSpacing: 1, color: '#1a1a1a' }}>{'•'.repeat(24)}</span>
          : value}
      </span>
      {/* focus indicator on the API Key (showing it's the "active" field) */}
    </div>
  );
}

function SPTextarea({ value }) {
  return (
    <div style={{
      minHeight: 64, borderRadius: 6, background: '#fff',
      border: '0.5px solid #d0d0d4',
      boxShadow: 'inset 0 1px 0 rgba(0,0,0,0.04)',
      padding: '8px 10px',
      fontFamily: '-apple-system, BlinkMacSystemFont, system-ui, sans-serif',
      fontSize: 13, color: '#1a1a1a', lineHeight: 1.4,
    }}>{value}</div>
  );
}

function SPSelect({ value, variant }) {
  return (
    <div style={{
      height: 30, borderRadius: 6, background: '#fff',
      border: '0.5px solid #d0d0d4',
      boxShadow: 'inset 0 1px 0 rgba(0,0,0,0.04)',
      display: 'flex', alignItems: 'center', padding: '0 9px',
      fontFamily: '-apple-system, BlinkMacSystemFont, system-ui, sans-serif',
      fontSize: 13, color: '#1a1a1a',
    }}>
      <span style={{ flex: 1 }}>{value}</span>
      <svg width="11" height="11" viewBox="0 0 11 11" fill="none" stroke="#888" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M2 4l3.5 3.5L9 4"/>
      </svg>
    </div>
  );
}

function SettingsPanel({ variant }) {
  const isA = variant === 'A';
  const accent = isA ? '#0a84ff' : '#c96442';

  return (
    <div style={{
      width: '100%', height: '100%',
      background: 'linear-gradient(180deg, #f5f3ef 0%, #ece8e1 100%)',
      fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", system-ui, sans-serif',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: 24,
    }}>
      <div style={{
        width: 460, background: '#f4f2ee', borderRadius: 11,
        boxShadow: '0 20px 60px rgba(40,30,20,0.25), 0 0 0 0.5px rgba(0,0,0,0.08)',
        overflow: 'hidden',
      }}>
        {/* titlebar */}
        <div style={{
          height: 38, background: 'rgba(245,243,239,0.85)', backdropFilter: 'blur(20px)',
          display: 'flex', alignItems: 'center', padding: '0 12px',
          borderBottom: '0.5px solid rgba(0,0,0,0.08)',
        }}>
          <div style={{ display: 'flex', gap: 7 }}>
            <div style={{ width: 11, height: 11, borderRadius: 6, background: '#ff5f57' }} />
            <div style={{ width: 11, height: 11, borderRadius: 6, background: '#febc2e' }} />
            <div style={{ width: 11, height: 11, borderRadius: 6, background: '#28c840' }} />
          </div>
          <div style={{ flex: 1, textAlign: 'center', fontSize: 13, fontWeight: 600, color: '#3a3a3e', marginLeft: -40 }}>
            Translate · Extension Options
          </div>
        </div>

        {/* header row: icon + title */}
        <div style={{ padding: '20px 22px 14px', display: 'flex', alignItems: 'center', gap: 13 }}>
          <div style={{
            width: 44, height: 44, borderRadius: 10,
            background: isA
              ? 'linear-gradient(135deg, #0a84ff, #2563eb)'
              : 'linear-gradient(135deg, #c96442, #a64a2e)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 2px 8px rgba(0,0,0,0.15), 0 0 0 0.5px rgba(255,255,255,0.2) inset',
          }}>
            <svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 5h9M7.5 5v2"/>
              <path d="M4 7c0 2.5 2 5 4 5.5M10 7c0 2.5-2 5-4 5.5"/>
              <path d="M11.5 19l3.5-8 3.5 8M12.5 16h5"/>
            </svg>
          </div>
          <div>
            <div style={{ fontSize: 15, fontWeight: 600, color: '#1a1a1a' }}>Translate</div>
            <div style={{ fontSize: 11.5, color: '#7a7a80', marginTop: 1 }}>by Magnus · v1.0 · OpenAI-compatible</div>
          </div>
        </div>

        {/* body: form */}
        <div style={{ padding: '6px 22px 20px', display: 'flex', flexDirection: 'column', gap: 14 }}>
          <SPField label="API Endpoint URL">
            <SPInput value="https://api.deepseek.com/v1/chat/completions" mono variant={variant} />
          </SPField>

          <SPField label="API Key" helper="Stored in macOS Keychain.">
            <SPInput type="password" variant={variant} />
          </SPField>

          <SPField label="Model Name">
            <SPInput value="deepseek-chat" mono variant={variant} />
          </SPField>

          <SPField label="Target Language">
            <SPSelect value="简体中文" variant={variant} />
          </SPField>

          <SPField label="System Prompt" helper="Sent as the system message on every request.">
            <SPTextarea value="将以下内容翻译为简体中文。只输出译文，不要解释，不要重复原文。" />
          </SPField>

          {/* footer */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 4 }}>
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 6, fontSize: 11.5, color: '#7a7a80' }}>
              <span style={{ width: 7, height: 7, borderRadius: 4, background: '#28c840', boxShadow: '0 0 0 2px rgba(40,200,64,0.18)' }}/>
              Connection tested · 312 ms
            </div>
            <button style={{
              border: 'none', background: '#fff', color: '#3a3a3e',
              padding: '6px 14px', borderRadius: 6, fontSize: 12.5, fontWeight: 500,
              boxShadow: '0 0.5px 0 rgba(0,0,0,0.18), 0 1px 1px rgba(0,0,0,0.04)',
              cursor: 'pointer', fontFamily: 'inherit',
            }}>Reset</button>
            <button style={{
              border: 'none', background: accent, color: '#fff',
              padding: '6px 14px', borderRadius: 6, fontSize: 12.5, fontWeight: 600,
              boxShadow: '0 1px 2px rgba(0,0,0,0.12)',
              cursor: 'pointer', fontFamily: 'inherit',
            }}>Done</button>
          </div>
        </div>
      </div>
    </div>
  );
}

Object.assign(window, { SettingsPanel });
