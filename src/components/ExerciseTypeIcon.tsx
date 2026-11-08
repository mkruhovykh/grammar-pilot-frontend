import { Icon } from './Icon';
import type { ExerciseType } from '../api/types';

const config: Record<string, { icon: string; tone: string }> = {
  FILL_IN_THE_BLANK: { icon: 'edit', tone: 'sky' },
  FIX_THE_ERROR: { icon: 'pen', tone: 'coral' },
  TRANSLATE: { icon: 'book2', tone: 'green' },
  REPHRASE: { icon: 'refresh', tone: 'amber' },
  DIALOGUE_TURN: { icon: 'message', tone: 'sky' },
  BRANCHING_DIALOGUE: { icon: 'messages', tone: 'amber' },
  PHRASE_BANK_APPLY: { icon: 'sparkle', tone: 'green' },
  OPEN_PRODUCTION: { icon: 'writing', tone: 'coral' },
};

const bgMap: Record<string, string> = {
  sky: 'oklch(0.94 0.04 235)',
  coral: 'var(--coral-100)',
  green: 'var(--green-100)',
  amber: 'var(--amber-100)',
};

const fgMap: Record<string, string> = {
  sky: 'var(--sky-700)',
  coral: 'var(--coral-700)',
  green: 'var(--green-700)',
  amber: 'var(--amber-700)',
};

interface Props {
  type: ExerciseType;
  size?: number;
}

export function ExerciseTypeIcon({ type, size = 18 }: Props) {
  const m = config[type] || { icon: 'sparkle', tone: 'sky' };
  return (
    <span style={{
      width: size + 14, height: size + 14, borderRadius: 8,
      background: bgMap[m.tone], color: fgMap[m.tone],
      display: 'grid', placeItems: 'center', flexShrink: 0
    }}>
      <Icon name={m.icon} size={size} />
    </span>
  );
}

export function typeLabel(t: ExerciseType): string {
  return {
    FILL_IN_THE_BLANK: 'Fill the blank',
    FIX_THE_ERROR: 'Fix the error',
    TRANSLATE: 'Translate',
    REPHRASE: 'Rephrase',
    DIALOGUE_TURN: 'Dialogue turn',
    BRANCHING_DIALOGUE: 'Branching dialogue',
    PHRASE_BANK_APPLY: 'Phrase bank',
    OPEN_PRODUCTION: 'Open production',
  }[t] || t;
}
