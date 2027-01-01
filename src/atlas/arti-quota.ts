export type ArtiQuota = { left: number; limit: number; scope: 'personal' | 'shared' };

/** Name the allowance with the fewest questions remaining; ties use the personal allowance. */
export function remainingQuota(max: number[], hits: number[]): ArtiQuota {
  let at = 0;
  const remaining = max.map((limit, i) => Math.max(0, limit - (hits[i] ?? 0)));
  remaining.forEach((left, i) => { if (left < (remaining[at] ?? 0)) at = i; });
  return { left: remaining[at] ?? 0, limit: max[at] ?? 0, scope: at === 0 ? 'personal' : 'shared' };
}

export function quotaLine(q: ArtiQuota): string {
  return q.scope === 'shared'
    ? `${q.left} of ${q.limit} shared invite-link questions left today.`
    : `${q.left} of ${q.limit} personal questions left today.`;
}