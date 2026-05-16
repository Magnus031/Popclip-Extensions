// desktop-scene.jsx — macOS desktop with browser window, doc, popclip
// toolbar floater, and result bubble. State-machine driven.

const SCENE_STATES = ['idle', 'selected', 'toolbar', 'loading', 'result', 'error'];
const SCENE_STATE_LABELS = {
  idle:     '1 · 空闲',
  selected: '2 · 划词',
  toolbar:  '3 · 工具栏',
  loading:  '4 · 加载',
  result:   '5 · 译文',
  error:    '6 · 错误',
};

// ─── desktop background ───────────────────────────────────────
function DesktopBg({ variant }) {
  // Two distinct macOS-style wallpapers. Pure CSS, no asset.
  const a = `
    radial-gradient(ellipse 80% 60% at 25% 20%, #ff8da1 0%, transparent 55%),
    radial-gradient(ellipse 70% 70% at 78% 30%, #b78bff 0%, transparent 60%),
    radial-gradient(ellipse 80% 60% at 60% 90%, #4a3a8c 0%, transparent 60%),
    linear-gradient(160deg, #2a1f4a 0%, #1a0f2e 100%)
  `;
  const b = `
    radial-gradient(ellipse 70% 60% at 70% 25%, #f6c773 0%, transparent 55%),
    radial-gradient(ellipse 80% 70% at 25% 60%, #e88a6a 0%, transparent 60%),
    radial-gradient(ellipse 90% 60% at 60% 100%, #5c3c4a 0%, transparent 65%),
    linear-gradient(160deg, #3a2236 0%, #1f1418 100%)
  `;
  return <div style={{ position: 'absolute', inset: 0, background: variant === 'A' ? a : b }} />;
}

// ─── menu bar ─────────────────────────────────────────────────
function MenuBar({ appName = 'Chrome' }) {
  const items = ['File', 'Edit', 'View', 'History', 'Bookmarks', 'Profiles', 'Tab', 'Window', 'Help'];
  return (
    <div style={{
      position: 'absolute', top: 0, left: 0, right: 0, height: 26,
      background: 'rgba(0,0,0,0.22)', backdropFilter: 'blur(40px)', WebkitBackdropFilter: 'blur(40px)',
      display: 'flex', alignItems: 'center', padding: '0 14px', gap: 18,
      fontSize: 13, color: '#fff', fontFamily: '-apple-system, BlinkMacSystemFont, system-ui, sans-serif',
      zIndex: 10,
    }}>
      {/* generic round mark in place of any branded glyph */}
      <svg width="14" height="14" viewBox="0 0 14 14" style={{ opacity: 0.9 }}>
        <circle cx="7" cy="7" r="5" fill="none" stroke="#fff" strokeWidth="1.4" />
      </svg>
      <span style={{ fontWeight: 600 }}>{appName}</span>
      {items.map(t => <span key={t} style={{ opacity: 0.88, fontWeight: 400 }}>{t}</span>)}
      <span style={{ flex: 1 }}></span>
      {/* status icons */}
      <svg width="16" height="11" viewBox="0 0 16 11" fill="none"><rect x="0.5" y="1" width="12" height="9" rx="2" stroke="#fff" strokeWidth="1" opacity="0.85"/><rect x="2" y="2.5" width="9" height="6" rx="1" fill="#fff" opacity="0.85"/><rect x="13" y="3.5" width="1.5" height="4" rx="0.5" fill="#fff" opacity="0.85"/></svg>
      <svg width="14" height="11" viewBox="0 0 14 11" fill="#fff" opacity="0.85"><path d="M7 2c1.7 0 3.3.7 4.5 1.8l-1 1A4.8 4.8 0 007 3.4c-1.4 0-2.7.5-3.7 1.4l-1-1A6.4 6.4 0 017 2zm0 2.4c.9 0 1.7.3 2.4.9l-1 1c-.4-.3-.9-.5-1.4-.5s-1 .2-1.4.5l-1-1A3.6 3.6 0 017 4.4zM7 7c.6 0 1 .5 1 1.1S7.6 9.2 7 9.2 6 8.7 6 8.1 6.4 7 7 7z"/></svg>
      <span style={{ fontVariantNumeric: 'tabular-nums' }}>Wed 21 May 14:32</span>
    </div>
  );
}

