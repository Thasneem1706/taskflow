import type { TeamMember } from '../types';

const COLORS = [
  'bg-amber-100 text-amber-800',
  'bg-violet-100 text-violet-700',
  'bg-rose-100 text-rose-700',
  'bg-indigo-100 text-indigo-700',
  'bg-emerald-100 text-emerald-700',
  'bg-sky-100 text-sky-800',
  'bg-orange-100 text-orange-800',
  'bg-teal-100 text-teal-800',
  'bg-fuchsia-100 text-fuchsia-700',
  'bg-lime-100 text-lime-800',
];

/**
 * Gives every member their own avatar colour. The id picks it, so it stays the same between
 * visits; a member whose colour is taken gets the next free one. Colours repeat only once
 * there are more members than colours.
 */
export function memberColors(members: TeamMember[]) {
  const colors = new Map<string, string>();
  const used = new Set<number>();
  // Oldest first, so adding a member never changes anyone else's colour.
  for (const { id } of [...members].sort((a, b) => a.createdAt.localeCompare(b.createdAt))) {
    let index = Number.parseInt(id.slice(-6), 16) % COLORS.length;
    while (used.size < COLORS.length && used.has(index)) index = (index + 1) % COLORS.length;
    used.add(index);
    colors.set(id, COLORS[index]);
  }
  return colors;
}
