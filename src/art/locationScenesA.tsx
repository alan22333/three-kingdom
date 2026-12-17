import type { ReactElement } from 'react';
import { P } from './theme';
import { GOLD, INK, Flame, Ship, Flag, Roof, Crenels } from './locationCommon';
import type { LocPalette } from './locationCommon';

export interface SceneProps {
  id: (suffix: string) => string;
  pal: LocPalette;
}

/* ═══════════════════════ 官渡 · 乌巢 ═══════════════════════ */
export function SceneGuandu({ id, pal }: SceneProps): ReactElement {
  const fire = `url(#${id('fire')})`;
  return (
    <g>
      <rect width={400} height={160} fill={`url(#${id('sky')})`} />
      <rect width={400} height={160} fill={`url(#${id('glow')})`} />
      {/* 冷月 */}
      <circle cx={58} cy={38} r={17} fill="#e9dcb8" opacity={0.88} />
      <circle cx={58} cy={38} r={24} fill="none" stroke={GOLD} strokeWidth={1.2} opacity={0.35} />
      <path d="M 46 44 C 53 41 64 41 70 44" fill="none" stroke={pal.skyA} strokeWidth={2.4} opacity={0.5} />
      {/* 远山与夜雾 */}
      <path d="M 0 120 L 36 106 L 74 116 L 116 100 L 158 116 L 204 106 L 246 120 L 300 108 L 352 118 L 400 112 L 400 160 L 0 160 Z" fill={pal.ground} opacity={0.85} />
      {/* 乌巢火光 */}
      <circle cx={330} cy={106} r={82} fill={`url(#${id('glow')})`} opacity={0.95} />
      {/* 河道 */}
      <path d="M 0 130 C 56 124 104 136 156 132 C 196 128 220 136 252 134 L 252 146 C 214 144 186 138 148 142 C 94 148 48 140 0 144 Z" fill={`url(#${id('water')})`} opacity={0.9} />
      <path d="M 20 136 C 60 132 96 140 132 136 M 168 138 C 196 134 220 140 246 138" fill="none" stroke={GOLD} strokeWidth={1.2} opacity={0.35} />
      {/* 远处望楼 */}
      <g opacity={0.9}>
        <rect x={112} y={84} width={5} height={42} fill="#1a120d" />
        <rect x={128} y={84} width={5} height={42} fill="#1a120d" />
        <rect x={108} y={74} width={28} height={18} fill="#2a1c12" stroke={INK} strokeWidth={1.2} />
        <Roof cx={122} y={58} w={48} h={17} fill="#1a130e" ridge={GOLD} />
      </g>
      {/* 粮仓 A */}
      <g>
        <path d="M 200 140 L 204 106 C 210 99 258 99 264 106 L 268 140 Z" fill="#5c4428" stroke={INK} strokeWidth={1.8} />
        <path d="M 212 104 L 212 138 M 226 102 L 226 138 M 242 102 L 242 138 M 256 104 L 256 138" stroke="#2e2112" strokeWidth={1.6} opacity={0.75} />
        <path d="M 226 140 L 226 122 C 226 115 240 115 240 122 L 240 140 Z" fill="#160f0a" />
        <path d="M 186 110 L 234 72 L 282 110 Z" fill="#2b1d11" stroke={INK} strokeWidth={1.8} strokeLinejoin="round" />
        <path d="M 190 106 L 234 74 L 276 106" fill="none" stroke={GOLD} strokeWidth={2} opacity={0.8} />
        <path d="M 226 82 L 226 108 M 210 94 L 210 108 M 242 94 L 242 108" stroke={GOLD} strokeWidth={1} opacity={0.35} />
      </g>
      {/* 粮仓 B（起火） */}
      <g>
        <path d="M 294 144 L 298 116 L 340 116 L 344 144 Z" fill="#5c4428" stroke={INK} strokeWidth={1.8} />
        <path d="M 306 118 L 306 142 M 320 118 L 320 142 M 334 118 L 334 142" stroke="#2e2112" strokeWidth={1.5} opacity={0.75} />
        <path d="M 282 120 L 319 90 L 356 120 Z" fill="#2b1d11" stroke={INK} strokeWidth={1.8} strokeLinejoin="round" />
        <path d="M 286 117 L 319 92 L 352 117" fill="none" stroke={GOLD} strokeWidth={1.8} opacity={0.75} />
        <Flame x={316} y={116} s={0.95} fire={fire} />
        <Flame x={338} y={124} s={0.7} fire={fire} />
        <Flame x={300} y={132} s={0.5} fire={fire} />
        {/* 浓烟 */}
        <path d="M 318 92 C 304 70 336 58 322 34 C 314 22 328 12 344 8" fill="none" stroke="#1a110e" strokeWidth={13} strokeLinecap="round" opacity={0.65} />
        <path d="M 318 92 C 306 72 336 60 324 38 C 318 26 330 18 342 14" fill="none" stroke={pal.glow} strokeWidth={5} strokeLinecap="round" opacity={0.35} />
      </g>
      {/* 旗帜与长戟 */}
      <Flag x={178} top={64} h={26} w={24} fill={pal.accent} gold={GOLD} rib={P.cinnabar} />
      <g stroke="#22160f" strokeWidth={2} strokeLinecap="round">
        <path d="M 24 160 L 38 128 M 40 160 L 46 134 M 62 160 L 58 138 M 82 160 L 88 142" />
      </g>
      <g fill="#d8c8a2">
        <path d="M 38 128 L 34 118 L 42 122 Z" />
        <path d="M 46 134 L 43 124 L 50 128 Z" />
        <path d="M 58 138 L 56 127 L 62 132 Z" />
        <path d="M 88 142 L 88 131 L 93 136 Z" />
      </g>
      {/* 破车车轮 */}
      <g transform="translate(72 148)" opacity={0.9}>
        <circle r={12} fill="none" stroke="#2a1c12" strokeWidth={3.4} />
        <circle r={12} fill="none" stroke={GOLD} strokeWidth={1} opacity={0.5} />
        <path d="M -12 0 L 12 0 M 0 -12 L 0 12 M -8 -8 L 8 8 M 8 -8 L -8 8" stroke="#2a1c12" strokeWidth={2} />
      </g>
      {/* 前景芦苇 */}
      <g fill="none" stroke="#0a1210" strokeWidth={2.4} strokeLinecap="round">
        <path d="M 0 160 C 8 140 12 124 10 106 M 14 160 C 18 142 26 132 32 122 M 4 152 C 2 138 4 128 0 118 M 390 160 C 384 144 380 130 384 116 M 398 160 C 394 146 396 134 400 126" />
      </g>
      {/* 火星 */}
      {[[346, 62, 2, 0.7], [300, 46, 1.6, 0.6], [368, 90, 2.4, 0.55], [262, 74, 1.8, 0.6], [140, 56, 1.4, 0.4], [300, 80, 1.6, 0.65]].map(([cx, cy, r, o]) => (
        <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} fill={P.goldLight} opacity={o} />
      ))}
    </g>
  );
}

