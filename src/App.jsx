import { useState } from 'react';
import { AnalogClock } from './components/AnalogClock';
import { PomodoroControls } from './components/PomodoroControls';
import { SettingsPanel } from './components/SettingsPanel';
import { usePomodoro } from './hooks/usePomodoro';
import { getTheme } from './themes';

const STATIC_BG = {
  IDLE:        'radial-gradient(ellipse at 50% 20%, #1a1a3e 0%, #0d0d1f 60%)',
  SHORT_BREAK: 'radial-gradient(ellipse at 50% 20%, #0f2028 0%, #0d0d1f 60%)',
  LONG_BREAK:  'radial-gradient(ellipse at 50% 20%, #1f1a0d 0%, #0d0d1f 60%)',
};

export default function App() {
  const [showSettings, setShowSettings] = useState(false);
  const [themeId, setThemeId] = useState(() => localStorage.getItem('focusClockTheme') ?? 'violet');

  const theme = getTheme(themeId);

  const handleThemeChange = (id) => {
    setThemeId(id);
    localStorage.setItem('focusClockTheme', id);
  };

  const {
    phase, timeLeft, isRunning, displayTime, realTime,
    sessionCount, settings, setSettings,
    start, pause, resume, reset, skipBreak,
  } = usePomodoro();

  return (
    <div style={{
      minHeight: '100vh',
      background: phase === 'WORK'
        ? `radial-gradient(ellipse at 50% 20%, ${theme.workBg} 0%, #0d0d1f 60%)`
        : (STATIC_BG[phase] || STATIC_BG.IDLE),
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      maxWidth: '430px',
      margin: '0 auto',
      transition: 'background 1s ease',
      position: 'relative',
    }}>
      {/* Header */}
      <div style={{
        width: '100%',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '16px 20px 0',
      }}>
        <span style={{ fontSize: '13px', fontWeight: '600', color: '#404060', letterSpacing: '2px' }}>
          FOCUS CLOCK
        </span>
        <button
          onClick={() => setShowSettings(true)}
          style={{
            background: 'none', border: 'none',
            fontSize: '20px', cursor: 'pointer',
            padding: '6px 10px', borderRadius: '8px',
            opacity: 0.45, color: '#e0e0ff',
            WebkitTapHighlightColor: 'transparent',
          }}
        >
          ⚙
        </button>
      </div>

      {/* Clock area */}
      <div style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px 20px',
        gap: '10px',
      }}>
        <AnalogClock
          displayTime={displayTime}
          realTime={realTime}
          phase={phase}
          multiplier={settings.multiplier}
          workColor={theme.workColor}
        />
        <div style={{ fontSize: '11px', color: '#2a2a44', letterSpacing: '0.5px' }}>
          タップで実際の時刻を表示
        </div>
      </div>

      {/* Controls */}
      <div style={{ width: '100%', paddingBottom: '48px' }}>
        <PomodoroControls
          phase={phase}
          timeLeft={timeLeft}
          isRunning={isRunning}
          sessionCount={sessionCount}
          settings={settings}
          workColor={theme.workColor}
          onStart={start}
          onPause={pause}
          onResume={resume}
          onReset={reset}
          onSkipBreak={skipBreak}
        />
      </div>

      {/* Settings overlay */}
      {showSettings && (
        <>
          <div
            onClick={() => setShowSettings(false)}
            style={{
              position: 'fixed', inset: 0,
              background: 'rgba(0,0,0,0.6)',
              backdropFilter: 'blur(4px)',
              zIndex: 99,
            }}
          />
          <SettingsPanel
            settings={settings}
            onSave={setSettings}
            themeId={themeId}
            onThemeChange={handleThemeChange}
            onClose={() => setShowSettings(false)}
          />
        </>
      )}
    </div>
  );
}
