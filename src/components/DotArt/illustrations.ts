import type { DotShape } from './dotArtEngine'

const n = (value: number) => Number(value.toFixed(2))

const box = (x: number, y: number, w: number, h: number, r = 0) => {
  if (!r) return `M${n(x)} ${n(y)}h${n(w)}v${n(h)}h${n(-w)}Z`
  return `M${n(x + r)} ${n(y)}h${n(w - 2 * r)}a${r} ${r} 0 0 1 ${r} ${r}v${n(h - 2 * r)}a${r} ${r} 0 0 1 ${-r} ${r}h${n(-(w - 2 * r))}a${r} ${r} 0 0 1 ${-r} ${-r}v${n(-(h - 2 * r))}a${r} ${r} 0 0 1 ${r} ${-r}Z`
}

const ring = (cx: number, cy: number, r: number) =>
  `M${n(cx - r)} ${n(cy)}a${r} ${r} 0 1 0 ${n(2 * r)} 0a${r} ${r} 0 1 0 ${n(-2 * r)} 0`

const oval = (cx: number, cy: number, rx: number, ry: number) =>
  `M${n(cx - rx)} ${n(cy)}a${rx} ${ry} 0 1 0 ${n(2 * rx)} 0a${rx} ${ry} 0 1 0 ${n(-2 * rx)} 0`

const path = (...points: number[]) => {
  let d = `M${points[0]} ${points[1]}`
  for (let i = 2; i < points.length; i += 2) d += `L${points[i]} ${points[i + 1]}`
  return d
}

const pulse = (cx: number, cy: number, amount: number, speed: number, phase = 0) => ({
  cx,
  cy,
  scaleX: amount,
  scaleY: amount,
  speed,
  phase,
})

