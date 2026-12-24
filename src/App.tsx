import { useCallback, useState } from 'react';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { LearningSections } from './components/LearningSections';
import { LessonTimeline } from './components/LessonTimeline';
import { SectionWorkspace } from './components/SectionWorkspace';
import { getSectionById, LESSON_SECTIONS } from './data/lessonData';
import { useLessonProgress } from './hooks/useLessonProgress';
import { useLessonTimer } from './hooks/useLessonTimer';
import type { SectionId } from './types/lesson';

export default function App() {
  const [activeSectionId, setActiveSectionId] = useState<SectionId>('home');
  const activeSection = getSectionById(activeSectionId);

  const timer = useLessonTimer(activeSectionId);
  const lessonProgress = useLessonProgress();

  const completionPercent =
    (lessonProgress.progress.completedSections.length / LESSON_SECTIONS.length) * 100;
  const headerProgressPercent = Math.max(timer.lessonProgressPercent, completionPercent);

  const handleSelectSection = useCallback((id: SectionId) => {
    setActiveSectionId(id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleStartExploring = useCallback(() => {
    timer.start();
    lessonProgress.markSectionCompleted('home');
    const target = document.getElementById('modules');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [timer, lessonProgress]);

  const handleJumpToTimeline = useCallback(() => {
    const target = document.getElementById('timeline');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const handleBackToTop = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleResetAll = useCallback(() => {
    lessonProgress.resetAllProgress();
    timer.reset();
  }, [lessonProgress, timer]);

  return (
    <div className="flex min-h-screen flex-col">
      <Header
        activeSectionId={activeSectionId}
        onSelectSection={handleSelectSection}
        lessonProgressPercent={headerProgressPercent}
        activeSectionOrder={activeSection.order}
        totalSections={LESSON_SECTIONS.length}
        remainingLessonSeconds={timer.remainingLessonSeconds}
        isTimerRunning={timer.isRunning}
        onToggleTimer={timer.toggle}
        onResetTimer={timer.reset}
      />

      <main className="flex-1">
        {activeSectionId === 'home' ? (
          <>
            <HeroSection
              onStartExploring={handleStartExploring}
              onJumpToTimeline={handleJumpToTimeline}
            />
            <LearningSections onSelectSection={handleSelectSection} />
            <LessonTimeline
              activeSectionId={activeSectionId}
              completedSections={lessonProgress.progress.completedSections}
              onSelectSection={handleSelectSection}
            />
          </>
        ) : (
          <>
            <SectionWorkspace
              section={activeSection}
              remainingSectionSeconds={timer.remainingSectionSeconds}
              isTimerRunning={timer.isRunning}
              onToggleTimer={timer.toggle}
              onSelectSection={handleSelectSection}
              progress={lessonProgress.progress}
              selfCheckScore={lessonProgress.selfCheckScore}
              tasksTotalScore={lessonProgress.tasksTotalScore}
              totalScore={lessonProgress.totalScore}
              maxScores={lessonProgress.maxScores}
              onToggleSectionCompleted={lessonProgress.toggleSectionCompleted}
              onAnswerSelfCheck={lessonProgress.answerSelfCheck}
              onSetTaskScore={lessonProgress.setTaskScore}
              onUpdatePractice={lessonProgress.updatePractice}
              onSetSelfRating={lessonProgress.setSelfRating}
              onResetAllProgress={handleResetAll}
            />
            <LessonTimeline
              activeSectionId={activeSectionId}
              completedSections={lessonProgress.progress.completedSections}
              onSelectSection={handleSelectSection}
            />
          </>
        )}
      </main>

      <Footer onBackToTop={handleBackToTop} />
    </div>
  );
}
