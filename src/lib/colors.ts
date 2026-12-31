// deterministic color assignment for chart slices by name
const PALETTE = [
  '#10b981',
  '#0ea5e9',
  '#f59e0b',
  '#8b5cf6',
  '#ef4444',
  '#14b8a6',
  '#d97706',
  '#6366f1',
  '#84cc16',
  '#f43f5e',
  '#06b6d4',
  '#a855f7',
];

export function categoryColorFrom(name: string, index: number): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
  return PALETTE[hash % PALETTE.length] ?? PALETTE[index % PALETTE.length];
}