export const CATEGORY_ART: Record<string, DotShape[]> = {
  'ui-ux-design': [
    { d: box(30, 8, 40, 82, 7) },
    { d: path(45, 15, 55, 15), tone: 'paper' },
    { d: box(37, 24, 26, 15, 3), motion: { floatY: 1.6, speed: 1.6 } },
    { d: box(37, 45, 26, 10, 3), tone: 'paper', motion: { floatY: 1.4, speed: 1.6, phase: 1.2 } },
    { d: `${path(37, 64, 58, 64)}${path(37, 71, 50, 71)}`, tone: 'paper' },
    { d: box(58, 32, 30, 20, 3), tone: 'paper', motion: { floatX: 3, floatY: 2.5, speed: 1.1 } },
    { d: path(63, 40, 80, 40), motion: { floatX: 3, floatY: 2.5, speed: 1.1 } },
    {
      d: 'M14 56L14 76L19.5 71L24 80L27.5 78.5L23 69.5L30 69.5Z',
      fill: true,
      motion: { floatX: 5, floatY: 4, speed: 1.3, phase: 0.6 },
    },
  ],
  'graphic-design-branding': [
    { d: 'M12 76C30 30 62 90 88 34' },
    { d: `${path(12, 76, 30, 30)}${path(88, 34, 62, 88)}`, tone: 'paper' },
    { d: `${ring(30, 30, 2.6)}${ring(62, 88, 2.6)}`, tone: 'paper', fill: true },
    { d: `${box(8.5, 72.5, 7, 7)}${box(84.5, 30.5, 7, 7)}`, tone: 'paper' },
    {
      d: `M50 62L41 46L46 30H54L59 46Z${path(50, 62, 50, 48)}${ring(50, 45, 2.2)}`,
      motion: { floatX: 2.5, floatY: 3.5, speed: 1.2 },
    },
    { d: 'M80 8V24M72 16H88M74.3 10.3L85.7 21.7M85.7 10.3L74.3 21.7', motion: { cx: 80, cy: 16, spin: 1.1 } },
  ],
  '3d-modeling-art': [
    { d: oval(50, 56, 42, 14), tone: 'paper' },
    {
      d: 'M50 28L70 39L50 50L30 39ZM30 39V63L50 74V50M70 39V63L50 74',
      motion: { floatY: 2, speed: 1 },
    },
    {
      d: `${ring(50, 28, 1.6)}${ring(70, 39, 1.6)}${ring(30, 39, 1.6)}${ring(50, 50, 1.6)}${ring(30, 63, 1.6)}${ring(70, 63, 1.6)}${ring(50, 74, 1.6)}`,
      fill: true,
      tone: 'paper',
      motion: { floatY: 2, speed: 1 },
    },
    { d: ring(50, 56, 5), fill: true, motion: { orbitX: 42, orbitY: 14, speed: 1.1 } },
  ],
  'game-design-development': [
    {
      d: 'M28 40H72C84 40 90 52 90 63C90 73 84 79 78 79C72 79 68 71 62 67H38C32 71 28 79 22 79C16 79 10 73 10 63C10 52 16 40 28 40Z',
    },
    { d: `${path(26, 52, 26, 66)}${path(19, 59, 33, 59)}`, tone: 'paper' },
    { d: ring(69, 53, 3.4), fill: true, motion: pulse(69, 53, 0.3, 4) },
    { d: ring(78, 61, 3.4), fill: true, tone: 'paper', motion: pulse(78, 61, 0.3, 4, 1.6) },
    { d: `${path(44, 55, 48, 55)}${path(52, 55, 56, 55)}`, tone: 'paper' },
    { d: `${ring(50, 18, 7)}${path(50, 14, 50, 22)}`, motion: { cx: 50, cy: 18, scaleX: 0.85, floatY: 3, speed: 2.4 } },
  ],
  'data-visualization-dashboard': [
    { d: box(8, 14, 84, 72, 5) },
    { d: `${path(16, 24, 38, 24)}${path(16, 78, 52, 78)}`, tone: 'paper' },
    { d: box(18, 52, 7, 26), fill: true, motion: { cx: 21, cy: 78, scaleY: 0.3, speed: 2, phase: 0 } },
    { d: box(29, 40, 7, 38), fill: true, tone: 'paper', motion: { cx: 32, cy: 78, scaleY: 0.25, speed: 2, phase: 1.4 } },
    { d: box(40, 58, 7, 20), fill: true, motion: { cx: 43, cy: 78, scaleY: 0.35, speed: 2, phase: 2.6 } },
    { d: ring(71, 40, 12), tone: 'paper' },
    { d: 'M71 28A12 12 0 0 1 83 40', motion: { cx: 71, cy: 40, spin: 1.6 } },
    { d: path(58, 76, 64, 69, 70, 72, 77, 62, 84, 65) },
  ],
  'web-development-coding': [
    { d: box(8, 16, 84, 66, 4) },
    { d: path(8, 27, 92, 27), tone: 'paper' },
    { d: `${path(18, 40, 28, 48, 18, 56)}${path(34, 58, 50, 58)}`, tone: 'paper' },
    { d: box(54, 52, 3, 8), fill: true, motion: pulse(55.5, 56, 0.6, 5) },
    { d: `${path(18, 68, 44, 68)}${path(50, 68, 80, 68)}` },
  ],
  'ar-vr-interactive': [
    { d: 'M10 40C10 34 14 30 20 30H80C86 30 90 34 90 40V58C90 64 86 68 80 68H62L56 60H44L38 68H20C14 68 10 64 10 58Z' },
    { d: `${ring(30, 49, 8)}${ring(70, 49, 8)}`, tone: 'paper' },
    { d: oval(50, 49, 46, 30), tone: 'paper', motion: pulse(50, 49, 0.06, 1.6) },
    { d: ring(50, 16, 3), fill: true, motion: { floatY: 3, speed: 2 } },
  ],
}

export const FALLBACK_ART: DotShape[] = [
  { d: box(14, 14, 72, 72, 6) },
  { d: 'M50 26V74M26 50H74', tone: 'paper', motion: { cx: 50, cy: 50, spin: 0.3 } },
]