/* ═══════════════════════ 赤壁 · 连环 ═══════════════════════ */
export function SceneChibi({ id, pal }: SceneProps): ReactElement {
  const fire = `url(#${id('fire')})`;
  return (
    <g>
      <rect width={400} height={160} fill={`url(#${id('sky')})`} />
      <rect width={400} height={160} fill={`url(#${id('glow')})`} />
      {/* 赤日与浓烟 */}
      <circle cx={306} cy={44} r={28} fill={fire} opacity={0.88} />
      <circle cx={306} cy={44} r={38} fill="none" stroke={`url(#${id('fire')})`} strokeWidth={6} opacity={0.3} />
      <g fill="none" strokeLinecap="round">
        <path d="M 150 118 C 138 88 176 74 164 46 C 156 30 172 20 190 14" stroke="#1c110e" strokeWidth={22} opacity={0.55} />
        <path d="M 250 110 C 238 82 276 68 262 40 C 254 24 272 14 292 10" stroke="#1c110e" strokeWidth={26} opacity={0.6} />
        <path d="M 340 100 C 330 74 364 62 352 36" stroke="#1c110e" strokeWidth={18} opacity={0.5} />
        <path d="M 164 70 C 176 54 162 42 178 26" fill="none" stroke={pal.glow} strokeWidth={6} opacity={0.32} />
        <path d="M 262 66 C 272 48 258 34 276 20" fill="none" stroke={pal.glow} strokeWidth={7} opacity={0.32} />
      </g>
      {/* 远山 */}
      <path d="M 0 118 L 34 96 L 66 110 L 104 88 L 140 112 L 176 100 L 214 118 L 320 116 L 400 118 L 400 160 L 0 160 Z" fill="#170d0b" opacity={0.92} />
      {/* 赤壁悬崖 */}
      <g>
        <path d="M 400 160 L 400 12 C 386 16 378 28 368 22 L 354 44 L 342 38 L 330 68 L 318 74 L 312 102 L 300 116 L 310 140 L 326 160 Z" fill="#451a13" stroke="#180b09" strokeWidth={2} strokeLinejoin="round" />
        <path d="M 392 160 L 392 22 C 380 28 372 38 362 34 L 348 54 L 338 50 L 326 80 L 314 88 L 306 116 L 296 124" fill="none" stroke={pal.glow} strokeWidth={2.4} opacity={0.65} />
        <path d="M 372 60 L 392 66 M 352 88 L 394 96 M 334 118 L 392 128 M 330 146 L 388 152 M 364 40 L 378 48" stroke="#240f0b" strokeWidth={2} opacity={0.75} />
        <path d="M 340 44 L 344 64 M 322 78 L 326 98 M 306 120 L 312 138" stroke={GOLD} strokeWidth={1.2} opacity={0.4} />
      </g>
      {/* 江面 */}
      <path d="M 0 114 L 400 112 L 400 160 L 0 160 Z" fill={`url(#${id('water')})`} />
      <g fill="none" stroke={pal.accentLight} strokeWidth={1.4} opacity={0.35}>
        <path d="M 10 132 C 30 128 48 136 70 132 M 140 142 C 164 138 186 146 210 142 M 280 148 C 300 144 322 152 346 148 M 60 152 C 80 148 100 154 120 152 M 220 130 C 240 126 260 134 282 130" />
      </g>
      {/* 铁索连环 */}
      <path d="M 100 84 C 164 112 236 108 292 80" fill="none" stroke="#120c0a" strokeWidth={4.4} />
      <path d="M 100 84 C 164 112 236 108 292 80" fill="none" stroke={GOLD} strokeWidth={1.6} strokeDasharray="6 6" opacity={0.6} />
      <path d="M 100 92 C 164 120 236 116 292 88" fill="none" stroke="#120c0a" strokeWidth={3.6} />
      <path d="M 100 92 C 164 120 236 116 292 88" fill="none" stroke={GOLD} strokeWidth={1.3} strokeDasharray="5 7" opacity={0.5} />
      {/* 连环战船 */}
      <Ship x={96} y={126} s={1.08} sail="#b98a4c" sailEdge="#3a2418" fire={fire} />
      <Ship x={234} y={130} s={1.28} sail="#a8502c" sailEdge="#3a1c12" fire={fire} />
      <Ship x={344} y={136} s={0.86} flip sail="#b98a4c" sailEdge="#3a2418" fire={fire} />
      {/* 烈焰 */}
      <Flame x={214} y={134} s={1.35} fire={fire} />
      <Flame x={270} y={132} s={1.15} fire={fire} />
      <Flame x={116} y={128} s={1.0} fire={fire} />
      <Flame x={332} y={138} s={0.8} fire={fire} />
      <Flame x={62} y={134} s={0.7} fire={fire} />
      {/* 浪花 */}
      <path d="M 0 160 C 30 144 54 150 74 160 Z" fill="#120b09" />
      <path d="M 300 160 C 332 146 368 148 400 160 Z" fill="#120b09" />
      <g fill={P.cinnabarLight} opacity={0.8}>
        {[[188, 48, 2.4], [230, 32, 1.8], [276, 54, 2.2], [322, 70, 1.8], [140, 62, 1.6], [352, 108, 2], [60, 86, 1.5], [248, 76, 1.6], [296, 28, 1.6]].map(([cx, cy, r]) => (
          <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} />
        ))}
      </g>
    </g>
  );
}

