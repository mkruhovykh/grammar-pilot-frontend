export type CefrLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';

export type FeedbackStyle = 'DIRECT' | 'ENCOURAGING' | 'ACADEMIC';
export type ExplanationDepth = 'BRIEF' | 'STANDARD' | 'DEEP_DIVE';
export type HintBehaviour = 'OFF' | 'NUDGE' | 'SHOW_ANSWER';

export interface UserPreferencesDto {
  feedbackStyle: FeedbackStyle;
  explanationDepth: ExplanationDepth;
  hintBehaviour: HintBehaviour;
  dailyExerciseCount: number;
}

export interface UpdatePreferencesRequest {
  feedbackStyle: FeedbackStyle;
  explanationDepth: ExplanationDepth;
  hintBehaviour: HintBehaviour;
  dailyExerciseCount: number;
}

export type ExerciseType =
  | 'FILL_IN_THE_BLANK'
  | 'FIX_THE_ERROR'
  | 'TRANSLATE'
  | 'REPHRASE'
  | 'DIALOGUE_TURN'
  | 'BRANCHING_DIALOGUE'
  | 'PHRASE_BANK_APPLY'
  | 'OPEN_PRODUCTION';

export type SessionMode = 'GRAMMAR' | 'SCENARIO';

export interface UserProfileDto {
  id: string;
  email: string;
  level: CefrLevel;
}

export interface ExerciseDto {
  id: string;
  type: ExerciseType;
  level: CefrLevel;
  topic: string;
  instruction: string;
  text: string;
  tags: string[];
  dialogueId?: string;
  stepIndex?: number;
}

export interface CheckAnswerRequest {
  answer: string;
}

export interface ErrorDetailDto {
  fragment: string;
  correction: string;
  explanation: string;
  grammarTag: string;
}

export interface CheckResultDto {
  correct: boolean;
  errors: ErrorDetailDto[];
  nativeVersion?: string;
  explanation: string;
}

export interface WeakSpotDto {
  tag: string;
  errorCount: number;
  lastSeen: string;
}

export interface HistoryEntryDto {
  id: string;
  exerciseId: string;
  topic: string;
  exerciseType: ExerciseType;
  answer: string;
  correct: boolean;
  errorTags: string[];
  answeredAt: string;
}

export interface PageResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

export type SessionStatus = 'IN_PROGRESS' | 'COMPLETED';

export interface SessionDto {
  id: string;
  topic: string;
  level: CefrLevel;
  type: ExerciseType;
  status: SessionStatus;
  exercises: ExerciseDto[];
}

export interface StartSessionRequest {
  topic: string;
  level: CefrLevel;
  type: ExerciseType;
  mode: SessionMode;
  size: number;
}

export interface SubmitAnswerItem {
  exerciseId: string;
  answer: string;
}

export interface SubmitSessionRequest {
  answers: SubmitAnswerItem[];
}

export interface SessionReviewItemDto {
  exercise: ExerciseDto;
  answer: string;
  feedback: CheckResultDto;
}

export interface TagCountDto {
  tag: string;
  count: number;
}

export interface SessionSummaryDto {
  score: number;
  total: number;
  accuracy: number;
  durationSec?: number;
  topGrammarTags: TagCountDto[];
}

export interface SessionReviewDto {
  id: string;
  topic: string;
  level: CefrLevel;
  type: ExerciseType;
  mode: SessionMode;
  summary: SessionSummaryDto;
  items: SessionReviewItemDto[];
}

export interface SessionHistoryDto {
  id: string;
  topic: string;
  level: CefrLevel;
  type: ExerciseType;
  mode: SessionMode;
  total: number;
  correct: number;
  createdAt: string;
}

export type TutorRole = 'USER' | 'ASSISTANT';

export interface TutorMessageDto {
  id: string;
  role: TutorRole;
  content: string;
  createdAt: string;
}

export interface TutorMessageRequest {
  content: string;
}
