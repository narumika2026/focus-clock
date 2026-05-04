import { useState } from 'react';
import { THEMES } from '../themes';

function Chips({ label, value, options, onChange, format }) {
  return (
    <div style={{ marginBottom: '22px' }}>
      <div style={{ fontSize: '12px', color: '#8080a0', marginBottom: '10px', textTransform: 'uppercase', letterSpacing: '1px' }}>
        {label}
      </div>
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
        {options.map(opt => (
          <button
            key={opt}
            onClick={() => onChange(opt)}
            style={{
              flex: 1,
              minWidth: '52px',
              padding: '11px 4px',
              borderRadius: '12px',
              border: 'none',
              background: value === opt ? '#6c63ff' : '#1e1e35',
              color: value === opt ? '#fff' : '#6060a0',
              fontSize: '15px',
              fontWeight: value === opt ? '600' : '400',
              cursor: 'pointer',
              transition: 'all 0.15s',
              WebkitTapHighlightColor: 'transparent',
            }}
          >
            {format ? format(opt) : opt}
          </button>
        ))}
      </div>
    </div>
  );
}

export function SettingsPanel({ settings, onSave, themeId, onThemeChange, onClose }) {
  const [draft, setDraft] = useState({ ...settings });
  const set = (key, val) => setDraft(prev => ({ ...prev, [key]: val }));

  return (
    <div style={{
      position: 'fixed',
      bottom: 0, left: 0, right: 0,
      background: '#12122a',
      borderRadius: '24px 24px 0 0',
      padding: '16px 24px 48px',
      boxShadow: '0 -10px 60px rgba(0,0,0,0.8)',
      border: '1px solid #252540',
      maxHeight: '82vh',
      overflowY: 'auto',
      zIndex: 100,
    }}>
      {/* Handle bar */}
      <div style={{ width: '40px', height: '4px', background: '#303050', borderRadius: '2px', margin: '0 auto 20px' }} />

      <h2 style={{ textAlign: 'center', fontSize: '17px', marginBottom: '24px', color: '#e0e0ff', fontWeight: '600' }}>
        設定
      </h2>

      {/* Theme picker */}
      <div style={{ marginBottom: '24px' }}>
        <div style={{ fontSize: '12px', color: '#8080a0', marginBottom: '12px', textTransform: 'uppercase', letterSpacing: '1px' }}>
          カラーテーマ
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          {THEMES.map(t => (
            <button
              key={t.id}
              onClick={() => onThemeChange(t.id)}
              style={{
                flex: 1,
                padding: '12px 4px 10px',
                borderRadius: '14px',
                border: `2px solid ${themeId === t.id ? t.workColor : 'transparent'}`,
                background: themeId === t.id ? `${t.workColor}18` : '#1e1e35',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '8px',
                transition: 'all 0.15s',
                WebkitTapHighlightColor: 'transparent',
              }}
            >
              {/* Mini clock preview */}
              <div style={{ display: 'flex', gap: '3px' }}>
                {t.swatch.map((c, i) => (
                  <div key={i} style={{ width: i === 0 ? 14 : 9, height: i === 0 ? 14 : 9, borderRadius: '50%', background: c }} />
                ))}
              </div>
              <span style={{ fontSize: '11px', color: themeId === t.id ? t.workColor : '#6060a0', fontWeight: themeId === t.id ? '600' : '400' }}>
                {t.name}
              </span>
            </button>
          ))}
        </div>
      </div>

      <Chips
        label="作業時間（分）"
        value={draft.workDuration}
        options={[15, 20, 25, 30, 45]}
        onChange={v => set('workDuration', v)}
      />
      <Chips
        label="小休憩（分）"
        value={draft.shortBreak}
        options={[3, 5, 8, 10]}
        onChange={v => set('shortBreak', v)}
      />
      <Chips
        label="長休憩（分）"
        value={draft.longBreak}
        options={[10, 15, 20, 30]}
        onChange={v => set('longBreak', v)}
      />
      <Chips
        label="長休憩まで（セッション数）"
        value={draft.sessionsUntilLong}
        options={[2, 3, 4, 6]}
        onChange={v => set('sessionsUntilLong', v)}
      />

      {/* Multiplier */}
      <div style={{ marginBottom: '28px' }}>
        <div style={{ fontSize: '12px', color: '#8080a0', marginBottom: '10px', textTransform: 'uppercase', letterSpacing: '1px' }}>
          時計の速度（倍率）
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          {[1.0, 1.25, 1.5, 1.75, 2.0].map(v => (
            <button
              key={v}
              onClick={() => set('multiplier', v)}
              style={{
                flex: 1,
                padding: '11px 4px',
                borderRadius: '12px',
                border: 'none',
                background: draft.multiplier === v ? '#6c63ff' : '#1e1e35',
                color: draft.multiplier === v ? '#fff' : '#6060a0',
                fontSize: '14px',
                fontWeight: draft.multiplier === v ? '600' : '400',
                cursor: 'pointer',
                transition: 'all 0.15s',
                WebkitTapHighlightColor: 'transparent',
              }}
            >
              {v === 1.0 ? '等速' : `${v}x`}
            </button>
          ))}
        </div>
        <div style={{ fontSize: '12px', color: '#505070', marginTop: '10px', textAlign: 'center', lineHeight: 1.5 }}>
          {draft.multiplier === 1.0
            ? '通常速度で動きます'
            : `${draft.workDuration}分の作業中、時計の針は${Math.round(draft.workDuration * draft.multiplier)}分分動きます`
          }
        </div>
      </div>

      <div style={{ display: 'flex', gap: '12px' }}>
        <button
          onClick={onClose}
          style={{
            flex: 1, padding: '14px', borderRadius: '50px',
            background: 'transparent', color: '#6060a0',
            border: '1.5px solid #303050', fontSize: '15px', cursor: 'pointer',
          }}
        >
          キャンセル
        </button>
        <button
          onClick={() => { onSave(draft); onClose(); }}
          style={{
            flex: 2, padding: '14px', borderRadius: '50px',
            background: '#6c63ff', color: '#fff',
            border: 'none', fontSize: '15px', fontWeight: '600', cursor: 'pointer',
          }}
        >
          保存
        </button>
      </div>
    </div>
  );
}
