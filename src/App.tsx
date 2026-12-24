import { useCallback, useRef, useState } from 'react';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { LearningSections } from './components/LearningSections';
import { LessonCompletionView } from './components/LessonCompletionView';
import { LessonTimeline } from './components/LessonTimeline';
import { SectionWorkspace } from './components/SectionWorkspace';
import { Sidebar } from './components/Sidebar';
import { LESSON_SECTIONS, getNextSection, getSectionById } from './data/lessonData';
import { useLessonProgress } from './hooks/useLessonProgress';
import { useLessonTimer } from './hooks/useLessonTimer';
import type { SectionId } from './types/lesson';

export default function App() {
  const [activeSectionId, setActiveSectionId] = useState<SectionId>('home');
  const [lessonStarted, setLessonStarted] = useState(false);
  const [lessonCompleted, setLessonCompleted] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const activeSection = getSectionById(activeSectionId);
  const lessonProgress = useLessonProgress();

  // Hold latest timer start/stop helpers in refs so expiry callback has no circular dependency
  const startSectionRef = useRef<(id: SectionId) => void>(() => {});
  const stopTimerRef = useRef<() => void>(() => {});

  const handleSectionExpire = useCallback(
    (expiredSectionId: SectionId) => {
      lessonProgress.markSectionCompleted(expiredSectionId);
      const nextSection = getNextSection(expiredSectionId);

      if (nextSection) {
        setActiveSectionId(nextSection.id);
        setLessonCompleted(false);
        startSectionRef.current(nextSection.id);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        stopTimerRef.current();
        setLessonCompleted(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    [lessonProgress]
  );

  const timer = useLessonTimer({
    activeSectionId,
    onSectionExpire: handleSectionExpire,
  });

  startSectionRef.current = timer.startSection;
  stopTimerRef.current = timer.stop;

  const completedCount = lessonProgress.progress.completedSections.length;
  const completionPercent = Math.round((completedCount / LESSON_SECTIONS.length) * 100);

  const handleSelectSection = useCallback(
    (id: SectionId) => {
      setLessonStarted(true);
      setLessonCompleted(false);
      setActiveSectionId(id);
      timer.startSection(id);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [timer]
  );

  const handleStartLesson = useCallback(() => {
    setLessonStarted(true);
    setLessonCompleted(false);
    setActiveSectionId('home');
    timer.startSection('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [timer]);

  const handleCompleteLesson = useCallback(() => {
    lessonProgress.markSectionCompleted('summary');
    timer.stop();
    setLessonCompleted(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [lessonProgress, timer]);

  const handleViewSummaryAfterComplete = useCallback(() => {
    setLessonCompleted(false);
    setActiveSectionId('summary');
    timer.stop();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [timer]);

  const handleRestartLesson = useCallback(() => {
    setLessonCompleted(false);
    setLessonStarted(true);
    setActiveSectionId('home');
    timer.startSection('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [timer]);

  const handleResetSectionTimer = useCallback(() => {
    timer.resetSection(activeSectionId);
  }, [timer, activeSectionId]);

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
    timer.stopAndResetAll();
    setLessonStarted(false);
    setLessonCompleted(false);
    setActiveSectionId('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [lessonProgress, timer]);

  const handleToggleTimerFromHeader = useCallback(() => {
    if (!lessonStarted) {
      setLessonStarted(true);
      setLessonCompleted(false);
      timer.startSection(activeSectionId);
      return;
    }
    timer.toggle();
  }, [lessonStarted, timer, activeSectionId]);

  const handleTopbarPrimaryAction = useCallback(() => {
    if (lessonCompleted) {
      handleRestartLesson();
      return;
    }
    if (!lessonStarted) {
      handleStartLesson();
      return;
    }
    const nextSection = getNextSection(activeSectionId);
    if (nextSection) {
      handleSelectSection(nextSection.id);
    } else {
      handleCompleteLesson();
    }
  }, [
    lessonCompleted,
    lessonStarted,
    activeSectionId,
    handleRestartLesson,
    handleStartLesson,
    handleSelectSection,
    handleCompleteLesson,
  ]);

  return (
    <div className="min-h-screen bg-transparent text-slate-100">
      <Sidebar
        activeSectionId={activeSectionId}
        completedSections={lessonProgress.progress.completedSections}
        isLessonCompleted={lessonCompleted}
        onSelectSection={handleSelectSection}
        onResetAll={handleResetAll}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex min-h-screen flex-col lg:pl-[264px]">
        <Header
          activeSectionId={activeSectionId}
          hasLessonStarted={lessonStarted}
          isLessonCompleted={lessonCompleted}
          remainingSectionSeconds={timer.remainingSectionSeconds}
          isTimerRunning={timer.isRunning}
          onToggleTimer={handleToggleTimerFromHeader}
          onResetSectionTimer={handleResetSectionTimer}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onPrimaryAction={handleTopbarPrimaryAction}
        />

        <main className="flex-1">
          {lessonCompleted ? (
            <LessonCompletionView
              completedCount={completedCount}
              completionPercent={completionPercent}
              totalScore={lessonProgress.totalScore}
              maxTotalScore={lessonProgress.maxScores.total}
              practiceCompleted={lessonProgress.progress.practice.completed}
              onViewSummary={handleViewSummaryAfterComplete}
              onRestartLesson={handleRestartLesson}
            />
          ) : !lessonStarted && activeSectionId === 'home' ? (
            <>
              <HeroSection
                onStartLesson={handleStartLesson}
                onJumpToTimeline={handleJumpToTimeline}
                onSelectSection={handleSelectSection}
                hasLessonStarted={false}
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
                sectionTotalSeconds={timer.sectionTotalSeconds}
                isTimerRunning={timer.isRunning}
                onToggleTimer={timer.toggle}
                onResetSectionTimer={handleResetSectionTimer}
                onSelectSection={handleSelectSection}
                onCompleteLesson={handleCompleteLesson}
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
              {activeSectionId === 'home' && (
                <LearningSections onSelectSection={handleSelectSection} />
              )}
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
    </div>
  );
}
