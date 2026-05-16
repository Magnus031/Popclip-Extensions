// app.jsx — DesignCanvas hosting both variations.

const { DesignCanvas, DCSection, DCArtboard, DCPostIt, DesktopScene, SettingsPanel } = window;

function App() {
  return (
    <DesignCanvas>
      <DCSection
        id="varA"
        title="Variation A · Glass Dark"
        subtitle="macOS-native vibrancy. Dark translucent toolbar pill, system-white result bubble. Reads as 'part of the OS'.">
        <DCArtboard id="sceneA" label="Scene · 完整流程（点底部切换状态）" width={1280} height={800}>
          <DesktopScene variant="A" initial="toolbar" />
        </DCArtboard>
        <DCArtboard id="settingsA" label="Settings · 系统蓝" width={520} height={680}>
          <SettingsPanel variant="A" />
        </DCArtboard>
      </DCSection>

      <DCSection
        id="varB"
        title="Variation B · Warm Crafted"
        subtitle="Cream pearl toolbar with terracotta accent. Reads as 'a thoughtful indie tool', closer to the Magnus-as-craftsman PRD framing.">
        <DCArtboard id="sceneB" label="Scene · 完整流程（点底部切换状态）" width={1280} height={800}>
          <DesktopScene variant="B" initial="toolbar" />
        </DCArtboard>
        <DCArtboard id="settingsB" label="Settings · 陶土橙" width={520} height={680}>
          <SettingsPanel variant="B" />
        </DCArtboard>
      </DCSection>
    </DesignCanvas>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<App />);
