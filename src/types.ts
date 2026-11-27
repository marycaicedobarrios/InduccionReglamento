export type UserRole = 'apprentice' | 'instructor';

export type AppSection =
  | 'inicio'
  | 'identidad'
  | 'reglamento'
  | 'evaluacion'
  | 'sala-viva'
  | 'instructor';

export type AxisId =
  | 'identidad'
  | 'derechos_deberes'
  | 'faltas_debido_proceso'
  | 'etapa_tramites';

export type CohortSchedule = 'Diurna' | 'Nocturna' | 'Mixta';
export type CohortStatus = 'Activa' | 'Finalizada';

export interface Cohort {
  id: string;
  code: string;
  program: string;
  center: string;
  schedule: CohortSchedule;
  status: CohortStatus;
  instructorName: string;
  createdAt: string;
  apprenticesCount?: number;
  evaluationsCount?: number;
  averagePercentage?: number;
  averagePoints?: number;
}

export interface ApprenticeProfile {
  id: string;
  cohortId: string;
  fullName: string;
  documentNumber: string;
  documentMasked: string;
  email: string;
  createdAt: string;
  updatedAt: string;
  attemptsCount?: number;
  bestPercentage?: number;
  bestPoints?: number;
}

export interface ApprenticeSession {
  id: string;
  cohortId: string;
  cohortCode: string;
  cohortProgram: string;
  fullName: string;
  documentNumber: string;
  documentMasked: string;
  email: string;
  attemptsCount: number;
  bestPercentage: number;
  bestPoints: number;
}

export interface AxisScore {
  axisId: AxisId;
  correct: number;
  total: number;
  percentage: number;
}

export interface EvaluationRecord {
  id: string;
  cohortId: string;
  apprenticeId: string;
  apprenticeName: string;
  documentMasked: string;
  documentNumber?: string;
  email?: string;
  attemptNumber: number;
  score: number;
  maxScore: number;
  percentage: number;
  gamificationPoints: number;
  maxStreak: number;
  levelTitle: string;
  earnedBadges: string[];
  durationSeconds: number;
  answers: Record<string, string>;
  axisBreakdown: Record<AxisId, AxisScore>;
  createdAt: string;
}

export interface BadgeDefinition {
  id: string;
  title: string;
  description: string;
  criterion: string;
}

export interface LeaderboardEntry {
  rank: number;
  apprenticeName: string;
  documentMasked: string;
  levelTitle: string;
  gamificationPoints: number;
  percentage: number;
  maxStreak: number;
  earnedBadgesCount: number;
  durationSeconds: number;
  createdAt: string;
}

export interface TopicGapInsight {
  questionId: string;
  axisId: AxisId;
  topicLabel: string;
  errorRate: number;
  incorrectCount: number;
  totalAttempts: number;
  pedagogicalTip: string;
}

export interface EvaluationAnalytics {
  totalEvaluations: number;
  averagePercentage: number;
  averagePoints: number;
  passRate: number;
  weakestAxis: {
    axisId: AxisId;
    label: string;
    averagePercentage: number;
  } | null;
  axisAverages: Record<
    AxisId,
    {
      label: string;
      averagePercentage: number;
      totalCorrect: number;
      totalQuestions: number;
    }
  >;
  topGaps: TopicGapInsight[];
}

export interface CohortComparisonRow {
  cohortId: string;
  code: string;
  program: string;
  schedule: CohortSchedule;
  status: CohortStatus;
  registeredApprentices: number;
  evaluatedApprentices: number;
  totalAttempts: number;
  averagePercentage: number;
  averagePoints: number;
  passRate: number;
  weakestAxisLabel: string;
}

export interface MediaVideoConfig {
  key: 'anthem' | 'institutional';
  title: string;
  description: string;
  youtubeUrl: string;
  videoId: string;
  updatedAt: string;
}

export interface MediaSettings {
  anthem: MediaVideoConfig;
  institutional: MediaVideoConfig;
}

export interface InstructorAuthStatus {
  authenticated: boolean;
  mode: 'open' | 'env' | 'claimed' | 'unclaimed';
  username?: string;
}

export type LivePromptMode = 'poll' | 'scale' | 'wall';

export interface LivePromptOption {
  id: string;
  label: string;
}

export interface LivePrompt {
  id: string;
  mode: LivePromptMode;
  category: string;
  title: string;
  scenario: string;
  guidingQuestion: string;
  options?: LivePromptOption[];
  normativeReference: string;
}

export interface LiveResponseEntry {
  id: string;
  promptId: string;
  participantId: string;
  participantName: string;
  optionId?: string;
  text?: string;
  highlighted?: boolean;
  submittedAt: string;
}

export interface LiveParticipant {
  id: string;
  name: string;
  role: 'instructor' | 'apprentice';
  connectedAt: string;
}

export interface LiveRoomState {
  code: string;
  title: string;
  cohortId: string;
  cohortCode: string;
  cohortProgram: string;
  instructorName: string;
  status: 'active' | 'closed';
  activePrompt: LivePrompt;
  revealed: boolean;
  participants: LiveParticipant[];
  responses: LiveResponseEntry[];
  createdAt: string;
}
