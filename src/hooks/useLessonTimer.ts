import { useCallback, useEffect, useState } from 'react';
import { getSectionById, TOTAL_LESSON_MINUTES } from '../data/lessonData';
import type { SectionId } from '../types/lesson';

export function formatClock(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function useLessonTimer(activeSectionId: SectionId) {
  const totalLessonSeconds = TOTAL_LESSON_MINUTES * 60;
  const activeSection = getSectionById(activeSectionId);
  const sectionTotalSeconds = activeSection.durationMinutes * 60;

  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [sectionElapsedSeconds, setSectionElapsedSeconds] = useState(0);
  const [isRunning, setIsRunning] = useState(false);

  useEffect(() => {
    setSectionElapsedSeconds(0);
  }, [activeSectionId]);

  useEffect(() => {
    if (!isRunning) return;
    const id = window.setInterval(() => {
      setElapsedSeconds((prev) => Math.min(totalLessonSeconds, prev + 1));
      setSectionElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [isRunning, totalLessonSeconds]);

  const toggle = useCallback(() => {
    setIsRunning((prev) => !prev);
  }, []);

  const reset = useCallback(() => {
    setIsRunning(false);
    setElapsedSeconds(0);
    setSectionElapsedSeconds(0);
  }, []);

  const start = useCallback(() => {
    setIsRunning(true);
  }, []);

  const remainingSectionSeconds = Math.max(0, sectionTotalSeconds - sectionElapsedSeconds);
  const remainingLessonSeconds = Math.max(0, totalLessonSeconds - elapsedSeconds);
  const lessonProgressPercent = Math.min(100, (elapsedSeconds / totalLessonSeconds) * 100);

  return {
    elapsedSeconds,
    sectionElapsedSeconds,
    remainingSectionSeconds,
    remainingLessonSeconds,
    sectionTotalSeconds,
    totalLessonSeconds,
    lessonProgressPercent,
    isRunning,
    toggle,
    start,
    reset,
  };
}
