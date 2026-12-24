export type SectionId =
  | 'home'
  | 'modeling'
  | 'panorama'
  | 'tour'
  | 'vr-ar'
  | 'tasks'
  | 'practice'
  | 'summary';

export type ModuleTier = 'core' | 'extended' | 'meta';

export type ThreeIntegrationKind =
  | 'glb-model-viewer'
  | 'spherical-panorama-viewer'
  | 'virtual-tour-engine';

export interface LessonSection {
  id: SectionId;
  order: number;
  title: string;
  navLabel: string;
  durationMinutes: number;
  tier: ModuleTier;
  shortDescription: string;
  fullDescription: string;
  learningGoals: string[];
  accentKey: 'cyan' | 'sky' | 'turquoise' | 'violet';
  futureModuleKind?: ThreeIntegrationKind;
  futureModuleTitle?: string;
  futureModuleNote?: string;
  plannedComponents?: string[];
}

export interface LessonTimerState {
  activeSectionId: SectionId;
  elapsedSeconds: number;
  sectionElapsedSeconds: number;
  isRunning: boolean;
  totalLessonSeconds: number;
}
