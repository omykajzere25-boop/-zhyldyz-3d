import { useCallback, useEffect, useRef, useState } from 'react';
import { getSectionById } from '../data/lessonData';
import type { SectionId } from '../types/lesson';

export function formatClock(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

interface UseLessonTimerOptions {
  activeSectionId: SectionId;
  onSectionExpire: (expiredSectionId: SectionId) => void;
}

/**
 * Single centralized countdown timer for the active lesson stage.
 * - Uses at most one active `setInterval` at any moment.
 * - Calculates remaining time from a monotonic wall-clock deadline (`endTimeRef`)
 *   so React re-renders or tab throttling never speed up or duplicate ticks.
 * - Guards auto-expiry with a transition nonce so reaching 00:00 triggers
 *   `onSectionExpire` strictly once per stage session.
 */
export function useLessonTimer({ activeSectionId, onSectionExpire }: UseLessonTimerOptions) {
  const initialTotalSeconds = getSectionById(activeSectionId).durationMinutes * 60;

  const [timerSectionId, setTimerSectionId] = useState<SectionId>(activeSectionId);
  const [remainingSectionSeconds, setRemainingSectionSeconds] = useState(initialTotalSeconds);
  const [isRunning, setIsRunning] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);

  // Refs for atomic single-interval management
  const intervalRef = useRef<number | null>(null);
  const endTimeRef = useRef<number | null>(null);
  const remainingMsRef = useRef<number>(initialTotalSeconds * 1000);
  const activeIdRef = useRef<SectionId>(activeSectionId);
  const lastDisplayedSecRef = useRef<number>(initialTotalSeconds);
  const sessionNonceRef = useRef<number>(0);
  const expiredNonceRef = useRef<number>(-1);
  const onSectionExpireRef = useRef(onSectionExpire);

  useEffect(() => {
    onSectionExpireRef.current = onSectionExpire;
  }, [onSectionExpire]);

  const clearActiveInterval = useCallback(() => {
    if (intervalRef.current !== null) {
      window.clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  // Keep the single interval in sync with `isRunning`
  useEffect(() => {
    clearActiveInterval();

    if (!isRunning) {
      return;
    }

    // Ensure deadline exists whenever running resumes
    if (endTimeRef.current === null) {
      endTimeRef.current = Date.now() + remainingMsRef.current;
    }

    const sessionNonce = sessionNonceRef.current;
    const sectionId = activeIdRef.current;

    const tick = () => {
      if (endTimeRef.current === null) return;
      const msLeft = endTimeRef.current - Date.now();

      if (msLeft <= 0) {
        clearActiveInterval();
        endTimeRef.current = null;
        remainingMsRef.current = 0;

        if (lastDisplayedSecRef.current !== 0) {
          lastDisplayedSecRef.current = 0;
          setRemainingSectionSeconds(0);
        }

        // Fire auto-advance strictly once for this section session
        if (expiredNonceRef.current !== sessionNonce) {
          expiredNonceRef.current = sessionNonce;
          setIsRunning(false);
          onSectionExpireRef.current(sectionId);
        }
        return;
      }

      remainingMsRef.current = msLeft;
      const nextSec = Math.ceil(msLeft / 1000);
      if (nextSec !== lastDisplayedSecRef.current) {
        lastDisplayedSecRef.current = nextSec;
        setRemainingSectionSeconds(nextSec);
      }
    };

    // Run immediate check in case time already elapsed before effect ran
    tick();

    // Create the single interval only if still running and not expired
    if (endTimeRef.current !== null && expiredNonceRef.current !== sessionNonce) {
      intervalRef.current = window.setInterval(tick, 250);
    }

    return clearActiveInterval;
  }, [isRunning, timerSectionId, clearActiveInterval]);

  // Clean up on unmount
  useEffect(() => clearActiveInterval, [clearActiveInterval]);

  /**
   * Stops any running timer immediately and starts a fresh countdown
   * from the target section's configured full duration.
   */
  const startSection = useCallback(
    (sectionId: SectionId) => {
      clearActiveInterval();
      const durationSec = getSectionById(sectionId).durationMinutes * 60;
      const durationMs = durationSec * 1000;

      sessionNonceRef.current += 1;
      expiredNonceRef.current = -1;
      activeIdRef.current = sectionId;
      remainingMsRef.current = durationMs;
      endTimeRef.current = Date.now() + durationMs;
      lastDisplayedSecRef.current = durationSec;

      setTimerSectionId(sectionId);
      setRemainingSectionSeconds(durationSec);
      setHasStarted(true);
      setIsRunning(true);
    },
    [clearActiveInterval]
  );

  const pause = useCallback(() => {
    clearActiveInterval();
    if (endTimeRef.current !== null) {
      const msLeft = Math.max(0, endTimeRef.current - Date.now());
      remainingMsRef.current = msLeft;
      const nextSec = Math.ceil(msLeft / 1000);
      lastDisplayedSecRef.current = nextSec;
      setRemainingSectionSeconds(nextSec);
      endTimeRef.current = null;
    }
    setIsRunning(false);
  }, [clearActiveInterval]);

  const resume = useCallback(() => {
    if (remainingMsRef.current <= 0) {
      startSection(activeIdRef.current);
      return;
    }
    endTimeRef.current = Date.now() + remainingMsRef.current;
    setHasStarted(true);
    setIsRunning(true);
  }, [startSection]);

  const toggle = useCallback(() => {
    if (isRunning) {
      pause();
    } else {
      resume();
    }
  }, [isRunning, pause, resume]);

  const resetSection = useCallback(
    (sectionId?: SectionId) => {
      const targetId = sectionId ?? activeIdRef.current;
      const durationSec = getSectionById(targetId).durationMinutes * 60;
      const durationMs = durationSec * 1000;

      clearActiveInterval();
      sessionNonceRef.current += 1;
      expiredNonceRef.current = -1;
      activeIdRef.current = targetId;
      remainingMsRef.current = durationMs;
      lastDisplayedSecRef.current = durationSec;
      endTimeRef.current = isRunning ? Date.now() + durationMs : null;

      setTimerSectionId(targetId);
      setRemainingSectionSeconds(durationSec);
    },
    [clearActiveInterval, isRunning]
  );

  const stop = useCallback(() => {
    clearActiveInterval();
    endTimeRef.current = null;
    setIsRunning(false);
  }, [clearActiveInterval]);

  const stopAndResetAll = useCallback(() => {
    clearActiveInterval();
    const homeSec = getSectionById('home').durationMinutes * 60;
    sessionNonceRef.current += 1;
    expiredNonceRef.current = -1;
    activeIdRef.current = 'home';
    remainingMsRef.current = homeSec * 1000;
    endTimeRef.current = null;
    lastDisplayedSecRef.current = homeSec;

    setTimerSectionId('home');
    setRemainingSectionSeconds(homeSec);
    setIsRunning(false);
    setHasStarted(false);
  }, [clearActiveInterval]);

  const sectionTotalSeconds = getSectionById(timerSectionId).durationMinutes * 60;

  return {
    remainingSectionSeconds,
    sectionTotalSeconds,
    isRunning,
    hasStarted,
    startSection,
    pause,
    resume,
    toggle,
    resetSection,
    stop,
    stopAndResetAll,
  };
}