// ─── document content (Linux-kernel-ish prose) ───────────────
const DOC_TITLE = "Physical Page Allocation";
const DOC_BEFORE = "Like the buddy allocator works in terms of power-of-two-sized chunks of memory, the slab allocator specializes that for kernel objects of a fixed shape. ";
const DOC_HIGHLIGHT = "When a slab cache receives an allocation request, it carves the next free object out of an existing slab, falling back to the page allocator only when every slab in the cache is full.";
const DOC_AFTER = " This two-level structure is what keeps task_struct and dentry allocations on the order of tens of nanoseconds even under sustained load.";
const DOC_PARA2 = "Per-CPU magazines layered on top of the slab cache eliminate the cache-line bouncing that would otherwise dominate the cost on a busy multi-socket machine. Each CPU keeps a small private stash of free objects; the global free list is only consulted when that stash is empty or overflows.";
const DOC_PARA3 = "The trade-off, as with most caching schemes in the kernel, is between locality and fragmentation. A larger per-CPU magazine reduces contention but strands more memory in private caches that other CPUs cannot see.";

const TRANSLATION = "当 slab 缓存收到一个分配请求时，它会从已有的 slab 中切出下一个空闲对象；只有当缓存里所有 slab 都满了时，才会回退到页分配器。";

function DocContent({ state, variant }) {
  const showHighlight = state !== 'idle';
  const highlightBg = variant === 'A' ? 'rgba(74, 134, 232, 0.32)' : 'rgba(201, 100, 66, 0.22)';
  return (
    <div style={{
      padding: '52px 88px 60px',
      fontFamily: '"Charter", "Iowan Old Style", "Palatino", Georgia, serif',
      color: '#1a1a1a', maxWidth: 780, margin: '0 auto',
    }}>
      <div style={{ fontSize: 13, letterSpacing: 1.4, textTransform: 'uppercase', color: '#888', marginBottom: 12 }}>
        Linux Kernel Documentation · mm/slab.rst
      </div>
      <h1 style={{ fontSize: 36, fontWeight: 700, letterSpacing: -0.5, margin: '0 0 28px', lineHeight: 1.15 }}>
        {DOC_TITLE}
      </h1>
      <p style={{ fontSize: 17, lineHeight: 1.65, margin: '0 0 18px', color: '#222' }}>
        {DOC_BEFORE}
        <span style={{
          background: showHighlight ? highlightBg : 'transparent',
          transition: 'background 0.15s',
          // a real selection has no extra padding — match that.
        }}>{DOC_HIGHLIGHT}</span>
        {DOC_AFTER}
      </p>
      <p style={{ fontSize: 17, lineHeight: 1.65, margin: '0 0 18px', color: '#222' }}>{DOC_PARA2}</p>
      <p style={{ fontSize: 17, lineHeight: 1.65, margin: 0, color: '#222' }}>{DOC_PARA3}</p>
    </div>
  );
}

// ─── floating PopClip toolbar ─────────────────────────────────
// Anchor point lives in doc coords (% offsets inside the chrome's viewport).
// The toolbar sits above the highlighted line.

