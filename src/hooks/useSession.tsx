import { createContext, useContext, useState, useCallback, useEffect, type ReactNode } from 'react';
import { api } from '../api/client';
import type {
  CefrLevel,
  CheckResultDto,
  ExerciseDto,
  ExerciseType,
  SessionMode,
  SessionReviewDto,
  SessionReviewItemDto,
} from '../api/types';

type Mode = 'batch' | 'single';

interface SessionConfig {
  topic: string;
  level: CefrLevel;
  type: ExerciseType;
  count: number;
  sessionMode: SessionMode;
}

interface SessionState {
  mode: Mode | null;
  sessionId: string | null;
  exercises: ExerciseDto[];
  answers: Record<string, string>;
  currentIndex: number;
  sessionResult: SessionReviewDto | null;
  singleResult: CheckResultDto | null;
  starting: boolean;
  submitting: boolean;
  error: string | null;
}

interface SessionContextValue extends SessionState {
  startSession: (config: SessionConfig) => Promise<boolean>;
  startSingleExercise: (exercise: ExerciseDto) => void;
  setAnswer: (exerciseId: string, answer: string) => void;
  submitSession: () => Promise<SessionReviewDto | null>;
  submitSingle: (answer: string) => Promise<CheckResultDto | null>;
  goToExercise: (index: number) => void;
  exitSession: () => void;
  currentExercise: ExerciseDto | null;
  currentAnswer: string;
  currentResult: SessionReviewItemDto | null;
  isActive: boolean;
  isLastExercise: boolean;
  totalAnswered: number;
}

const initialState: SessionState = {
  mode: null,
  sessionId: null,
  exercises: [],
  answers: {},
  currentIndex: 0,
  sessionResult: null,
  singleResult: null,
  starting: false,
  submitting: false,
  error: null,
};

const STORAGE_KEY = 'gp_session';

function loadPersistedState(): SessionState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return initialState;
    const parsed = JSON.parse(raw) as SessionState;
    // don't restore transient flags
    return { ...parsed, starting: false, submitting: false, sessionResult: null, singleResult: null, error: null };
  } catch {
    return initialState;
  }
}

const SessionContext = createContext<SessionContextValue | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<SessionState>(loadPersistedState);

  useEffect(() => {
    if (state.mode === 'batch' && state.sessionId) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    }
  }, [state]);

  const startSession = useCallback(async (config: SessionConfig): Promise<boolean> => {
    setState({ ...initialState, starting: true });
    try {
      const session = await api.sessions.start({
        topic: config.topic,
        level: config.level,
        type: config.type,
        mode: config.sessionMode,
        size: config.count,
      });
      setState({
        ...initialState,
        mode: 'batch',
        sessionId: session.id,
        exercises: session.exercises,
      });
      return true;
    } catch (e) {
      setState({ ...initialState, error: e instanceof Error ? e.message : 'Что-то пошло не так' });
      return false;
    }
  }, []);

  const startSingleExercise = useCallback((exercise: ExerciseDto) => {
    setState({
      ...initialState,
      mode: 'single',
      exercises: [exercise],
    });
  }, []);

  const setAnswer = useCallback((exerciseId: string, answer: string) => {
    setState(s => ({ ...s, answers: { ...s.answers, [exerciseId]: answer } }));
  }, []);

  const submitSession = useCallback(async (): Promise<SessionReviewDto | null> => {
    if (!state.sessionId) return null;
    setState(s => ({ ...s, submitting: true }));
    try {
      const answersList = state.exercises
        .map(e => ({ exerciseId: e.id, answer: state.answers[e.id] ?? '' }))
        .filter(a => a.answer.trim().length > 0);
      const result = await api.sessions.submit(state.sessionId, { answers: answersList });
      localStorage.removeItem(STORAGE_KEY);
      setState(s => ({ ...s, sessionResult: result, submitting: false, currentIndex: 0 }));
      return result;
    } catch {
      setState(s => ({ ...s, submitting: false }));
      return null;
    }
  }, [state.sessionId, state.exercises, state.answers]);

  const submitSingle = useCallback(async (answer: string): Promise<CheckResultDto | null> => {
    const exercise = state.exercises[0];
    if (!exercise) return null;
    setState(s => ({ ...s, submitting: true }));
    try {
      const result = await api.exercises.check(exercise.id, { answer });
      setState(s => ({
        ...s,
        singleResult: result,
        answers: { ...s.answers, [exercise.id]: answer },
        submitting: false,
      }));
      return result;
    } catch {
      setState(s => ({ ...s, submitting: false }));
      return null;
    }
  }, [state.exercises]);

  const goToExercise = useCallback((index: number) => {
    setState(s => {
      if (index < 0 || index >= s.exercises.length) return s;
      return { ...s, currentIndex: index };
    });
  }, []);

  const exitSession = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setState(initialState);
  }, []);

  const currentExercise = state.exercises[state.currentIndex] ?? null;
  const currentAnswer = currentExercise ? (state.answers[currentExercise.id] ?? '') : '';
  const currentResult = state.sessionResult && currentExercise
    ? state.sessionResult.items.find(r => r.exercise.id === currentExercise.id) ?? null
    : null;
  const isActive = state.exercises.length > 0;
  const isLastExercise = state.currentIndex >= state.exercises.length - 1;
  const totalAnswered = state.exercises.reduce((n, e) => {
    const answer = state.answers[e.id]?.trim() ?? '';
    if (!answer) return n;
    if (e.type === 'FIX_THE_ERROR' && answer === e.text.trim()) return n;
    return n + 1;
  }, 0);

  return (
    <SessionContext.Provider value={{
      ...state,
      startSession,
      startSingleExercise,
      setAnswer,
      submitSession,
      submitSingle,
      goToExercise,
      exitSession,
      currentExercise,
      currentAnswer,
      currentResult,
      isActive,
      isLastExercise,
      totalAnswered,
    }}>
      {children}
    </SessionContext.Provider>
  );
}

export function useSession() {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error('useSession must be inside SessionProvider');
  return ctx;
}
