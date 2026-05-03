import type {
  CefrLevel,
  CheckAnswerRequest,
  UpdatePreferencesRequest,
  UserPreferencesDto,
  CheckResultDto,
  ExerciseDto,
  ExerciseType,
  HistoryEntryDto,
  PageResponse,
  SessionDto,
  SessionHistoryDto,
  SessionReviewDto,
  StartSessionRequest,
  SubmitSessionRequest,
  TutorMessageDto,
  TutorMessageRequest,
  UserProfileDto,
  WeakSpotDto,
} from './types';

const BASE = import.meta.env.VITE_API_URL ?? '';

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...init,
  });
  if (!res.ok) {
    const body = await res.json().catch(() => null);
    throw new Error(body?.detail ?? `${res.status} ${res.statusText}`);
  }
  if (res.status === 204) return undefined as T;
  return res.json();
}

export const api = {
  exercises: {
    list(params: { level?: CefrLevel; type?: ExerciseType; page?: number; size?: number }) {
      const q = new URLSearchParams();
      if (params.level) q.set('level', params.level);
      if (params.type) q.set('type', params.type);
      q.set('page', String(params.page ?? 0));
      q.set('size', String(params.size ?? 20));
      return request<PageResponse<ExerciseDto>>(`/api/v1/exercises?${q}`);
    },

    check(id: string, body: CheckAnswerRequest) {
      return request<CheckResultDto>(`/api/v1/exercises/${id}/check`, {
        method: 'POST',
        body: JSON.stringify(body),
      });
    },

    topics() {
      return request<string[]>('/api/v1/exercises/topics');
    },
  },

  users: {
    me() {
      return request<UserProfileDto>('/api/v1/users/me');
    },

    updateProfile(level: CefrLevel) {
      return request<UserProfileDto>('/api/v1/users/me', {
        method: 'PATCH',
        body: JSON.stringify({ level }),
      });
    },

    getPreferences() {
      return request<UserPreferencesDto>('/api/v1/users/me/preferences');
    },

    updatePreferences(body: UpdatePreferencesRequest) {
      return request<UserPreferencesDto>('/api/v1/users/me/preferences', {
        method: 'PUT',
        body: JSON.stringify(body),
      });
    },

    weakSpots(limit = 10) {
      return request<WeakSpotDto[]>(`/api/v1/users/me/weak-spots?limit=${limit}`);
    },

    history(params: { page?: number; size?: number }) {
      const q = new URLSearchParams();
      q.set('page', String(params.page ?? 0));
      q.set('size', String(params.size ?? 20));
      return request<PageResponse<HistoryEntryDto>>(`/api/v1/users/me/history?${q}`);
    },
  },

  sessions: {
    history(size = 50) {
      return request<SessionHistoryDto[]>(`/api/v1/sessions?size=${size}`);
    },

    review(id: string) {
      return request<SessionReviewDto>(`/api/v1/sessions/${id}`);
    },

    start(body: StartSessionRequest) {
      return request<SessionDto>('/api/v1/sessions', {
        method: 'POST',
        body: JSON.stringify(body),
      });
    },

    submit(id: string, body: SubmitSessionRequest) {
      return request<SessionReviewDto>(`/api/v1/sessions/${id}/submit`, {
        method: 'POST',
        body: JSON.stringify(body),
      });
    },
  },

  tutor: {
    thread(exerciseId: string) {
      return request<TutorMessageDto[]>(`/api/v1/exercises/${exerciseId}/tutor`);
    },

    ask(exerciseId: string, body: TutorMessageRequest) {
      return request<TutorMessageDto>(`/api/v1/exercises/${exerciseId}/tutor`, {
        method: 'POST',
        body: JSON.stringify(body),
      });
    },

    reset(exerciseId: string) {
      return request<void>(`/api/v1/exercises/${exerciseId}/tutor`, {
        method: 'DELETE',
      });
    },
  },
};
