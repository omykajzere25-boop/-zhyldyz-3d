import { useCallback, useEffect, useState } from 'react';
import {
  MAX_SELF_CHECK_SCORE,
  MAX_TASK1_SCORE,
  MAX_TASK2_SCORE,
  MAX_TASK3_SCORE,
  MAX_TASK4_SCORE,
  MAX_TOTAL_SCORE,
  SECTION_THEORY,
} from '../data/educationData';
import type { SectionId } from '../types/lesson';

const STORAGE_KEY = '3d-lab-lesson-progress-v1';

export interface PracticeProgress {
  chosenModelId: string;
  exploredModel: boolean;
  viewedPanorama: boolean;
  vrArAnswer: 'vr' | 'ar' | 'both' | null;
  conclusion: string;
  completed: boolean;
}

export interface StoredProgress {
  completedSections: SectionId[];
  selfCheckAnswers: Partial<Record<SectionId, number>>;
  taskScores: {
    task1: number | null;
    task2: number | null;
    task3: number | null;
    task4: number | null;
  };
  practice: PracticeProgress;
  selfRating: number | null;
}

const DEFAULT_PROGRESS: StoredProgress = {
  completedSections: [],
  selfCheckAnswers: {},
  taskScores: {
    task1: null,
    task2: null,
    task3: null,
    task4: null,
  },
  practice: {
    chosenModelId: 'cube',
    exploredModel: false,
    viewedPanorama: false,
    vrArAnswer: null,
    conclusion: '',
    completed: false,
  },
  selfRating: null,
};

function loadInitialProgress(): StoredProgress {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<StoredProgress>;
    return {
      ...DEFAULT_PROGRESS,
      ...parsed,
      taskScores: {
        ...DEFAULT_PROGRESS.taskScores,
        ...(parsed.taskScores ?? {}),
      },
      practice: {
        ...DEFAULT_PROGRESS.practice,
        ...(parsed.practice ?? {}),
      },
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function useLessonProgress() {
  const [progress, setProgress] = useState<StoredProgress>(loadInitialProgress);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota / privacy mode errors
    }
  }, [progress]);

  const markSectionCompleted = useCallback((id: SectionId) => {
    setProgress((prev) => {
      if (prev.completedSections.includes(id)) return prev;
      return {
        ...prev,
        completedSections: [...prev.completedSections, id],
      };
    });
  }, []);

  const toggleSectionCompleted = useCallback((id: SectionId) => {
    setProgress((prev) => {
      const exists = prev.completedSections.includes(id);
      return {
        ...prev,
        completedSections: exists
          ? prev.completedSections.filter((s) => s !== id)
          : [...prev.completedSections, id],
      };
    });
  }, []);

  const answerSelfCheck = useCallback((sectionId: SectionId, optionIndex: number) => {
    setProgress((prev) => ({
      ...prev,
      selfCheckAnswers: {
        ...prev.selfCheckAnswers,
        [sectionId]: optionIndex,
      },
    }));
  }, []);

  const setTaskScore = useCallback(
    (taskKey: 'task1' | 'task2' | 'task3' | 'task4', score: number | null) => {
      setProgress((prev) => {
        const nextScores = { ...prev.taskScores, [taskKey]: score };
        const allDone =
          nextScores.task1 !== null &&
          nextScores.task2 !== null &&
          nextScores.task3 !== null &&
          nextScores.task4 !== null;
        return {
          ...prev,
          taskScores: nextScores,
          completedSections:
            allDone && !prev.completedSections.includes('tasks')
              ? [...prev.completedSections, 'tasks']
              : prev.completedSections,
        };
      });
    },
    []
  );

  const updatePractice = useCallback((patch: Partial<PracticeProgress>) => {
    setProgress((prev) => {
      const nextPractice = { ...prev.practice, ...patch };
      const shouldCompleteSection =
        nextPractice.completed && !prev.completedSections.includes('practice');
      return {
        ...prev,
        practice: nextPractice,
        completedSections: shouldCompleteSection
          ? [...prev.completedSections, 'practice']
          : prev.completedSections,
      };
    });
  }, []);

  const setSelfRating = useCallback((rating: number) => {
    setProgress((prev) => ({
      ...prev,
      selfRating: rating,
      completedSections: prev.completedSections.includes('summary')
        ? prev.completedSections
        : [...prev.completedSections, 'summary'],
    }));
  }, []);

  const resetAllProgress = useCallback(() => {
    setProgress(DEFAULT_PROGRESS);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  }, []);

  // Derived score totals
  const selfCheckScore = (['modeling', 'panorama', 'tour', 'vr-ar'] as SectionId[]).reduce(
    (sum, id) => {
      const chosen = progress.selfCheckAnswers[id];
      const correct = SECTION_THEORY[id]?.selfCheck.correctIndex;
      return sum + (chosen !== undefined && chosen === correct ? 1 : 0);
    },
    0
  );

  const tasksTotalScore =
    (progress.taskScores.task1 ?? 0) +
    (progress.taskScores.task2 ?? 0) +
    (progress.taskScores.task3 ?? 0) +
    (progress.taskScores.task4 ?? 0);

  const totalScore = selfCheckScore + tasksTotalScore;

  const tasksCompletedCount = (['task1', 'task2', 'task3', 'task4'] as const).filter(
    (k) => progress.taskScores[k] !== null
  ).length;

  return {
    progress,
    markSectionCompleted,
    toggleSectionCompleted,
    answerSelfCheck,
    setTaskScore,
    updatePractice,
    setSelfRating,
    resetAllProgress,
    selfCheckScore,
    tasksTotalScore,
    totalScore,
    tasksCompletedCount,
    maxScores: {
      selfCheck: MAX_SELF_CHECK_SCORE,
      task1: MAX_TASK1_SCORE,
      task2: MAX_TASK2_SCORE,
      task3: MAX_TASK3_SCORE,
      task4: MAX_TASK4_SCORE,
      total: MAX_TOTAL_SCORE,
    },
  };
}
