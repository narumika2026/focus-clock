import { useState, useCallback, useRef } from 'react';

const SIZE = 280;
const CX = SIZE / 2;
const CY = SIZE / 2;
const R = SIZE / 2 - 14;

const PHASE_COLOR = {
  IDLE: '#6060a0',
  SHORT_BREAK: '#43b89c',
  LONG_BREAK: '#f7b731',
};

function pt(angleDeg, radius) {
  const rad = (angleDeg - 90) * Math.PI / 180;
  return { x: CX + Math.cos(rad) * radius, y: CY + Math.sin(rad) * radius };
}

export function AnalogClock({ displayTime, realTime, phase, multiplier, workColor = '#6c63ff' }) {
  const [showReal, setShowReal] = useState(false);
  const timerRef = useRef(null);
  const color = phase === 'WORK' ? workColor : (PHASE_COLOR[phase] || PHASE_COLOR.IDLE);

  const h = displayTime.getHours() % 12;
  const m = displayTime.getMinutes();
  const s = displayTime.getSeconds();
  const ms = displayTime.getMilliseconds();

  const secDeg  = (s + ms / 1000) / 60 * 360;
  const minDeg  = (m + s / 60) / 60 * 360;
  const hourDeg = (h + m / 60) / 12 * 360;

  const hourEnd  = pt(hourDeg, R * 0.52);
  const minEnd   = pt(minDeg,  R * 0.74);
  const secEnd   = pt(secDeg,  R * 0.87);
  const secTail  = pt(secDeg + 180, R * 0.18);

  const reveal = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setShowReal(true);
    timerRef.current = setTimeout(() => setShowReal(false), 2000);
  }, []);

  const rh = String(realTime.getHours()).padStart(2, '0');
  const rm = String(realTime.getMinutes()).padStart(2, '0');
  const rs = String(realTime.getSeconds()).padStart(2, '0');

  return (
    <div
      style={{ position: 'relative', display: 'inline-block', cursor: 'pointer', touchAction: 'none' }}
      onClick={reveal}
      onTouchEnd={(e) => { e.preventDefault(); reveal(); }}
    >
      <svg width={SIZE} height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`}>
        {/* Outer glow rings */}
        <circle cx={CX} cy={CY} r={R + 10} fill="none" stroke={color} strokeWidth="1" opacity="0.2" />
        <circle cx={CX} cy={CY} r={R + 5}  fill="none" stroke={color} strokeWidth="1.5" opacity="0.35" />

        {/* Face */}
        <circle cx={CX} cy={CY} r={R} fill="#131320" />

        {/* Tick marks */}
        {Array.from({ length: 60 }, (_, i) => {
          const isHour    = i % 5 === 0;
          const isQuarter = i % 15 === 0;
          const deg = i * 6;
          const outer = pt(deg, R);
          const inner = pt(deg, R - (isQuarter ? 18 : isHour ? 11 : 4));
          return (
            <line
              key={i}
              x1={inner.x} y1={inner.y}
              x2={outer.x} y2={outer.y}
              stroke={isQuarter ? '#e0e0ff' : isHour ? '#7070a0' : '#303050'}
              strokeWidth={isQuarter ? 2.5 : isHour ? 1.5 : 0.8}
              strokeLinecap="round"
            />
          );
        })}

        {/* Hour hand */}
        <line x1={CX} y1={CY} x2={hourEnd.x} y2={hourEnd.y}
          stroke="#ffffff" strokeWidth="6" strokeLinecap="round" />

        {/* Minute hand */}
        <line x1={CX} y1={CY} x2={minEnd.x} y2={minEnd.y}
          stroke="#c0c0e0" strokeWidth="3.5" strokeLinecap="round" />

        {/* Second hand */}
        <line x1={secTail.x} y1={secTail.y} x2={secEnd.x} y2={secEnd.y}
          stroke="#ff6b6b" strokeWidth="1.5" strokeLinecap="round" />

        {/* Center dot */}
        <circle cx={CX} cy={CY} r="7" fill={color} />
        <circle cx={CX} cy={CY} r="3" fill="#ffffff" />

        {/* Speed badge — only during WORK at non-1x */}
        {phase === 'WORK' && multiplier !== 1.0 && (
          <text
            x={CX} y={CY + R * 0.52}
            textAnchor="middle"
            fill={color}
            fontSize="13"
            fontWeight="bold"
            opacity="0.85"
          >
            ⚡{multiplier}x
          </text>
        )}
      </svg>

      {/* Real-time overlay */}
      {showReal && (
        <div style={{
          position: 'absolute',
          top: '50%', left: '50%',
          transform: 'translate(-50%, -50%)',
          background: 'rgba(10, 10, 24, 0.92)',
          color: '#ffffff',
          padding: '14px 22px',
          borderRadius: '16px',
          fontSize: '28px',
          fontWeight: '700',
          fontFamily: '"SF Mono", "Courier New", monospace',
          backdropFilter: 'blur(12px)',
          border: `1px solid ${color}50`,
          textAlign: 'center',
          pointerEvents: 'none',
          boxShadow: `0 0 30px ${color}30`,
          letterSpacing: '2px',
        }}>
          {rh}:{rm}:{rs}
          <div style={{ fontSize: '11px', opacity: 0.55, marginTop: '5px', fontWeight: '400', letterSpacing: '1px' }}>
            実際の時刻
          </div>
        </div>
      )}
    </div>
  );
}