/* ═══════════════════════ 虎牢关 · 单骑 ═══════════════════════ */
export function SceneHulao({ id, pal }: SceneProps): ReactElement {
  return (
    <g>
      <rect width={400} height={160} fill={`url(#${id('sky')})`} />
      <rect width={400} height={160} fill={`url(#${id('glow')})`} />
      {/* 落日光轮 */}
      <circle cx={200} cy={60} r={44} fill={pal.glow} opacity={0.26} />
      <circle cx={200} cy={60} r={30} fill={pal.accentLight} opacity={0.88} />
      <circle cx={200} cy={60} r={38} fill="none" stroke={GOLD} strokeWidth={1.6} opacity={0.5} strokeDasharray="3 6" />
      {/* 远岭与关隘剪影 */}
      <path d="M 0 118 L 42 96 L 80 110 L 116 94 L 146 102 L 174 78 L 198 88 L 226 70 L 256 92 L 288 100 L 330 90 L 366 106 L 400 96 L 400 160 L 0 160 Z" fill="#182830" opacity={0.85} />
      {/* 两侧山崖 */}
      <path d="M 0 160 L 0 14 C 18 26 34 16 48 40 L 64 34 L 82 72 L 96 78 L 108 110 L 128 124 L 134 160 Z" fill="#1c1612" stroke="#0d0a08" strokeWidth={2} strokeLinejoin="round" />
      <path d="M 400 160 L 400 22 C 384 30 370 22 356 46 L 338 40 L 322 80 L 306 84 L 296 114 L 274 128 L 268 160 Z" fill="#1c1612" stroke="#0d0a08" strokeWidth={2} strokeLinejoin="round" />
      <g fill="none" stroke={GOLD} strokeWidth={1.2} opacity={0.35}>
        <path d="M 12 34 L 20 90 L 40 130 M 48 46 L 58 100 L 84 146 M 74 62 L 92 116 L 110 150 M 386 42 L 374 100 L 350 140 M 352 52 L 338 104 L 316 148 M 326 82 L 310 124 L 292 152" />
      </g>
      {/* 关城城墙 */}
      <rect x={122} y={96} width={156} height={48} fill="#3c2e20" stroke={INK} strokeWidth={1.8} />
      <Crenels x1={126} x2={274} y={96} w={8} h={6} gap={8} fill="#3c2e20" stroke="#1a130f" />
      <g stroke="#221810" strokeWidth={1.2} opacity={0.6}>
        <path d="M 122 112 L 278 112 M 122 128 L 278 128 M 150 96 L 150 112 M 180 112 L 180 128 M 226 112 L 226 128 M 252 96 L 252 112" />
      </g>
      {/* 两侧角楼 */}
      {[{ cx: 136, flip: false }, { cx: 264, flip: true }].map(({ cx }) => (
        <g key={cx}>
          <rect x={cx - 19} y={82} width={38} height={50} fill="#33271c" stroke={INK} strokeWidth={1.6} />
          <Roof cx={cx} y={70} w={58} h={17} fill="#181310" ridge={GOLD} />
          <rect x={cx - 4} y={96} width={8} height={14} rx={4} fill="#100b08" />
        </g>
      ))}
      {/* 主关楼 */}
      <g>
        <rect x={160} y={78} width={80} height={66} fill="#3a2c1e" stroke={INK} strokeWidth={1.8} />
        <path d="M 188 144 L 188 112 C 188 99 212 99 212 112 L 212 144 Z" fill="#100b08" stroke={GOLD} strokeWidth={1.4} opacity={0.9} />
        <path d="M 188 144 L 188 112 C 188 99 212 99 212 112 L 212 144" fill="none" stroke={GOLD} strokeWidth={1.4} opacity={0.7} />
        <path d="M 168 100 L 168 144 M 176 100 L 176 144 M 224 100 L 224 144 M 232 100 L 232 144" stroke="#1e150e" strokeWidth={1.8} opacity={0.7} />
        <Roof cx={200} y={58} w={116} h={27} fill="#1a1410" ridge={GOLD} up={8} />
        <Roof cx={200} y={36} w={82} h={23} fill="#231b14" ridge={GOLD} up={7} />
        <path d="M 196 36 L 196 20" stroke="#2a1c14" strokeWidth={2.4} />
        <path d="M 196 20 L 214 25 L 196 31 Z" fill={P.cinnabar} stroke={INK} strokeWidth={1} />
        <circle cx={200} cy={36} r={3.4} fill={GOLD} stroke={INK} strokeWidth={1} />
      </g>
      {/* 旗帜 */}
      <Flag x={152} top={44} h={22} w={20} fill={P.cinnabar} gold={GOLD} poleTo={84} />
      <Flag x={248} top={48} h={22} w={20} fill={pal.accent} gold={GOLD} poleTo={84} flip />
      {/* 关前驰道 */}
      <path d="M 176 144 L 224 144 L 252 160 L 148 160 Z" fill="#4a3826" opacity={0.9} />
      <path d="M 198 146 L 202 146 M 190 152 L 206 152 M 182 158 L 200 158 M 204 158 L 218 158" stroke={GOLD} strokeWidth={1.4} opacity={0.35} />
      {/* 单骑剪影 */}
      <g transform="translate(200 152)">
        <g fill="#0e0a08">
          <path d="M -12 0 C -13 -8 -8 -13 -1 -13 L 5 -12 C 9 -15 15 -16 18 -13 L 21 -20 L 19 -9 L 8 -5 C 3 -3 -1 0 -3 4 L -3 9 L -8 9 L -8 3 L -16 3 L -19 9 L -24 9 L -20 2 Z" />
          <path d="M -2 -12 L -3 -24 L 5 -25 L 7 -12 Z" />
          <circle cx={2} cy={-28} r={4.2} />
        </g>
        <path d="M 2 -32 C 0 -40 4 -44 10 -48" fill="none" stroke="#0e0a08" strokeWidth={2.4} strokeLinecap="round" />
        <path d="M 4 -40 C 12 -44 18 -42 22 -38" fill="none" stroke={P.cinnabar} strokeWidth={3.2} strokeLinecap="round" />
        <path d="M 12 -36 L 26 -58" stroke="#2a1c14" strokeWidth={2} strokeLinecap="round" />
        <path d="M 26 -58 L 31 -68 L 29 -56 Z" fill={GOLD} stroke={INK} strokeWidth={0.8} />
      </g>
      {/* 前景山石 */}
      <path d="M 0 160 L 0 142 L 24 134 L 46 146 L 70 138 L 90 160 Z" fill="#120e0b" />
      <path d="M 320 160 L 342 144 L 366 148 L 386 138 L 400 146 L 400 160 Z" fill="#120e0b" />
    </g>
  );
}

