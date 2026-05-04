const PHASE_COLOR = {
  IDLE: '#6060a0',
  SHORT_BREAK: '#43b89c',
  LONG_BREAK: '#f7b731',
};

const PHASE_LABEL = {
  IDLE: '準備完了',
  WORK: '集中中',
  SHORT_BREAK: '小休憩',
  LONG_BREAK: '長休憩',
};

function fmt(secs) {
  const m = Math.floor(secs / 60);
  const s = secs % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function Btn({ onClick, children, primary, color }) {
  return (
    <button
      onClick={onClick}
      style={{
        background: primary ? color : 'transparent',
        color: primary ? '#fff' : '#8080a0',
        border: primary ? 'none' : '1.5px solid #303050',
        borderRadius: '50px',
        padding: primary ? '14px 28px' : '13px 20px',
        fontSize: '15px',
        fontWeight: primary ? '600' : '400',
        cursor: 'pointer',
        letterSpacing: '0.3px',
        WebkitTapHighlightColor: 'transparent',
        transition: 'opacity 0.15s',
        minWidth: primary ? '130px' : '80px',
      }}
    >
      {children}
    </button>
  );
}

export function PomodoroControls({
  phase, timeLeft, isRunning, sessionCount, settings, workColor = '#6c63ff',
  onStart, onPause, onResume, onReset, onSkipBreak,
}) {
  const color = phase === 'WORK' ? workColor : (PHASE_COLOR[phase] || PHASE_COLOR.IDLE);
  const completed = sessionCount % settings.sessionsUntilLong;

  return (
    <div style={{ textAlign: 'center', padding: '0 24px' }}>

      {/* Phase label */}
      <div style={{
        color, fontSize: '13px', fontWeight: '600',
        letterSpacing: '2.5px', textTransform: 'uppercase',
        marginBottom: '8px', opacity: 0.9,
      }}>
        {PHASE_LABEL[phase]}
      </div>

      {/* Countdown */}
      <div style={{
        fontSize: '52px',
        fontWeight: '200',
        fontFamily: '"SF Mono", "Courier New", monospace',
        color: '#ffffff',
        letterSpacing: '4px',
        marginBottom: '16px',
        lineHeight: 1,
      }}>
        {fmt(timeLeft)}
      </div>

      {/* Session dots */}
      <div style={{ display: 'flex', justifyContent: 'center', gap: '10px', marginBottom: '24px' }}>
        {Array.from({ length: settings.sessionsUntilLong }, (_, i) => (
          <div key={i} style={{
            width: '9px', height: '9px',
            borderRadius: '50%',
            background: i < completed ? color : 'transparent',
            border: `1.5px solid ${i < completed ? color : '#303050'}`,
            transition: 'all 0.3s ease',
          }} />
        ))}
      </div>

      {/* Buttons */}
      <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
        {phase === 'IDLE' && (
          <Btn primary color={color} onClick={onStart}>▶ スタート</Btn>
        )}

        {phase === 'WORK' && isRunning && (
          <>
            <Btn primary color={color} onClick={onPause}>⏸ 一時停止</Btn>
            <Btn onClick={onReset}>↺</Btn>
          </>
        )}

        {phase === 'WORK' && !isRunning && (
          <>
            <Btn primary color={color} onClick={onResume}>▶ 再開</Btn>
            <Btn onClick={onReset}>↺ リセット</Btn>
          </>
        )}

        {(phase === 'SHORT_BREAK' || phase === 'LONG_BREAK') && !isRunning && (
          <>
            <Btn primary color={color} onClick={onStart}>▶ 休憩スタート</Btn>
            <Btn onClick={onSkipBreak}>スキップ →</Btn>
          </>
        )}

        {(phase === 'SHORT_BREAK' || phase === 'LONG_BREAK') && isRunning && (
          <>
            <Btn primary color={color} onClick={onPause}>⏸ 一時停止</Btn>
            <Btn onClick={onSkipBreak}>スキップ →</Btn>
          </>
        )}
      </div>

      {sessionCount > 0 && (
        <div style={{ marginTop: '14px', fontSize: '12px', color: '#4040608'.slice(0, 7) }}>
          <span style={{ color: '#404060' }}>完了 </span>
          <span style={{ color: color, fontWeight: '600' }}>{sessionCount}</span>
          <span style={{ color: '#404060' }}>セッション</span>
        </div>
      )}
    </div>
  );
}
