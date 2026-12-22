export const paths = [
  'M12 1C10 5 2 9 2 14c0 5 5 7 9 3q0 3-3 6h8q-3-3-3-6c4 4 9 2 9-3 0-5-8-9-10-13',
  'M12 22C10 18 1 13 1 7.7 1 .8 9 .2 12 6c3-5.8 11-5.2 11 1.7C23 13 14 18 12 22',
  'M12 0 21 12 12 24 3 12Z',
  'M10 10C3 5 12-3 16 3c2 3 0 6-2 7 9-4 12 8 4 9-2 0-4-1-5-3q0 4 3 7H8q3-3 3-7c-1 2-3 3-5 3C-2 18 1 6 10 10',
]
export function court(k: string, second = false) {
  const a = k === 'J',
    b = k === 'Q',
    red = '#b32b29',
    ink = '#192b2a',
    gold = '#f8b640',
    cream = '#fff4ce',
    skin = '#ffce94',
    teal = '#248173',
    base = a ? '#dc862d' : b ? teal : '#be4541',
    color = b || second || k === '8' ? red : ink
  const rank = `<text x="15" y="26" fill="${color}" font-family="Georgia,serif" font-weight="bold" font-size="22" text-anchor="middle">${k}</text><path d="${color === red ? 'm15 31 4 6-4 6-4-6Z' : 'M15 30q-9 9-3 10l2-1-2 4h6l-2-4 2 1q6-1-3-10'}" fill="${color}"/>`
  if (k === '8')
    return `<svg viewBox="0 0 100 140" class="court" aria-hidden="true"><rect width="100" height="140" fill="${cream}" rx="10"/>${rank}<g transform="rotate(180 50 70)">${rank}</g>${[
      [35, 25],
      [65, 25],
      [50, 42],
      [35, 62],
      [65, 62],
      [50, 83],
      [35, 105],
      [65, 105],
    ]
      .map(([x, y]) => '<path d="M' + x + ' ' + y + 'l8 11-8 11-8-11Z" fill="' + red + '"/>')
      .join('')}</svg>`
  const crown = a
    ? `<path d="M23 57Q19 23 42 23l10 7Q66 6 90 39L80 37l-3 16-21-5-6 14-8-11Z" fill="${base}"/><path d="M39 47Q48 15 32 16q3 5-3 19l4 16M51 47Q50 10 79 24 64 25 63 49" fill="${red}"/><g fill="${gold}"><circle cx="32" cy="16" r="5"/><circle cx="89" cy="39" r="5"/><circle cx="51" cy="54" r="5"/></g>`
    : b
      ? `<path d="M24 46 26 26l14 10L50 9l14 26 14-10-5 21-23 10Z" fill="${gold}"/><path d="m50 19 7 16-7 9-7-9Z" fill="${teal}"/><path d="M32 31 29 15l13 8m27 8 2-16-13 8" fill="${gold}"/>`
      : `<path d="M24 45 27 17l16 12L50 9l14 19 16-12-5 29Z" fill="${gold}"/><rect x="22" y="36" width="56" height="11" rx="3" fill="${base}"/><path d="m50 20 5 7-5 7-5-7Z" fill="${red}"/><path d="M29 41h8m9 0h8m9 0h8" stroke="${cream}"/>`
  const face = a
    ? `<path d="m30 59 12 5-10 2m26-3 11-5-3 7M51 61l-6 10h8" fill="${ink}"/><path d="M32 76q21 7 36-6-10 26-36 6Z" fill="white"/><path d="m49 80 2 4m7-8 2 4"/>`
    : b
      ? `<path d="M30 59q5-5 12 0m16 0q7-5 12 0M30 63q7 6 13 1m14 0q6 5 13-1M50 63l-3 9h6" fill="none"/><path d="M42 78q8-5 16 0-8 10-16 0" stroke="none" fill="${red}"/><circle cx="34" cy="71" r="3" fill="${base}" stroke="none"/><path d="M40 44 25 73l-3-25m28-3q9 15 27 14L67 43" fill="${ink}"/><g fill="${gold}"><path d="M23 66l-5 13 5 8 5-8ZM77 66l5 13-5 8-5-8Z"/></g>`
      : `<path d="m29 56 14 6-3-5m31-1-14 6 3-5" fill="${ink}"/><path d="M39 64v2m22-2v2" stroke-width="5"/><path d="m49 62-5 10h11" fill="none"/><path d="M23 62Q34 81 50 80q17 0 27-18L70 94l-20 19-20-19Z" fill="${ink}"/><path d="M50 75q-8-8-24 8 18 3 24-4 6 7 24 4-16-16-24-8" fill="${gold}"/><path d="M39 90l6 9m5-11v14m11-12-6 9" stroke="${gold}"/>`
  return `<svg viewBox="0 0 100 140" class="court" aria-hidden="true"><rect width="100" height="140" rx="10" fill="${cream}"/><rect x="3" y="3" width="94" height="134" rx="8" fill="none" stroke="#c09052" stroke-width="1.5"/>${rank}<g transform="rotate(180 50 70)">${rank}</g>
<g stroke="${ink}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
<path d="M11 56h78v29L64 121H11Z" fill="${base}"/><path fill="${ink}" d="M23 53q25-39 54 0l7 32-30 29-36-13Z"/>
<path d="M10 101 39 85h22l23 9-13 18-6 17H10Z" fill="${base}"/>
<path d="m15 99 32 30h17L34 91Zm61-3-26 30-15-31-7 1 15 33h17l22-35Z" fill="${gold}"/>
<path d="M25 46q24-30 50 0v21Q71 89 50 93 28 88 25 67Z" fill="${skin}"/>
${crown}${face}
<path d="m49 108 7 9-7 9-7-9Z" fill="${b ? teal : red}"/><path d="m14 109 15 15M14 119l6 5" stroke="${cream}" stroke-width="2.5"/>
</g></svg>`
}
export const isR = (s: number) => s === 1 || s === 2
export function pip(s: number) {
  return (
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="' +
    paths[s] +
    '"/></svg>'
  )
}