/* ═══════════════════════ 长坂坡 · 孤军 ═══════════════════════ */
export function SceneChangban({ id, pal }: SceneProps): ReactElement {
  const fire = `url(#${id('fire')})`;
  return (
    <g>
      <rect width={400} height={160} fill={`url(#${id('sky')})`} />
      <rect width={400} height={160} fill={`url(#${id('glow')})`} />
      {/* 大日 */}
      <circle cx={276} cy={80} r={64} fill="none" stroke={GOLD} strokeWidth={1.4} opacity={0.35} strokeDasharray="3 7" />
      <circle cx={276} cy={80} r={50} fill={fire} opacity={0.95} />
      <circle cx={276} cy={80} r={38} fill={pal.accentLight} opacity={0.35} />
      {/* 尘云 */}
      <path d="M 0 96 C 40 84 76 96 110 88 C 150 78 190 92 232 84 C 268 78 300 86 340 80 C 368 76 386 82 400 78 L 400 160 L 0 160 Z" fill={pal.skyB} opacity={0.45} />
      {/* 远坡 */}
      <path d="M 0 114 L 44 94 L 88 106 L 136 88 L 186 104 L 240 96 L 296 112 L 346 98 L 400 110 L 400 160 L 0 160 Z" fill="#2a140d" opacity={0.9} />
      {/* 当阳桥 */}
      <g>
        <path d="M 44 116 L 356 102 L 356 110 L 44 126 Z" fill="#2c1c12" stroke={GOLD} strokeWidth={1.2} strokeOpacity={0.5} />
        <path d="M 44 124 L 356 110 L 356 118 L 44 134 Z" fill="#1c120c" />
        {[64, 104, 144, 184, 228, 272, 312, 346].map((x, i) => {
          const top = 116 - (x - 44) * 0.045;
          return (
            <g key={x}>
              <line x1={x} y1={top - 14} x2={x} y2={top + 10} stroke="#22160e" strokeWidth={3.4} />
              <line x1={x} y1={top - 14} x2={x} y2={top + 10} stroke={GOLD} strokeWidth={0.9} opacity={0.45} />
              <circle cx={x} cy={top - 15} r={2.6} fill={GOLD} />
            </g>
          );
        })}
        <path d="M 44 103 L 356 89" fill="none" stroke="#22160e" strokeWidth={2.6} />
        <path d="M 44 103 L 356 89" fill="none" stroke={GOLD} strokeWidth={0.9} opacity={0.5} />
      </g>
      {/* 孤军武将剪影（枪与披风） */}
      <g transform="translate(214 104)">
        {/* 披风 */}
        <path d="M -8 -50 C -34 -56 -52 -46 -70 -44 C -58 -36 -50 -28 -42 -22 C -32 -30 -20 -32 -8 -30 Z" fill={pal.accent} stroke={INK} strokeWidth={1.8} strokeLinejoin="round" />
        <path d="M -14 -46 C -34 -46 -48 -42 -60 -42" fill="none" stroke={pal.accentLight} strokeWidth={1.8} opacity={0.6} />
        {/* 身与甲 */}
        <g fill="#120c09" stroke={GOLD} strokeWidth={1}>
          <path d="M -12 0 L -6 -24 L 2 -26 L 2 0 Z" />
          <path d="M 2 0 L 2 -26 L 12 -24 L 18 0 Z" />
          <path d="M -14 -24 L -16 -50 C -10 -55 8 -56 14 -50 L 18 -24 Z" />
        </g>
        <path d="M -14 -50 L -24 -44 L -16 -38 M 14 -50 L 24 -42 L 16 -36" fill="#120c09" stroke={GOLD} strokeWidth={1} />
        {/* 头与盔缨 */}
        <circle cx={0} cy={-60} r={8} fill="#120c09" stroke={GOLD} strokeWidth={1.2} />
        <path d="M -9 -64 L 0 -72 L 9 -64 Z" fill="#120c09" stroke={GOLD} strokeWidth={1} />
        <path d="M 2 -72 C 14 -80 26 -80 38 -72 C 28 -70 18 -66 10 -60 Z" fill={P.cinnabar} stroke={INK} strokeWidth={1.4} />
        {/* 长枪 */}
        <line x1={-28} y1={-78} x2={24} y2={4} stroke="#241710" strokeWidth={3.4} strokeLinecap="round" />
        <line x1={-28} y1={-78} x2={24} y2={4} stroke={GOLD} strokeWidth={0.9} opacity={0.55} />
        <path d="M -28 -78 L -38 -94 L -24 -86 L -22 -74 Z" fill={pal.accentLight} stroke={INK} strokeWidth={1.2} strokeLinejoin="round" />
        <path d="M -24 -74 C -28 -64 -24 -54 -16 -48 C -16 -58 -14 -66 -10 -72 Z" fill={P.cinnabar} stroke={INK} strokeWidth={1.2} />
      </g>
      {/* 前景坡地与断旗 */}
      <path d="M 0 138 C 80 126 160 142 240 134 C 310 128 352 142 400 134 L 400 160 L 0 160 Z" fill={pal.ground} />
      <g>
        <line x1={352} y1={160} x2={338} y2={112} stroke="#2a1c14" strokeWidth={3} strokeLinecap="round" />
        <path d="M 338 112 C 320 108 306 116 292 112 C 304 122 306 130 296 138 C 314 134 328 130 344 118 Z" fill={P.cinnabar} stroke={INK} strokeWidth={1.4} strokeLinejoin="round" />
        <path d="M 338 114 C 322 114 308 118 300 120" fill="none" stroke={GOLD} strokeWidth={1.2} opacity={0.6} />
      </g>
      {/* 尘沙草痕 */}
      <g fill="none" stroke={GOLD} strokeWidth={1.4} opacity={0.35} strokeLinecap="round">
        <path d="M 40 146 C 70 138 96 146 128 140 M 170 150 C 200 142 230 150 262 144 M 300 148 C 322 142 344 148 368 142" />
        <path d="M 56 154 L 60 144 M 66 154 L 64 146 M 88 156 L 92 147 M 310 154 L 314 145 M 326 154 L 322 146" />
      </g>
      <g fill={GOLD} opacity={0.4}>
        {[[90, 108, 1.4], [160, 70, 1.6], [240, 42, 1.4], [320, 102, 1.6], [56, 90, 1.2], [128, 124, 1.2]].map(([cx, cy, r]) => (
          <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} />
        ))}
      </g>
    </g>
  );
}

