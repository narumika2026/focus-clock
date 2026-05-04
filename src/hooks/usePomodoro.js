import { useState, useEffect, useRef, useCallback } from 'react';

export const DEFAULT_SETTINGS = {
  workDuration: 30,
  shortBreak: 5,
  longBreak: 15,
  sessionsUntilLong: 4,
  multiplier: 1.5,
};

export function usePomodoro() {
  const [settings, setSettingsState] = useState(() => {
    try {
      const saved = localStorage.getItem('focusClockSettings');
      return saved ? { ...DEFAULT_SETTINGS, ...JSON.parse(saved) } : DEFAULT_SETTINGS;
    } catch {
      return DEFAULT_SETTINGS;
    }
  });

  const [phase, setPhase] = useState('IDLE');
  const [isRunning, setIsRunning] = useState(false);
  const [timeLeft, setTimeLeft] = useState(() => {
    try {
      const saved = localStorage.getItem('focusClockSettings');
      const s = saved ? { ...DEFAULT_SETTINGS, ...JSON.parse(saved) } : DEFAULT_SETTINGS;
      return s.workDuration * 60;
    } catch {
      return DEFAULT_SETTINGS.workDuration * 60;
    }
  });
  const [sessionCount, setSessionCount] = useState(0);
  const [displayTime, setDisplayTime] = useState(new Date());
  const [realTime, setRealTime] = useState(new Date());

  // Mutable refs for interval — avoids stale closure
  const ref = useRef({
    phase: 'IDLE',
    isRunning: false,
    sessionStartTime: null,   // Date.now() when current run started
    sessionBaseTime: null,    // Date.now() when work session first started
    accumulatedSecs: 0,       // seconds elapsed before last pause
    settings: DEFAULT_SETTINGS,
    sessionCount: 0,
  });

  // Keep ref in sync
  ref.current.phase = phase;
  ref.current.isRunning = isRunning;
  ref.current.settings = settings;
  ref.current.sessionCount = sessionCount;

  useEffect(() => {
    localStorage.setItem('focusClockSettings', JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    const id = setInterval(() => {
      const r = ref.current;
      const now = Date.now();

      setRealTime(new Date(now));

      if (!r.isRunning || !r.sessionStartTime) {
        if (r.phase === 'WORK' && r.sessionBaseTime !== null) {
          // Paused during work — show frozen accelerated time
          const elapsed = r.accumulatedSecs;
          const fakeMs = elapsed * 1000 * r.settings.multiplier;
          setDisplayTime(new Date(r.sessionBaseTime + fakeMs));
        } else {
          setDisplayTime(new Date(now));
        }
        return;
      }

      const elapsedReal = (now - r.sessionStartTime) / 1000 + r.accumulatedSecs;

      if (r.phase === 'WORK') {
        const fakeMs = elapsedReal * 1000 * r.settings.multiplier;
        setDisplayTime(new Date(r.sessionBaseTime + fakeMs));

        const remaining = r.settings.workDuration * 60 - elapsedReal;
        if (remaining <= 0) {
          // Work complete
          const newCount = r.sessionCount + 1;
          const isLong = newCount % r.settings.sessionsUntilLong === 0;
          const nextPhase = isLong ? 'LONG_BREAK' : 'SHORT_BREAK';
          const nextDuration = isLong ? r.settings.longBreak : r.settings.shortBreak;

          ref.current.isRunning = false;
          ref.current.sessionStartTime = null;
          ref.current.accumulatedSecs = 0;

          setIsRunning(false);
          setSessionCount(newCount);
          setPhase(nextPhase);
          setTimeLeft(nextDuration * 60);
          setDisplayTime(new Date(now));
          if (navigator.vibrate) navigator.vibrate([200, 100, 200]);
        } else {
          setTimeLeft(Math.ceil(remaining));
        }
      } else if (r.phase === 'SHORT_BREAK' || r.phase === 'LONG_BREAK') {
        setDisplayTime(new Date(now));
        const duration = r.phase === 'SHORT_BREAK' ? r.settings.shortBreak : r.settings.longBreak;
        const remaining = duration * 60 - elapsedReal;
        if (remaining <= 0) {
          ref.current.isRunning = false;
          ref.current.sessionStartTime = null;
          ref.current.accumulatedSecs = 0;
          ref.current.sessionBaseTime = null;

          setIsRunning(false);
          setPhase('IDLE');
          setTimeLeft(r.settings.workDuration * 60);
          if (navigator.vibrate) navigator.vibrate([100, 50, 100]);
        } else {
          setTimeLeft(Math.ceil(remaining));
        }
      }
    }, 50);

    return () => clearInterval(id);
  }, []);

  const start = useCallback(() => {
    const r = ref.current;
    const now = Date.now();

    if (r.phase === 'IDLE') {
      ref.current.sessionStartTime = now;
      ref.current.sessionBaseTime = now;
      ref.current.accumulatedSecs = 0;
      ref.current.isRunning = true;
      setPhase('WORK');
      setTimeLeft(r.settings.workDuration * 60);
      setIsRunning(true);
    } else if (r.phase === 'SHORT_BREAK' || r.phase === 'LONG_BREAK') {
      ref.current.sessionStartTime = now;
      ref.current.accumulatedSecs = 0;
      ref.current.isRunning = true;
      setIsRunning(true);
    }
  }, []);

  const pause = useCallback(() => {
    const r = ref.current;
    if (!r.isRunning || !r.sessionStartTime) return;
    const elapsed = (Date.now() - r.sessionStartTime) / 1000 + r.accumulatedSecs;
    ref.current.accumulatedSecs = elapsed;
    ref.current.sessionStartTime = null;
    ref.current.isRunning = false;
    setIsRunning(false);
  }, []);

  const resume = useCallback(() => {
    const now = Date.now();
    ref.current.sessionStartTime = now;
    ref.current.isRunning = true;
    setIsRunning(true);
  }, []);

  const reset = useCallback(() => {
    ref.current.isRunning = false;
    ref.current.sessionStartTime = null;
    ref.current.sessionBaseTime = null;
    ref.current.accumulatedSecs = 0;
    const { settings } = ref.current;
    setIsRunning(false);
    setPhase('IDLE');
    setTimeLeft(settings.workDuration * 60);
  }, []);

  const skipBreak = useCallback(() => {
    ref.current.isRunning = false;
    ref.current.sessionStartTime = null;
    ref.current.accumulatedSecs = 0;
    ref.current.sessionBaseTime = null;
    const { settings } = ref.current;
    setIsRunning(false);
    setPhase('IDLE');
    setTimeLeft(settings.workDuration * 60);
  }, []);

  const setSettings = useCallback((newSettings) => {
    setSettingsState(newSettings);
    ref.current.settings = newSettings;
    if (ref.current.phase === 'IDLE') {
      setTimeLeft(newSettings.workDuration * 60);
    }
  }, []);

  return {
    phase,
    timeLeft,
    isRunning,
    displayTime,
    realTime,
    sessionCount,
    settings,
    setSettings,
    start,
    pause,
    resume,
    reset,
    skipBreak,
  };
}