function ToolbarIcon({ kind, variant, active }) {
  const stroke = variant === 'A' ? '#fff' : (active ? '#c96442' : '#3a2a22');
  const common = { width: 18, height: 18, fill: 'none', stroke, strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round' };
  if (kind === 'copy') return (<svg viewBox="0 0 18 18" {...common}><rect x="5" y="5" width="9" height="11" rx="1.5"/><path d="M3 12V3.5A1.5 1.5 0 014.5 2H11"/></svg>);
  if (kind === 'search') return (<svg viewBox="0 0 18 18" {...common}><circle cx="8" cy="8" r="4.5"/><path d="M11.5 11.5L15 15"/></svg>);
  if (kind === 'dict') return (<svg viewBox="0 0 18 18" {...common}><path d="M3 3.5h9.5A1.5 1.5 0 0114 5v10H4.5A1.5 1.5 0 013 13.5V3.5z"/><path d="M3 13.5A1.5 1.5 0 014.5 12H14"/></svg>);
  if (kind === 'translate') return (<svg viewBox="0 0 18 18" {...common}><path d="M2 4h7M5.5 4v1.5"/><path d="M3 6.5c0 2 1.6 4 3 4.5M8 6.5c0 2-1.6 4-3 4.5"/><path d="M9.5 15.5l3-7 3 7M10.5 13h4"/></svg>);
  if (kind === 'share') return (<svg viewBox="0 0 18 18" {...common}><path d="M9 11V3M6 6l3-3 3 3"/><path d="M4 9.5v5.5h10V9.5"/></svg>);
  return null;
}

function PopClipToolbar({ variant, focused }) {
  const isA = variant === 'A';
  const bg = isA
    ? 'linear-gradient(180deg, rgba(58,58,64,0.92) 0%, rgba(36,36,42,0.92) 100%)'
    : 'linear-gradient(180deg, #fbf6f1 0%, #f3eae0 100%)';
  const border = isA ? '0.5px solid rgba(255,255,255,0.18)' : '0.5px solid rgba(91,52,40,0.18)';
  const shadow = isA
    ? '0 8px 24px rgba(0,0,0,0.45), 0 1px 0 rgba(255,255,255,0.12) inset'
    : '0 8px 24px rgba(40,20,10,0.25), 0 1px 0 rgba(255,255,255,0.7) inset';

  const sep = isA ? 'rgba(255,255,255,0.15)' : 'rgba(91,52,40,0.15)';
  const focusBg = isA ? 'rgba(255,255,255,0.16)' : 'rgba(201,100,66,0.12)';

  const Btn = ({ kind, active, last }) => (
    <div style={{
      width: 32, height: 32, display: 'flex', alignItems: 'center', justifyContent: 'center',
      borderRight: last ? 'none' : `0.5px solid ${sep}`,
      background: active ? focusBg : 'transparent',
      position: 'relative',
    }}>
      <ToolbarIcon kind={kind} variant={variant} active={active} />
      {active && isA && (
        <div style={{ position: 'absolute', inset: 2, borderRadius: 7, boxShadow: '0 0 0 1px rgba(255,255,255,0.25) inset' }}/>
      )}
    </div>
  );

  return (
    <div style={{
      display: 'inline-flex',
      background: bg, borderRadius: 9, border, boxShadow: shadow,
      backdropFilter: 'blur(20px)', WebkitBackdropFilter: 'blur(20px)',
      overflow: 'hidden',
      // bottom pointer "tail"
      position: 'relative',
    }}>
      <Btn kind="copy" />
      <Btn kind="search" />
      <Btn kind="dict" />
      <Btn kind="translate" active={focused} />
      <Btn kind="share" last />
      <div style={{
        position: 'absolute', bottom: -5, left: '50%', marginLeft: -5,
        width: 10, height: 10, transform: 'rotate(45deg)',
        background: isA ? 'rgba(36,36,42,0.92)' : '#f3eae0',
        borderRight: border, borderBottom: border,
      }} />
    </div>
  );
}

// ─── result bubble ────────────────────────────────────────────
function ResultBubble({ variant, state }) {
  const isA = variant === 'A';
  const bg = isA ? '#ffffff' : '#fdf8f2';
  const fg = isA ? '#1a1a1a' : '#2a1a12';
  const shadow = '0 14px 40px rgba(0,0,0,0.22), 0 2px 6px rgba(0,0,0,0.12)';
  const border = isA ? '0.5px solid rgba(0,0,0,0.08)' : '0.5px solid rgba(91,52,40,0.12)';
  const accent = '#c96442';

  const Loading = () => (
    <div style={{ display: 'flex', gap: 6, alignItems: 'center', padding: '4px 0' }}>
      {[0,1,2].map(i => (
        <span key={i} style={{
          width: 7, height: 7, borderRadius: '50%',
          background: isA ? 'rgba(0,0,0,0.45)' : accent,
          opacity: 0.4,
          animation: `popclip-pulse 1.2s ${i * 0.18}s infinite ease-in-out`,
        }}/>
      ))}
      <style>{`@keyframes popclip-pulse { 0%,80%,100% { opacity: 0.25; transform: scale(0.85) } 40% { opacity: 1; transform: scale(1.1) }}`}</style>
    </div>
  );

  let body;
  if (state === 'loading') body = <Loading />;
  else if (state === 'error') {
    body = (
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
        <svg width="16" height="16" viewBox="0 0 16 16" style={{ flexShrink: 0, marginTop: 1 }}>
          <circle cx="8" cy="8" r="7" fill="#e15554"/>
          <path d="M8 4v5M8 11.2v0.6" stroke="#fff" strokeWidth="1.6" strokeLinecap="round"/>
        </svg>
        <div style={{ fontSize: 14, lineHeight: 1.45, color: fg, fontFamily: '"PingFang SC", "Hiragino Sans GB", -apple-system, system-ui, sans-serif' }}>
          API Key 无效，请在插件设置中重新填写
        </div>
      </div>
    );
  } else {
    body = (
      <div style={{
        fontSize: 15, lineHeight: 1.55, color: fg,
        fontFamily: '"PingFang SC", "Hiragino Sans GB", -apple-system, system-ui, sans-serif',
      }}>{TRANSLATION}</div>
    );
  }

  return (
    <div style={{
      maxWidth: 380, minWidth: state === 'loading' ? 60 : 240,
      background: bg, borderRadius: 10, border, boxShadow: shadow,
      padding: state === 'loading' ? '14px 16px' : '14px 16px',
      position: 'relative',
      ...(isA ? {} : {
        borderLeft: `3px solid ${accent}`,
        paddingLeft: 14,
      }),
    }}>
      {body}
      {/* bottom pointer */}
      <div style={{
        position: 'absolute', bottom: -6, left: '50%', marginLeft: -6,
        width: 12, height: 12, transform: 'rotate(45deg)',
        background: bg, borderRight: border, borderBottom: border,
      }} />
    </div>
  );
}

// ─── browser window ──────────────────────────────────────────
function BrowserChrome({ children }) {
  return (
    <div style={{
      width: 1080, height: 660, marginTop: 60, marginLeft: 'auto', marginRight: 'auto',
      background: '#fff', borderRadius: 11, overflow: 'hidden',
      boxShadow: '0 32px 90px rgba(0,0,0,0.45), 0 0 0 1px rgba(0,0,0,0.06)',
      display: 'flex', flexDirection: 'column',
      position: 'relative',
    }}>
      {/* chrome bar */}
      <div style={{ height: 38, background: '#2a2a2e', display: 'flex', alignItems: 'center', padding: '0 12px', gap: 8 }}>
        <div style={{ width: 12, height: 12, borderRadius: 6, background: '#ff5f57' }} />
        <div style={{ width: 12, height: 12, borderRadius: 6, background: '#febc2e' }} />
        <div style={{ width: 12, height: 12, borderRadius: 6, background: '#28c840' }} />
        <div style={{ width: 16 }} />
        <div style={{
          height: 26, padding: '0 8px', borderRadius: 13, background: '#444448',
          color: '#fff', fontSize: 12, fontFamily: 'system-ui, sans-serif',
          display: 'flex', alignItems: 'center', minWidth: 180, gap: 8,
        }}>
          <span style={{ opacity: 0.6 }}>kernel.org/doc/html/latest/</span>
          <span style={{ color: '#fff' }}>mm/slab.html</span>
        </div>
        <div style={{ flex: 1 }} />
        <div style={{ height: 26, width: 220, borderRadius: 13, background: '#444448', display: 'flex', alignItems: 'center', padding: '0 10px', gap: 6 }}>
          <svg width="11" height="11" viewBox="0 0 12 12" fill="none" stroke="#aaa" strokeWidth="1.5"><circle cx="5" cy="5" r="3.5"/><path d="M8 8l3 3"/></svg>
          <span style={{ color: '#888', fontSize: 11.5, fontFamily: 'system-ui' }}>Search the docs</span>
        </div>
      </div>
      <div style={{ flex: 1, background: '#fff', overflow: 'hidden', position: 'relative' }}>
        {children}
      </div>
    </div>
  );
}

// ─── main scene ──────────────────────────────────────────────
function DesktopScene({ variant, initial = 'toolbar' }) {
  const [state, setState] = React.useState(initial);

  // Toolbar/bubble anchor: position is locked to the highlighted sentence's
  // approximate end-of-line within the doc. Coordinates are in artboard space
  // (1280×800), measured by eye against the rendered doc.
  const anchorX = 640; // horizontal center of selection range
  const anchorY = 340; // baseline of highlight

  return (
    <div style={{
      position: 'relative', width: '100%', height: '100%', overflow: 'hidden',
      fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", system-ui, sans-serif',
    }}>
      <DesktopBg variant={variant} />
      <MenuBar />
      <BrowserChrome>
        <DocContent state={state} variant={variant} />
      </BrowserChrome>

      {/* Toolbar (appears in 'toolbar' state) */}
      {state === 'toolbar' && (
        <div style={{
          position: 'absolute', left: anchorX, top: anchorY - 56,
          transform: 'translateX(-50%)',
          animation: 'popclip-in 0.18s ease-out',
          zIndex: 30,
        }}>
          <PopClipToolbar variant={variant} focused />
        </div>
      )}

      {/* Bubble (appears in loading/result/error) */}
      {(state === 'loading' || state === 'result' || state === 'error') && (
        <div style={{
          position: 'absolute', left: anchorX, top: anchorY - (state === 'loading' ? 60 : 110),
          transform: 'translateX(-50%)',
          animation: 'popclip-in 0.18s ease-out',
          zIndex: 30,
        }}>
          <ResultBubble variant={variant} state={state} />
        </div>
      )}

      <style>{`@keyframes popclip-in { from { opacity: 0; transform: translateX(-50%) translateY(4px) scale(0.96) } to { opacity: 1; transform: translateX(-50%) translateY(0) scale(1) }}`}</style>

      <StatePills state={state} setState={setState} variant={variant} />
    </div>
  );
}

// ─── state stepper ───────────────────────────────────────────
function StatePills({ state, setState, variant }) {
  return (
    <div style={{
      position: 'absolute', bottom: 18, left: '50%', transform: 'translateX(-50%)',
      display: 'flex', gap: 4, padding: 5,
      background: 'rgba(20, 14, 24, 0.7)', backdropFilter: 'blur(20px)', WebkitBackdropFilter: 'blur(20px)',
      borderRadius: 11, border: '0.5px solid rgba(255,255,255,0.14)',
      boxShadow: '0 8px 24px rgba(0,0,0,0.4)',
      fontFamily: '-apple-system, BlinkMacSystemFont, system-ui, sans-serif',
      zIndex: 50,
    }}>
      {SCENE_STATES.map(s => {
        const active = s === state;
        return (
          <button key={s} onClick={() => setState(s)}
            style={{
              border: 'none', cursor: 'pointer', fontFamily: 'inherit',
              padding: '6px 11px', borderRadius: 7,
              fontSize: 12, fontWeight: active ? 600 : 500,
              background: active ? 'rgba(255,255,255,0.18)' : 'transparent',
              color: active ? '#fff' : 'rgba(255,255,255,0.65)',
              transition: 'background 0.12s, color 0.12s',
              fontVariantNumeric: 'tabular-nums',
            }}>
            {SCENE_STATE_LABELS[s]}
          </button>
        );
      })}
    </div>
  );
}

Object.assign(window, { DesktopScene });