/* ═══════════════════════ 五丈原 · 禳星 ═══════════════════════ */
export function SceneWuzhang({ id, pal }: SceneProps): ReactElement {
  const stars: [number, number, number, number][] = [
    [24, 22, 1.4, 0.8], [88, 12, 1.2, 0.6], [118, 34, 1.6, 0.7], [150, 16, 1.1, 0.5], [188, 30, 1.4, 0.7],
    [228, 14, 1.6, 0.8], [268, 34, 1.2, 0.6], [300, 16, 1.3, 0.6], [356, 30, 1.6, 0.8], [386, 12, 1.2, 0.6],
    [48, 54, 1.1, 0.5], [104, 62, 1.4, 0.6], [172, 46, 1.1, 0.5], [216, 66, 1.3, 0.6], [374, 60, 1.4, 0.7],
    [12, 78, 1.2, 0.5], [82, 86, 1.1, 0.45], [328, 72, 1.1, 0.5], [392, 86, 1.2, 0.5], [142, 60, 0.9, 0.4],
  ];
  const lamps: [number, number][] = [
    [176, 110], [185, 105], [194, 101], [204, 99], [214, 101], [223, 105], [232, 110],
  ];
  return (
    <g>
      <rect width={400} height={160} fill={`url(#${id('sky')})`} />
      {/* 银河微光 */}
      <path d="M 0 18 C 90 42 180 14 280 46 C 330 60 370 58 400 48 L 400 84 C 350 86 300 86 250 74 C 170 54 90 66 0 46 Z" fill={pal.accentLight} opacity={0.07} />
      <g fill="#f2ead6">
        {stars.map(([cx, cy, r, o], i) => (
          <circle key={i} cx={cx} cy={cy} r={r} opacity={o} />
        ))}
      </g>
      {/* 北斗七星 */}
      <g>
        <path d="M 40 32 L 60 22 L 82 30 L 98 46 L 124 44 L 142 58 L 166 50" fill="none" stroke={GOLD} strokeWidth={1.2} opacity={0.55} />
        {[[40, 32], [60, 22], [82, 30], [98, 46], [124, 44], [142, 58], [166, 50]].map(([cx, cy], i) => (
          <g key={i}>
            <circle cx={cx} cy={cy} r={6} fill={pal.accentLight} opacity={0.16} />
            <circle cx={cx} cy={cy} r={2.6} fill="#fff5dc" />
          </g>
        ))}
      </g>
      {/* 流星（将星陨落） */}
      <g>
        <path d="M 338 10 L 350 16 L 260 68 L 250 60 Z" fill={pal.accentLight} opacity={0.5} />
        <path d="M 326 22 L 334 25 L 258 64 L 254 59 Z" fill="#fff6e2" opacity={0.85} />
        <circle cx={244} cy={66} r={22} fill={`url(#${id('glow')})`} />
        <circle cx={244} cy={66} r={4.6} fill="#fff8e8" />
        <path d="M 232 58 L 224 54 M 236 76 L 228 82 M 252 78 L 258 86" stroke={pal.accentLight} strokeWidth={1.6} opacity={0.7} strokeLinecap="round" />
      </g>
      {/* 远山 */}
      <path d="M 0 118 L 48 94 L 84 108 L 128 86 L 172 110 L 216 98 L 258 114 L 304 94 L 348 110 L 400 98 L 400 160 L 0 160 Z" fill="#0c1520" stroke={GOLD} strokeWidth={1} strokeOpacity={0.28} />
      {/* 高台平野 */}
      <path d="M 0 132 C 66 124 140 130 200 128 C 266 126 330 132 400 128 L 400 160 L 0 160 Z" fill="#08100f" />
      {/* 七星坛 */}
      <g>
        <ellipse cx={204} cy={122} rx={92} ry={26} fill={`url(#${id('glow')})`} opacity={0.45} />
        <path d="M 156 146 L 252 146 L 242 134 L 166 134 Z" fill="#2a2b28" stroke={INK} strokeWidth={1.6} />
        <path d="M 166 134 L 242 134 L 234 124 L 174 124 Z" fill="#353630" stroke={INK} strokeWidth={1.6} />
        <path d="M 174 124 L 234 124 L 228 115 L 180 115 Z" fill="#40413a" stroke={INK} strokeWidth={1.6} />
        <path d="M 156 145 L 252 145 M 166 133 L 242 133 M 174 123 L 234 123 M 180 114.5 L 228 114.5" stroke={GOLD} strokeWidth={1.4} opacity={0.7} />
        {/* 台阶 */}
        <path d="M 194 146 L 214 146 L 210 160 L 198 160 Z" fill="#23241f" stroke={GOLD} strokeWidth={1} strokeOpacity={0.4} />
        {/* 四角灯柱 */}
        {[[168, 130], [240, 130]].map(([x, y]) => (
          <g key={x}>
            <line x1={x} y1={y} x2={x} y2={y - 28} stroke="#1a1a16" strokeWidth={2.2} />
            <circle cx={x} cy={y - 31} r={3.4} fill={pal.glow} />
            <circle cx={x} cy={y - 31} r={8} fill={`url(#${id('glow')})`} opacity={0.6} />
          </g>
        ))}
        {/* 七盏星灯 */}
        {lamps.map(([x, y], i) => (
          <g key={i}>
            <line x1={x} y1={114} x2={x} y2={y} stroke="#161512" strokeWidth={1.8} />
            <path d={`M ${x - 4.4} ${y} L ${x + 4.4} ${y} L ${x + 3} ${y + 3.4} L ${x - 3} ${y + 3.4} Z`} fill={GOLD} stroke={INK} strokeWidth={0.8} />
            <circle cx={x} cy={y - 4} r={7} fill={`url(#${id('glow')})`} />
            <path d={`M ${x} ${y - 1} C ${x - 2.6} ${y - 4.4} ${x - 0.6} ${y - 7} ${x + 1} ${y - 10} C ${x + 1.4} ${y - 7.2} ${x + 3.4} ${y - 6} ${x + 2.8} ${y - 3.6} C ${x + 3.4} ${y - 2} ${x + 2} ${y - 1} ${x} ${y - 1} Z`} fill={P.goldLight} stroke={P.cinnabar} strokeWidth={0.6} />
          </g>
        ))}
        {/* 中央香炉 */}
        <g transform="translate(204 110)">
          <path d="M -8 -6 L 8 -6 L 6 2 L -6 2 Z" fill={GOLD} stroke={INK} strokeWidth={1.2} />
          <path d="M -4 2 L -5 8 M 4 2 L 5 8 M 0 2 L 0 8" stroke={GOLD} strokeWidth={1.6} />
          <path d="M 0 -8 C -4 -14 3 -18 0 -25 M -3 -8 C -8 -14 -4 -18 -6 -22" fill="none" stroke={pal.accentLight} strokeWidth={1.4} opacity={0.6} strokeLinecap="round" />
        </g>
      </g>
      {/* 军旗 */}
      <Flag x={128} top={76} h={26} w={22} fill={pal.accent} gold={GOLD} rib={P.cinnabar} />
      <Flag x={280} top={82} h={24} w={22} fill={P.cinnabar} gold={GOLD} rib={P.cinnabar} flip />
      {/* 前景山石与草 */}
      <path d="M 0 160 L 0 140 L 26 132 L 54 144 L 78 138 L 100 160 Z" fill="#050b0a" />
      <path d="M 300 160 L 326 146 L 352 150 L 374 140 L 400 148 L 400 160 Z" fill="#050b0a" />
      <g fill="none" stroke="#0a1412" strokeWidth={2.2} strokeLinecap="round">
        <path d="M 94 160 C 96 148 100 140 104 132 M 102 160 C 106 150 114 144 122 140 M 386 160 C 382 148 380 140 384 130" />
      </g>
    </g>
  );
}