export const SKILL_ART: Record<string, DotShape[]> = {
  'ui-ux': [
    { d: box(8, 16, 66, 56, 4) },
    { d: path(8, 27, 74, 27), tone: 'paper' },
    { d: `${ring(14, 21.5, 1.4)}${ring(19, 21.5, 1.4)}${ring(24, 21.5, 1.4)}`, fill: true, tone: 'paper' },
    { d: `${box(16, 34, 22, 17)}${path(16, 34, 38, 51)}${path(38, 34, 16, 51)}`, tone: 'paper' },
    { d: `${path(45, 36, 66, 36)}${path(45, 43, 62, 43)}${path(45, 50, 57, 50)}`, tone: 'paper' },
    { d: box(16, 58, 50, 7, 2) },
    { d: `${ring(72, 66, 11)}${path(80, 74, 90, 84)}`, motion: { floatX: 6, floatY: 4, speed: 0.9 } },
  ],
  prototyping: [
    { d: box(6, 32, 22, 36, 3), motion: { floatY: 1.5, speed: 1.2 } },
    { d: box(39, 16, 22, 36, 3), tone: 'paper', motion: { floatY: 1.5, speed: 1.2, phase: 1 } },
    { d: box(72, 40, 22, 36, 3), motion: { floatY: 1.5, speed: 1.2, phase: 2 } },
    { d: `M28 50C34 50 33 34 39 34${path(35, 31, 39, 34, 35, 37)}`, tone: 'paper' },
    { d: `M61 34C68 34 65 58 72 58${path(68, 55, 72, 58, 68, 61)}`, tone: 'paper' },
    { d: ring(50, 42, 2.6), fill: true },
    { d: ring(50, 42, 7), motion: pulse(50, 42, 0.4, 3) },
    { d: `${path(10, 80, 26, 80)}${path(43, 62, 57, 62)}${path(76, 86, 90, 86)}`, tone: 'paper' },
  ],
  branding: [
    { d: box(18, 18, 64, 64), tone: 'paper' },
    { d: `${path(18, 18, 82, 82)}${path(82, 18, 18, 82)}`, tone: 'paper' },
    { d: ring(50, 50, 32) },
    { d: `${ring(39, 44, 14)}${ring(61, 44, 14)}` },
    { d: `${path(50, 50, 50, 16)}${ring(50, 50, 2.6)}`, motion: { cx: 50, cy: 50, spin: 0.7 } },
  ],
  graphic: [
    { d: box(14, 12, 44, 58, 3), tone: 'paper', motion: { floatX: -3, floatY: -3, speed: 1.1 } },
    { d: box(26, 21, 44, 58, 3), tone: 'paper', motion: { floatX: -1.5, floatY: -1.5, speed: 1.1 } },
    { d: box(38, 30, 46, 60, 3) },
    { d: path(42, 82, 54, 66, 62, 74, 70, 60, 80, 82) },
    { d: ring(72, 43, 4.5), fill: true, motion: pulse(72, 43, 0.2, 2) },
  ],
  web: [
    { d: `${box(6, 14, 60, 42, 3)}${path(36, 56, 36, 66)}${path(26, 66, 46, 66)}` },
    { d: `${path(12, 22, 60, 22)}${box(12, 28, 22, 20)}${path(40, 30, 58, 30)}${path(40, 37, 54, 37)}`, tone: 'paper' },
    { d: box(52, 34, 28, 42, 3), tone: 'paper', motion: { floatY: 2.4, speed: 1.3 } },
    { d: path(57, 42, 75, 42), motion: { floatY: 2.4, speed: 1.3 } },
    { d: box(78, 50, 15, 30, 3), motion: { floatY: 3, speed: 1.3, phase: 1.3 } },
  ],
  frontend: [
    { d: `${path(30, 30, 12, 50, 30, 70)}${path(70, 30, 88, 50, 70, 70)}` },
    { d: path(57, 24, 43, 76), tone: 'paper' },
    { d: oval(50, 50, 34, 11), tone: 'paper' },
    { d: ring(50, 50, 3), fill: true, motion: { orbitX: 34, orbitY: 11, speed: 1.5 } },
    { d: ring(50, 50, 3), fill: true, tone: 'paper', motion: { orbitX: 34, orbitY: 11, speed: 1.5, phase: Math.PI } },
  ],
  '3d': [
    { d: 'M50 12L83 31V69L50 88L17 69V31Z', motion: { cx: 50, cy: 50, spin: 0.25 } },
    {
      d: 'M50 12L33 44H67ZM33 44L17 69M33 44L50 88L67 44M67 44L83 69M17 31L33 44M83 31L67 44',
      tone: 'paper',
      motion: { cx: 50, cy: 50, spin: 0.25 },
    },
    { d: 'M86 10V20M81 15H91', motion: pulse(86, 15, 0.5, 2.4) },
  ],
  'problem-solving': [
    { d: 'M38 60C27 52 27 30 50 26C73 30 73 52 62 60V68H38Z' },
    { d: `${path(41, 75, 59, 75)}${path(44, 82, 56, 82)}`, tone: 'paper' },
    {
      d: `${path(50, 8, 50, 15)}${path(23, 19, 28, 24)}${path(77, 19, 72, 24)}${path(14, 42, 21, 42)}${path(79, 42, 86, 42)}`,
      tone: 'paper',
      motion: pulse(50, 42, 0.12, 2.6),
    },
    { d: path(44, 60, 47, 48, 53, 48, 56, 60) },
  ],
  communication: [
    { d: 'M12 18H58V48H32L21 58V48H12Z', motion: { floatY: 2, speed: 1.4 } },
    { d: 'M42 44H88V74H80V85L69 74H42Z', tone: 'paper', motion: { floatY: 2, speed: 1.4, phase: Math.PI } },
    { d: ring(25, 33, 2.4), fill: true, motion: pulse(25, 33, 0.45, 4) },
    { d: ring(35, 33, 2.4), fill: true, motion: pulse(35, 33, 0.45, 4, 0.8) },
    { d: ring(45, 33, 2.4), fill: true, motion: pulse(45, 33, 0.45, 4, 1.6) },
  ],
  'time-management': [
    { d: ring(50, 54, 32) },
    { d: `${box(44, 12, 12, 6)}${path(50, 18, 50, 22)}`, tone: 'paper' },
    { d: `${path(50, 26, 50, 30)}${path(50, 78, 50, 82)}${path(22, 54, 26, 54)}${path(74, 54, 78, 54)}`, tone: 'paper' },
    { d: path(50, 54, 50, 32), motion: { cx: 50, cy: 54, spin: 1.2 } },
    { d: path(50, 54, 64, 54), tone: 'paper', motion: { cx: 50, cy: 54, spin: 0.1 } },
  ],
  'continuous-learning': [
    { d: path(10, 84, 30, 84, 30, 66, 50, 66, 50, 48, 70, 48, 70, 30, 90, 30) },
    { d: `${path(62, 22, 84, 22, 84, 44)}${path(84, 22, 56, 50)}`, tone: 'paper', motion: { floatX: 2, floatY: -2, speed: 1.6 } },
    { d: ring(20, 74, 4), fill: true, motion: { floatY: 2, speed: 3 } },
  ],
}

export const HERO_ART: DotShape[] = [
  { d: ring(50, 50, 44), tone: 'paper' },
  {
    d: 'M50 16V84M16 50H84M26 26L74 74M74 26L26 74',
    motion: { cx: 50, cy: 50, spin: 0.18 },
  },
  { d: ring(50, 50, 7), fill: true, motion: pulse(50, 50, 0.18, 1.8) },
]
