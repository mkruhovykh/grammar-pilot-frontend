import type { WeakSpotDto } from '../api/types';

export interface HeatRow {
  label: string;
  cells: { v: number; tag: string }[];
}

export interface WeakCategory {
  id: string;
  label: string;
  total: number;
  peak: string;
  subs: { tag: string; n: number }[];
}

const CATEGORY_RULES: { id: string; label: string; match: (tag: string) => boolean }[] = [
  { id: 'articles', label: 'Articles', match: t => /article|determiner|a_an|the_/i.test(t) },
  { id: 'tenses', label: 'Tenses', match: t => /tense|perfect|continuous|past|present|future|narrative/i.test(t) },
  { id: 'prepositions', label: 'Prepositions', match: t => /prep/i.test(t) },
  { id: 'agreement', label: 'Agreement', match: t => /agree|subject_verb|collective|plural|either|neither/i.test(t) },
  { id: 'conditionals', label: 'Conditionals', match: t => /cond|if_/i.test(t) },
  { id: 'modals', label: 'Modals', match: t => /modal|should|must|have_to|can_|may_|might|could/i.test(t) },
  { id: 'word_order', label: 'Word order', match: t => /order|adverb_pos|inversion/i.test(t) },
  { id: 'pronouns', label: 'Pronouns', match: t => /pronoun|relative_pronoun/i.test(t) },
  { id: 'punctuation', label: 'Punctuation', match: t => /punct|comma|apostrophe/i.test(t) },
];

function categorize(tag: string): { id: string; label: string } {
  const rule = CATEGORY_RULES.find(r => r.match(tag));
  if (rule) return { id: rule.id, label: rule.label };
  const head = tag.split('_')[0] || tag;
  return { id: head, label: head.charAt(0).toUpperCase() + head.slice(1).replace(/_/g, ' ') };
}

export function buildCategories(weakSpots: WeakSpotDto[]): WeakCategory[] {
  const map = new Map<string, WeakCategory>();
  for (const ws of weakSpots) {
    const { id, label } = categorize(ws.tag);
    let cat = map.get(id);
    if (!cat) {
      cat = { id, label, total: 0, peak: ws.tag, subs: [] };
      map.set(id, cat);
    }
    cat.total += ws.errorCount;
    cat.subs.push({ tag: ws.tag, n: ws.errorCount });
    if (ws.errorCount > (cat.subs.find(s => s.tag === cat!.peak)?.n ?? 0)) {
      cat.peak = ws.tag;
    }
  }
  return Array.from(map.values())
    .map(c => ({ ...c, subs: c.subs.sort((a, b) => b.n - a.n) }))
    .sort((a, b) => b.total - a.total);
}

export function buildHeatData(weakSpots: WeakSpotDto[]): HeatRow[] {
  if (weakSpots.length === 0) return [];
  const maxCount = Math.max(...weakSpots.map(w => w.errorCount), 1);
  const rows: HeatRow[] = [];
  const chunkSize = 8;

  for (let i = 0; i < weakSpots.length; i += chunkSize) {
    const chunk = weakSpots.slice(i, i + chunkSize);
    const label = chunk[0]?.tag.split('_')[0] ?? `Group ${i / chunkSize + 1}`;
    const cells = chunk.map(ws => ({
      v: Math.min(5, Math.round((ws.errorCount / maxCount) * 5)),
      tag: ws.tag,
    }));
    while (cells.length < chunkSize) cells.push({ v: 0, tag: '' });
    rows.push({ label, cells });
  }
  return rows;
}