/* ═══════════════════════ 荆州 · 必争 ═══════════════════════ */
export function SceneJingzhou({ id, pal }: SceneProps): ReactElement {
  return (
    <g>
      <rect width={400} height={160} fill={`url(#${id('sky')})`} />
      <rect width={400} height={160} fill={`url(#${id('glow')})`} />
      {/* 落日 */}
      <circle cx={330} cy={40} r={26} fill={pal.glow} opacity={0.55} />
      <circle cx={330} cy={40} r={18} fill={pal.accentLight} opacity={0.92} />
      <circle cx={330} cy={40} r={30} fill="none" stroke={GOLD} strokeWidth={1.2} opacity={0.4} strokeDasharray="3 6" />
      {/* 远山 */}
      <path d="M 0 100 L 44 76 L 86 92 L 130 72 L 172 92 L 220 80 L 262 96 L 320 80 L 360 94 L 400 84 L 400 160 L 0 160 Z" fill="#10262a" opacity={0.9} />
      {/* 江面 */}
      <path d="M 0 116 L 400 112 L 400 160 L 0 160 Z" fill={`url(#${id('water')})`} />
      <g fill="none" stroke={pal.accentLight} strokeWidth={1.3} opacity={0.3}>
        <path d="M 16 132 C 40 128 60 136 86 132 M 100 148 C 124 144 146 152 170 148 M 250 152 C 276 148 300 156 326 152 M 330 128 C 350 124 372 132 396 128" />
      </g>
      {/* 城墙与城楼 */}
      <g>
        <rect x={138} y={90} width={262} height={38} fill="#4a3f2e" stroke={INK} strokeWidth={1.8} />
        <Crenels x1={142} x2={398} y={90} w={8} h={6} gap={8} fill="#4a3f2e" stroke="#1c150e" />
        <g stroke="#2a2014" strokeWidth={1.2} opacity={0.65}>
          <path d="M 138 104 L 400 104 M 138 118 L 400 118 M 160 90 L 160 104 M 196 104 L 196 118 M 300 104 L 300 118 M 334 90 L 334 104 M 370 104 L 370 118 M 388 90 L 388 104" />
        </g>
        {/* 城门楼 */}
        <rect x={228} y={76} width={56} height={54} fill="#43382a" stroke={INK} strokeWidth={1.8} />
        <path d="M 244 130 L 244 102 C 244 88 268 88 268 102 L 268 130 Z" fill="#120d0a" stroke={GOLD} strokeWidth={1.4} />
        <path d="M 240 90 L 240 130 M 252 84 L 252 130 M 272 84 L 272 130" stroke="#21180f" strokeWidth={1.8} opacity={0.7} />
        <Roof cx={256} y={54} w={102} h={25} fill="#1a1510" ridge={GOLD} up={8} />
        <Roof cx={256} y={32} w={70} h={20} fill="#231c14" ridge={GOLD} up={7} />
        <circle cx={256} cy={32} r={3.4} fill={GOLD} stroke={INK} strokeWidth={1} />
        <Flag x={256} top={6} h={16} w={16} fill={P.cinnabar} gold={GOLD} poleTo={34} />
        {/* 角楼 */}
        {[{ cx: 160, y: 88 }, { cx: 356, y: 88 }].map(({ cx }) => (
          <g key={cx}>
            <rect x={cx - 16} y={78} width={32} height={46} fill="#3d3326" stroke={INK} strokeWidth={1.6} />
            <Roof cx={cx} y={66} w={50} h={16} fill="#1a1510" ridge={GOLD} />
            <rect x={cx - 3.4} y={94} width={6.8} height={12} rx={3.4} fill="#120d0a" />
          </g>
        ))}
        <Flag x={146} top={44} h={20} w={18} fill={pal.accent} gold={GOLD} poleTo={80} />
        <Flag x={374} top={48} h={20} w={18} fill={pal.accent} gold={GOLD} poleTo={80} flip />
      </g>
      {/* 石拱桥 */}
      <g>
        <path d="M 8 132 C 44 124 76 120 112 122 L 146 122 L 146 130 L 112 128 C 78 126 46 132 18 140 Z" fill="#5e4e38" stroke={INK} strokeWidth={1.6} strokeLinejoin="round" />
        <path d="M 46 130 C 52 118 76 116 88 126 L 88 132 C 76 124 58 124 52 134 Z" fill={pal.waterB} />
        <path d="M 12 132 C 46 126 78 122 112 124 L 146 124" fill="none" stroke={GOLD} strokeWidth={1.6} opacity={0.75} />
        <g stroke="#3a2c1c" strokeWidth={2}>
          <path d="M 30 132 L 30 122 M 58 126 L 58 116 M 86 124 L 86 114 M 116 122 L 116 112 M 140 122 L 140 112" />
        </g>
        {/* 桥上行人剪影 */}
        <g fill="#120c09" transform="translate(74 116)">
          <circle cx={0} cy={-8} r={2.4} />
          <path d="M -2 -5 L 2 -5 L 3 3 L -3 3 Z" />
          <path d="M 6 -9 L 9 -12 M 8 -4 L 10 3" stroke="#120c09" strokeWidth={1.4} />
        </g>
      </g>
      {/* 江上帆船 */}
      <Ship x={52} y={146} s={0.78} sail={pal.accentLight} sailEdge="#3a2418" flag={P.cinnabar} gold={GOLD} />
      <Ship x={128} y={154} s={0.58} flip sail="#c9a25a" sailEdge="#3a2418" flag={P.cinnabar} gold={GOLD} />
      {/* 左岸前景 */}
      <path d="M 0 160 L 0 136 C 28 132 58 138 88 146 L 104 160 Z" fill="#0a1110" />
      <g fill="none" stroke="#0a1110" strokeWidth={2.2} strokeLinecap="round">
        <path d="M 6 160 C 10 144 12 132 10 120 M 18 160 C 22 146 28 138 36 132 M 396 160 C 390 146 388 136 392 126" />
      </g>
      <g fill={P.goldLight} opacity={0.4}>
        {[[326, 70, 1.4], [288, 60, 1.6], [362, 92, 1.4], [212, 48, 1.2], [140, 56, 1.2]].map(([cx, cy, r]) => (
          <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} />
        ))}
      </g>
    </g>
  );
}
