import type { ReactElement } from 'react';
import { P } from './theme';
import { GOLD, INK, Flame, Ship, Flag, Roof, Crenels, Pine } from './locationCommon';
import type { SceneProps } from './locationScenesA';

/* ═══════════════════════ 许昌 · 奉诏 ═══════════════════════ */
export function SceneXuchang({ id, pal }: SceneProps): ReactElement {
  const roofFill = '#1b2430';
  const roofHi = '#2c3d52';
  return (
    <g>
      <rect width={400} height={160} fill={`url(#${id('sky')})`} />
      <rect width={400} height={160} fill={`url(#${id('glow')})`} />
      {/* 金色朝日 */}
      <circle cx={200} cy={54} r={50} fill={pal.glow} opacity={0.3} />
      <circle cx={200} cy={54} r={36} fill={pal.accentLight} opacity={0.88} />
      <circle cx={200} cy={54} r={44} fill="none" stroke={GOLD} strokeWidth={1.4} opacity={0.5} strokeDasharray="3 7" />
      {/* 远城与云气 */}
      <path d="M 0 122 L 0 100 L 28 100 L 28 92 L 40 92 L 40 100 L 70 100 L 70 90 L 84 90 L 84 100 L 100 100 L 100 160 L 0 160 Z" fill={pal.accentDark} opacity={0.7} />
      <path d="M 400 122 L 400 100 L 372 100 L 372 92 L 360 92 L 360 100 L 330 100 L 330 90 L 316 90 L 316 100 L 300 100 L 300 160 L 400 160 Z" fill={pal.accentDark} opacity={0.7} />
      <g fill="none" stroke={pal.accentLight} strokeWidth={3} opacity={0.25} strokeLinecap="round">
        <path d="M 18 64 C 34 56 50 62 64 58 M 332 60 C 350 52 366 58 382 54" />
      </g>
      {/* 阙楼（两侧） */}
      {[{ cx: 78 }, { cx: 322 }].map(({ cx }) => (
        <g key={cx}>
          <rect x={cx - 22} y={86} width={44} height={64} fill="#3c2a22" stroke={INK} strokeWidth={1.8} />
          <rect x={cx - 12} y={100} width={24} height={34} fill="#1a110d" />
          <path d={`M ${cx - 12} 104 L ${cx + 12} 104 M ${cx - 12} 118 L ${cx + 12} 118`} stroke={GOLD} strokeWidth={1} opacity={0.5} />
          <Roof cx={cx} y={72} w={70} h={18} fill={roofFill} ridge={GOLD} />
          <Roof cx={cx} y={54} w={48} h={16} fill={roofHi} ridge={GOLD} />
          <path d={`M ${cx} 54 L ${cx} 40`} stroke="#2a1c14" strokeWidth={2.2} />
          <path d={`M ${cx} 40 L ${cx + 16} 45 L ${cx} 51 Z`} fill={P.cinnabar} stroke={INK} strokeWidth={1} />
        </g>
      ))}
      {/* 廊庑 */}
      <rect x={98} y={108} width={74} height={40} fill="#3a2a22" stroke={INK} strokeWidth={1.6} />
      <rect x={228} y={108} width={74} height={40} fill="#3a2a22" stroke={INK} strokeWidth={1.6} />
      <path d="M 112 108 L 112 148 M 134 108 L 134 148 M 156 108 L 156 148 M 246 108 L 246 148 M 268 108 L 268 148 M 290 108 L 290 148" stroke="#211510" strokeWidth={2.2} opacity={0.7} />
      <Roof cx={135} y={98} w={82} h={16} fill={roofHi} ridge={GOLD} />
      <Roof cx={265} y={98} w={82} h={16} fill={roofHi} ridge={GOLD} />
      {/* 大殿 */}
      <g>
        <rect x={128} y={92} width={144} height={58} fill="#5a2a20" stroke={INK} strokeWidth={2} />
        {[142, 158, 174, 226, 242, 258].map((x) => (
          <rect key={x} x={x - 3} y={96} width={6} height={52} fill="#7a3526" stroke={INK} strokeWidth={1} />
        ))}
        <path d="M 182 150 L 182 104 L 218 104 L 218 150 Z" fill="#1a0f0b" stroke={GOLD} strokeWidth={1.6} />
        <path d="M 200 104 L 200 150 M 182 124 L 218 124" stroke={GOLD} strokeWidth={1.2} opacity={0.65} />
        <circle cx={191} cy={114} r={2} fill={GOLD} /><circle cx={209} cy={114} r={2} fill={GOLD} />
        <circle cx={191} cy={134} r={2} fill={GOLD} /><circle cx={209} cy={134} r={2} fill={GOLD} />
        {/* 重檐屋顶 */}
        <Roof cx={200} y={80} w={220} h={26} fill={roofFill} ridge={GOLD} up={9} />
        <Roof cx={200} y={48} w={156} h={30} fill={roofHi} ridge={GOLD} up={9} />
        <path d="M 200 48 L 200 32" stroke="#2a1c14" strokeWidth={2.6} />
        <circle cx={200} cy={48} r={4} fill={GOLD} stroke={INK} strokeWidth={1.2} />
        <path d="M 162 48 C 162 38 176 36 176 44 M 238 48 C 238 38 224 36 224 44" fill="none" stroke={GOLD} strokeWidth={2} strokeLinecap="round" />
        <path d="M 132 84 L 112 86 M 268 84 L 288 86" stroke={GOLD} strokeWidth={2} opacity={0.8} strokeLinecap="round" />
      </g>
      {/* 御道与仪仗 */}
      <path d="M 178 160 L 186 136 L 214 136 L 222 160 Z" fill="#4a4640" stroke={INK} strokeWidth={1.6} />
      <path d="M 186 142 L 214 142 M 183 150 L 217 150 M 200 136 L 200 160" stroke={GOLD} strokeWidth={1.2} opacity={0.5} />
      <g>
        {[['#5b82b8', 162], ['#c8452f', 176], ['#c8452f', 228], ['#5b82b8', 242]].map(([c, x], i) => (
          <g key={i} transform={`translate(${x} 160)`}>
            <line x1={0} y1={0} x2={0} y2={-26} stroke="#241811" strokeWidth={2} />
            <path d={`M 0 -26 L ${i % 2 === 0 ? 10 : -10} -22 L ${i % 2 === 2 ? 8 : 0} -16 L 0 -18 Z`} fill={c as string} stroke={INK} strokeWidth={0.8} />
            <circle cx={0} cy={-2} r={2.4} fill="#14100c" />
            <path d="M -3 -1 L 3 -1 L 4 6 L -4 6 Z" fill="#14100c" />
          </g>
        ))}
      </g>
      {/* 华表 */}
      {[128, 272].map((x) => (
        <g key={x}>
          <rect x={x - 2.6} y={118} width={5.2} height={36} fill="#6a5236" stroke={INK} strokeWidth={1} />
          <path d={`M ${x - 10} 124 L ${x + 10} 124 M ${x - 7} 120 L ${x + 7} 120`} stroke={GOLD} strokeWidth={2.4} strokeLinecap="round" />
          <circle cx={x} cy={116} r={4.4} fill={GOLD} stroke={INK} strokeWidth={1} />
        </g>
      ))}
      {/* 前景阶陛 */}
      <path d="M 0 160 L 0 148 L 120 142 L 165 160 Z" fill="#171c22" />
      <path d="M 400 160 L 400 148 L 280 142 L 235 160 Z" fill="#171c22" />
      <path d="M 0 148 L 120 142 L 165 160 M 400 148 L 280 142 L 235 160" fill="none" stroke={GOLD} strokeWidth={1.4} opacity={0.4} />
    </g>
  );
}

/* ═══════════════════════ 建业 · 固守 ═══════════════════════ */
export function SceneJianye({ id, pal }: SceneProps): ReactElement {
  return (
    <g>
      <rect width={400} height={160} fill={`url(#${id('sky')})`} />
      <rect width={400} height={160} fill={`url(#${id('glow')})`} />
      {/* 江月 */}
      <circle cx={332} cy={34} r={22} fill={pal.glow} opacity={0.3} />
      <circle cx={332} cy={34} r={15} fill={pal.accentLight} opacity={0.9} />
      <circle cx={332} cy={34} r={22} fill="none" stroke={GOLD} strokeWidth={1.2} opacity={0.4} strokeDasharray="2 5" />
      {/* 远山 */}
      <path d="M 0 102 L 46 82 L 90 96 L 130 80 L 176 102 L 230 92 L 280 104 L 340 86 L 400 98 L 400 160 L 0 160 Z" fill="#0c2422" opacity={0.9} />
      {/* 江面 */}
      <path d="M 0 118 L 400 116 L 400 160 L 0 160 Z" fill={`url(#${id('water')})`} />
      <g fill="none" stroke={pal.accentLight} strokeWidth={1.3} opacity={0.32}>
        <path d="M 12 138 C 36 134 58 142 84 138 M 30 152 C 56 148 80 156 106 152 M 240 148 C 268 144 292 152 320 148 M 330 136 C 352 132 374 140 396 136" />
        <path d="M 200 144 C 214 140 228 148 242 144 M 210 154 C 226 150 240 158 256 154" />
      </g>
      {/* 城垣主体 */}
      <g>
        <rect x={98} y={72} width={302} height={52} fill="#46514a" stroke={INK} strokeWidth={2} />
        <Crenels x1={102} x2={398} y={72} w={9} h={7} gap={9} fill="#46514a" stroke="#18201d" />
        <g stroke="#232c28" strokeWidth={1.2} opacity={0.65}>
          <path d="M 98 88 L 400 88 M 98 104 L 400 104 M 126 72 L 126 88 M 168 88 L 168 104 M 280 88 L 280 104 M 318 72 L 318 88 M 356 88 L 356 104 M 384 72 L 384 88" />
        </g>
        {/* 水门 */}
        <path d="M 196 128 L 196 98 C 196 74 250 74 250 98 L 250 128 Z" fill="#0a1211" stroke={GOLD} strokeWidth={2.2} />
        <path d="M 200 128 L 200 100 C 200 80 246 80 246 100 L 246 128" fill="none" stroke={GOLD} strokeWidth={1.4} opacity={0.65} />
        {[208, 217, 226, 235, 244].map((x) => (
          <line key={x} x1={x} y1={84} x2={x} y2={128} stroke="#2a3632" strokeWidth={2} />
        ))}
        <path d="M 196 110 L 250 110" stroke="#2a3632" strokeWidth={2} />
        {/* 城门楼（左） */}
        <g>
          <rect x={116} y={54} width={44} height={70} fill="#3e4943" stroke={INK} strokeWidth={1.8} />
          <rect x={130} y={74} width={16} height={26} rx={3} fill="#0c1412" />
          <Roof cx={138} y={38} w={72} h={19} fill="#1a2622" ridge={GOLD} up={7} />
          <Roof cx={138} y={22} w={48} h={16} fill="#24352f" ridge={GOLD} />
          <Flag x={138} top={-2} h={16} w={14} fill={pal.accent} gold={GOLD} poleTo={22} rib={P.cinnabar} />
          <circle cx={138} cy={68} r={4.4} fill={pal.glow} opacity={0.9} />
          <circle cx={138} cy={68} r={10} fill={`url(#${id('glow')})`} opacity={0.7} />
        </g>
        {/* 主敌楼（右） */}
        <g>
          <rect x={278} y={44} width={54} height={80} fill="#3a453f" stroke={INK} strokeWidth={1.9} />
          <rect x={292} y={68} width={26} height={34} fill="#0c1412" />
          <path d="M 292 76 L 318 76 M 300 68 L 300 102 M 310 68 L 310 102" stroke={GOLD} strokeWidth={1.1} opacity={0.5} />
          <Roof cx={305} y={28} w={84} h={20} fill="#1a2622" ridge={GOLD} up={8} />
          <Roof cx={305} y={10} w={56} h={18} fill="#24352f" ridge={GOLD} up={7} />
          <path d="M 305 10 L 305 -4" stroke="#2a1c14" strokeWidth={2.4} />
          <path d="M 305 -4 L 323 1 L 305 7 Z" fill={pal.accent} stroke={INK} strokeWidth={1} />
          <circle cx={305} cy={60} r={4.4} fill={pal.glow} opacity={0.9} />
          <circle cx={305} cy={60} r={10} fill={`url(#${id('glow')})`} opacity={0.7} />
        </g>
        {/* 城头旌旗 */}
        <Flag x={180} top={40} h={20} w={18} fill={pal.accent} gold={GOLD} poleTo={72} />
        <Flag x={362} top={44} h={20} w={18} fill={P.cinnabar} gold={GOLD} poleTo={72} flip />
      </g>
      {/* 栏江铁索 */}
      <path d="M 0 122 C 26 132 54 132 84 122" fill="none" stroke="#101b19" strokeWidth={3.4} />
      <path d="M 0 122 C 26 132 54 132 84 122" fill="none" stroke={GOLD} strokeWidth={1.2} strokeDasharray="4 5" opacity={0.6} />
      {/* 战船 */}
      <Ship x={46} y={142} s={0.74} sail={pal.accentLight} sailEdge="#24352f" flag={pal.accent} gold={GOLD} />
      <Ship x={104} y={152} s={0.56} flip sail="#c9a25a" sailEdge="#3a2418" flag={P.cinnabar} gold={GOLD} />
      {/* 右前景石岸 */}
      <path d="M 400 160 L 400 138 L 376 132 L 352 142 L 324 140 L 306 160 Z" fill="#07110f" />
      <path d="M 400 138 L 376 132 L 352 142 L 324 140" fill="none" stroke={GOLD} strokeWidth={1.3} opacity={0.35} />
      <g fill="none" stroke="#07110f" strokeWidth={2.2} strokeLinecap="round">
        <path d="M 344 160 C 342 148 342 138 346 128 M 354 160 C 356 150 362 142 370 138 M 388 160 C 384 148 382 140 386 130" />
      </g>
      <g fill={P.goldLight} opacity={0.5}>
        {[[140, 68, 1.6], [306, 60, 1.6], [242, 96, 1.4], [86, 104, 1.2], [366, 108, 1.4]].map(([cx, cy, r]) => (
          <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} />
        ))}
      </g>
    </g>
  );
}

/* ═══════════════════════ 夷陵 · 联军 ═══════════════════════ */
export function SceneYiling({ id, pal }: SceneProps): ReactElement {
  const fire = `url(#${id('fire')})`;
  return (
    <g>
      <rect width={400} height={160} fill={`url(#${id('sky')})`} />
      <rect width={400} height={160} fill={`url(#${id('glow')})`} />
      <circle cx={200} cy={72} r={42} fill={pal.glow} opacity={0.3} />
      <circle cx={200} cy={72} r={26} fill={pal.accentLight} opacity={0.82} />
      {/* 峡江远山 */}
      <path d="M 0 116 L 44 86 L 86 104 L 126 78 L 170 102 L 204 90 L 244 104 L 286 82 L 328 100 L 366 88 L 400 102 L 400 160 L 0 160 Z" fill="#1a2c26" stroke={GOLD} strokeWidth={1} strokeOpacity={0.2} />
      <path d="M 0 130 L 60 110 L 110 122 L 160 108 L 210 122 L 260 108 L 310 122 L 360 108 L 400 120 L 400 160 L 0 160 Z" fill="#0f1d18" />
      {/* 营地地面 */}
      <path d="M 0 136 C 70 126 140 134 200 130 C 268 126 330 134 400 128 L 400 160 L 0 160 Z" fill={pal.ground} />
      {/* 中央联军三旗 */}
      <Flag x={144} top={34} h={46} w={34} fill="#5b82b8" gold={GOLD} rib={P.cinnabar} poleTo={150} />
      <Flag x={196} top={24} h={54} w={38} fill="#c9533c" gold={GOLD} rib={P.cinnabar} poleTo={152} />
      {Flag && <Flag x={252} top={36} h={44} w={32} fill="#3e9a86" gold={GOLD} rib={P.cinnabar} poleTo={150} flip />}
      {/* 中军帐与营帐 */}
      <g>
        <path d="M 168 142 L 196 118 L 230 118 L 258 142 Z" fill="#e4d8bd" stroke={INK} strokeWidth={1.6} strokeLinejoin="round" />
        <path d="M 210 142 L 210 124 M 196 118 L 212 108 L 230 118" fill="none" stroke={INK} strokeWidth={1.6} />
        <path d="M 212 108 L 212 96 L 226 100 L 212 106 Z" fill={pal.accent} stroke={INK} strokeWidth={1} />
        <path d="M 206 142 L 202 126 M 220 142 L 224 126" stroke={GOLD} strokeWidth={1.4} opacity={0.7} />
        {[{ x: 118, s: 1 }, { x: 292, s: 0.9 }, { x: 330, s: 0.74 }].map(({ x, s }) => (
          <g key={x} transform={`translate(${x} 142) scale(${s})`}>
            <path d="M -20 0 L 0 -22 L 20 0 Z" fill="#cfc2a3" stroke={INK} strokeWidth={1.4} strokeLinejoin="round" />
            <path d="M 0 0 L 0 -20 M -6 0 L 0 -16 L 6 0" fill="none" stroke={INK} strokeWidth={1.2} />
            <path d="M 0 -22 L 0 -32 L 10 -28 L 0 -25 Z" fill={P.cinnabar} stroke={INK} strokeWidth={0.9} />
          </g>
        ))}
      </g>
      {/* 营火 */}
      <circle cx={170} cy={144} r={24} fill={`url(#${id('glow')})`} />
      <Flame x={170} y={146} s={0.5} fire={fire} />
      <Flame x={138} y={146} s={0.38} fire={fire} />
      <Flame x={284} y={146} s={0.42} fire={fire} />
      <Flame x={242} y={136} s={0.3} fire={fire} />
      <path d="M 170 140 C 160 126 178 116 166 102" fill="none" stroke={pal.accentLight} strokeWidth={2.4} opacity={0.35} strokeLinecap="round" />
      {/* 两侧密林 */}
      <g>
        <Pine x={22} y={146} s={1.5} fill="#101e18" hi="#3a6a4c" />
        <Pine x={56} y={140} s={1.15} fill="#13231c" hi="#3a6a4c" />
        <Pine x={86} y={148} s={0.95} fill="#101e18" hi="#315c42" />
        <Pine x={112} y={136} s={0.66} fill="#14261f" hi="#315c42" />
        <Pine x={378} y={148} s={1.5} fill="#101e18" hi="#3a6a4c" />
        <Pine x={346} y={140} s={1.14} fill="#13231c" hi="#3a6a4c" />
        <Pine x={318} y={148} s={0.9} fill="#101e18" hi="#315c42" />
        <Pine x={296} y={134} s={0.62} fill="#14261f" hi="#315c42" />
      </g>
      {/* 前景树干与火光余烬 */}
      <path d="M 0 160 L 0 136 L 22 130 L 38 142 L 58 138 L 70 160 Z" fill="#0a130f" />
      <path d="M 400 160 L 400 138 L 380 132 L 360 144 L 342 140 L 332 160 Z" fill="#0a130f" />
      <g fill={P.goldLight}>
        {[[166, 108, 1.6, 0.7], [190, 84, 1.3, 0.55], [238, 96, 1.5, 0.6], [278, 112, 1.4, 0.55], [122, 122, 1.2, 0.5], [306, 120, 1.3, 0.5]].map(([cx, cy, r, o]) => (
          <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} opacity={o} />
        ))}
      </g>
    </g>
  );
}

/* ═══════════════════════ 街亭 · 断汲 ═══════════════════════ */
function Amphora({ x, y, rot = 0, s = 1, fill = '#8a6a44' }: { x: number; y: number; rot?: number; s?: number; fill?: string }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      {/* 双耳 */}
      <path d="M -10 -22 C -22 -22 -22 -8 -12 -4 M 10 -22 C 22 -22 22 -8 12 -4" fill="none" stroke={INK} strokeWidth={3.4} strokeLinecap="round" />
      <path d="M -10 -22 C -22 -22 -22 -8 -12 -4 M 10 -22 C 22 -22 22 -8 12 -4" fill="none" stroke={GOLD} strokeWidth={1.2} opacity={0.55} strokeLinecap="round" />
      {/* 瓶身 */}
      <path d="M -10 -26 C -4 -33 4 -33 10 -26 C 16 -20 16 -11 12 -5 C 23 1 25 15 15 23 C 7 29 -7 29 -15 23 C -25 15 -23 1 -12 -5 C -16 -11 -16 -20 -10 -26 Z" fill={fill} stroke={INK} strokeWidth={1.8} strokeLinejoin="round" />
      <ellipse cx={0} cy={-27} rx={10.4} ry={3.4} fill="#2a1f14" stroke={INK} strokeWidth={1.2} />
      <path d="M -9 -4 C 0 0 0 18 -8 22" fill="none" stroke={GOLD} strokeWidth={2} opacity={0.55} strokeLinecap="round" />
      <path d="M -15 10 C -8 14 6 14 16 8" fill="none" stroke="#5a4228" strokeWidth={2} />
      <path d="M 3 -18 L 8 -8 L 2 -2 L 9 6" fill="none" stroke={INK} strokeWidth={1.3} />
    </g>
  );
}

export function SceneJieting({ id, pal }: SceneProps): ReactElement {
  return (
    <g>
      <rect width={400} height={160} fill={`url(#${id('sky')})`} />
      <rect width={400} height={160} fill={`url(#${id('glow')})`} />
      {/* 昏黄日轮 */}
      <circle cx={312} cy={38} r={34} fill={pal.glow} opacity={0.26} />
      <circle cx={312} cy={38} r={23} fill={pal.accentLight} opacity={0.8} />
      <circle cx={312} cy={38} r={32} fill="none" stroke={GOLD} strokeWidth={1.2} opacity={0.35} strokeDasharray="3 7" />
      {/* 荒山 */}
      <path d="M 0 118 L 42 88 L 74 102 L 112 76 L 150 98 L 192 84 L 232 104 L 272 84 L 312 102 L 352 86 L 400 104 L 400 160 L 0 160 Z" fill="#2a2a24" />
      <path d="M 0 132 L 56 108 L 108 124 L 164 104 L 220 124 L 280 106 L 336 124 L 400 108 L 400 160 L 0 160 Z" fill="#1a1914" />
      {/* 枯崖（两侧） */}
      <path d="M 0 160 L 0 52 L 20 46 L 38 68 L 54 60 L 72 94 L 88 104 L 96 136 L 112 160 Z" fill="#231d15" stroke={INK} strokeWidth={1.8} strokeLinejoin="round" />
      <path d="M 400 160 L 400 66 L 382 58 L 366 82 L 348 74 L 334 108 L 318 120 L 312 160 Z" fill="#231d15" stroke={INK} strokeWidth={1.8} strokeLinejoin="round" />
      <g fill="none" stroke={pal.accentLight} strokeWidth={1.2} opacity={0.35}>
        <path d="M 18 60 L 30 100 L 50 136 M 50 74 L 66 110 L 82 148 M 380 72 L 366 108 L 348 144 M 350 84 L 336 122 L 326 150" />
      </g>
      {/* 干裂土地 */}
      <path d="M 0 160 L 96 136 L 180 132 L 260 134 L 340 130 L 400 134 L 400 160 Z" fill="#463a28" />
      <g fill="none" stroke="#1c160e" strokeWidth={1.8} opacity={0.8} strokeLinecap="round">
        <path d="M 108 148 L 128 152 L 142 160 M 128 152 L 140 146 M 168 148 L 190 154 L 214 150 M 214 150 L 230 158 M 246 148 L 270 142 L 294 148 M 270 142 L 282 152" />
        <path d="M 62 152 L 80 146 L 92 150 M 330 148 L 356 154 L 380 148" />
      </g>
      <g fill="none" stroke={GOLD} strokeWidth={1} opacity={0.28}>
        <path d="M 110 147 L 128 151 L 141 158 M 248 146 L 270 141 L 292 146 M 332 147 L 356 152 L 378 147" />
      </g>
      {/* 枯井 */}
      <g>
        {/* 井台 */}
        <ellipse cx={150} cy={146} rx={48} ry={10} fill="#332d24" stroke={INK} strokeWidth={1.6} />
        <path d="M 110 132 C 110 146 126 153 150 153 C 174 153 190 146 190 132 L 190 120 C 190 134 174 142 150 142 C 126 142 110 134 110 120 Z" fill="#4e4638" stroke={INK} strokeWidth={1.8} />
        <ellipse cx={150} cy={120} rx={40} ry={11} fill="#2a241b" stroke={GOLD} strokeWidth={2.2} />
        <ellipse cx={150} cy={121} rx={29} ry={7.2} fill="#0d0b08" stroke={INK} strokeWidth={1.4} />
        {/* 井口裂缝与缺口 */}
        <path d="M 162 112 L 174 116 L 180 124 L 190 120" fill="none" stroke={INK} strokeWidth={2.4} />
        <path d="M 110 126 C 118 122 126 130 136 126 M 170 130 L 182 136" fill="none" stroke="#2a241b" strokeWidth={1.6} />
        {/* 井架 */}
        <g stroke="#2c1e14" strokeLinecap="round" fill="none">
          <path d="M 116 124 L 108 84 M 186 124 L 194 88" strokeWidth={4} />
          <path d="M 116 124 L 108 84 M 186 124 L 194 88" strokeWidth={1.2} stroke={GOLD} opacity={0.45} />
          <path d="M 104 90 L 198 86" strokeWidth={3.4} />
        </g>
        {/* 断绳与辘轳 */}
        <circle cx={154} cy={88} r={7} fill="#3a2a1c" stroke={GOLD} strokeWidth={1.4} />
        <path d="M 156 94 C 160 102 158 108 152 114 M 152 114 L 148 122" fill="none" stroke="#c9b48a" strokeWidth={1.8} strokeLinecap="round" />
        {/* 破桶 */}
        <g transform="translate(104 142) rotate(-24)">
          <path d="M -11 -8 L 11 -8 L 9 8 L -9 8 Z" fill="#6a5034" stroke={INK} strokeWidth={1.6} />
          <path d="M -10.4 -4 L 10.4 -4 M -9.6 4 L 9.6 4" stroke={GOLD} strokeWidth={1.4} opacity={0.75} />
          <path d="M -11 -8 C -11 -13 11 -13 11 -8" fill="none" stroke={INK} strokeWidth={1.8} />
        </g>
      </g>
      {/* 空水罐 */}
      <Amphora x={256} y={140} rot={-74} s={1.05} fill="#8a6a44" />
      <Amphora x={304} y={136} rot={10} s={0.92} fill="#7a5a38" />
      <path d="M 318 150 C 328 146 340 150 346 156 L 330 158 Z" fill="#6a5034" stroke={INK} strokeWidth={1.2} />
      <path d="M 276 152 L 288 148 L 296 154 L 284 158 Z" fill="#6a5034" stroke={INK} strokeWidth={1.2} />
      {/* 残旗与枯草 */}
      <g>
        <line x1={350} y1={146} x2={360} y2={92} stroke="#2a1c14" strokeWidth={3} strokeLinecap="round" />
        <path d="M 360 92 C 372 94 382 102 390 100 C 384 110 382 120 386 130 C 374 124 364 118 354 120 Z" fill="#5a2a20" stroke={INK} strokeWidth={1.4} strokeLinejoin="round" />
        <path d="M 362 96 C 372 100 380 104 386 104" fill="none" stroke={GOLD} strokeWidth={1} opacity={0.45} />
      </g>
      <g fill="none" stroke="#100d09" strokeWidth={2} strokeLinecap="round">
        <path d="M 66 160 C 70 148 76 140 84 134 M 74 160 C 80 150 88 146 96 144 M 192 160 C 194 150 198 144 202 138 M 392 160 C 388 148 386 140 390 132 M 226 160 C 228 152 232 146 238 142" />
      </g>
      {/* 风沙 */}
      <g fill="none" stroke={pal.accentLight} strokeWidth={1.6} opacity={0.3} strokeLinecap="round">
        <path d="M 40 114 C 72 106 104 114 136 108 M 228 94 C 258 86 294 94 326 88" />
      </g>
      {[[78, 78, 1.4, 0.4], [222, 68, 1.2, 0.35], [336, 104, 1.4, 0.35]].map(([cx, cy, r, o]) => (
        <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} fill={pal.accentLight} opacity={o} />
      ))}
    </g>
  );
}

/* ═══════════════════════ 汉中 · 屯田 ═══════════════════════ */
export function SceneHanzhong({ id, pal }: SceneProps): ReactElement {
  const crops = ['#e0b45c', '#9aa24c', '#c9a04e', '#7f9a52'];
  return (
    <g>
      <rect width={400} height={160} fill={`url(#${id('sky')})`} />
      <rect width={400} height={160} fill={`url(#${id('glow')})`} />
      {/* 暖阳 */}
      <circle cx={322} cy={34} r={36} fill={pal.glow} opacity={0.35} />
      <circle cx={322} cy={34} r={23} fill={pal.accentLight} opacity={0.92} />
      <circle cx={322} cy={34} r={32} fill="none" stroke={GOLD} strokeWidth={1.3} opacity={0.45} strokeDasharray="3 6" />
      {/* 远山 */}
      <path d="M 0 96 L 48 64 L 96 86 L 144 58 L 192 84 L 236 70 L 282 90 L 330 68 L 372 88 L 400 76 L 400 160 L 0 160 Z" fill="#1f3a40" opacity={0.82} />
      <path d="M 0 106 L 56 82 L 112 98 L 168 78 L 228 98 L 290 82 L 350 100 L 400 88 L 400 160 L 0 160 Z" fill="#182c28" />
      {/* 田垄梯田 */}
      <path d="M 0 160 L 0 118 C 60 106 120 124 190 112 C 260 100 330 110 400 92 L 400 160 Z" fill="#334826" />
      {[4, 3, 2, 1, 0].map((k) => {
        const left = 152 - k * 12;
        const right = 100 - k * 9;
        const tx = `M -10 ${left} C 60 ${left - 26} 130 ${left + 4} 200 ${left - 14} C 270 ${left - 26} 340 ${left - 12} 410 ${right}`;
        const d = `${tx} L 410 ${right + 13} C 340 ${left - 12 + 13} 270 ${left - 26 + 13} 200 ${left - 14 + 13} C 130 ${left + 4 + 13} 60 ${left - 26 + 13} -10 ${left + 13} Z`;
        return (
          <g key={k}>
            <path d={d} fill={crops[k % crops.length]} opacity={k % 2 === 0 ? 0.86 : 0.92} stroke={INK} strokeWidth={1} />
            <path d={tx} fill="none" stroke={P.goldLight} strokeWidth={1.8} opacity={0.65} />
            {k < 4 && (
              <path d={tx} fill="none" stroke="#2a3a1c" strokeWidth={1.2} opacity={0.5} transform="translate(0 6)" />
            )}
          </g>
        );
      })}
      {/* 禾苗短笔触 */}
      <g stroke="#d9c06a" strokeWidth={1.2} opacity={0.5} strokeLinecap="round">
        <path d="M 30 126 L 34 118 M 52 124 L 54 116 M 84 122 L 88 114 M 122 120 L 124 112 M 234 104 L 236 96 M 262 100 L 264 92 M 304 98 L 306 90 M 348 94 L 350 86 M 64 136 L 68 128 M 140 132 L 142 124 M 268 112 L 270 104 M 330 108 L 332 100" />
      </g>
      {/* 农舍与谷仓 */}
      <g>
        <g transform="translate(292 92)">
          <path d="M -24 0 L -20 -16 L 20 -16 L 24 0 Z" fill="#8a6a44" stroke={INK} strokeWidth={1.5} />
          <path d="M -30 -14 L 0 -30 L 30 -14 Z" fill="#c9a25a" stroke={INK} strokeWidth={1.5} strokeLinejoin="round" />
          <path d="M -26 -14 L 0 -27 L 26 -14" fill="none" stroke={P.goldLight} strokeWidth={1.4} opacity={0.6} />
          <rect x={-6} y={-10} width={10} height={10} fill="#2a1c12" />
          <path d="M 14 -26 L 16 -38" stroke="#2a1c14" strokeWidth={1.8} />
          <path d="M 16 -38 C 22 -34 26 -30 24 -24 C 20 -28 16 -30 14 -32" fill="none" stroke={pal.accentLight} strokeWidth={2} opacity={0.45} strokeLinecap="round" />
        </g>
        <g transform="translate(52 122) scale(0.8)">
          <path d="M -22 0 L -18 -14 L 18 -14 L 22 0 Z" fill="#8a6a44" stroke={INK} strokeWidth={1.6} />
          <path d="M -28 -12 L 0 -27 L 28 -12 Z" fill="#c9a25a" stroke={INK} strokeWidth={1.6} strokeLinejoin="round" />
          <rect x={-5} y={-9} width={10} height={9} fill="#2a1c12" />
        </g>
        <g transform="translate(352 84) scale(0.82)">
          <path d="M -12 0 L -12 -22 L 12 -22 L 12 0 Z" fill="#8a6a44" stroke={INK} strokeWidth={1.6} />
          <path d="M -18 -20 L 0 -38 L 18 -20 Z" fill="#b9903f" stroke={INK} strokeWidth={1.6} strokeLinejoin="round" />
          <path d="M -10 -22 L -10 -6 M 0 -22 L 0 -6 M 10 -22 L 10 -6" stroke="#4a3420" strokeWidth={1.4} />
        </g>
        <Pine x={252} y={98} s={0.62} fill="#20341f" hi="#5a8a4c" />
        <Pine x={104} y={116} s={0.54} fill="#20341f" hi="#5a8a4c" />
      </g>
      {/* 田间水道 */}
      <path d="M 0 136 C 36 140 66 150 102 160 L 0 160 Z" fill={`url(#${id('water')})`} />
      <path d="M 0 136 C 36 140 66 150 102 160" fill="none" stroke={pal.accentLight} strokeWidth={1.4} opacity={0.5} />
      <path d="M 14 146 C 30 148 46 154 60 160 M 30 142 C 44 146 58 152 74 158" fill="none" stroke={P.goldLight} strokeWidth={1.1} opacity={0.45} />
      {/* 飞鸟 */}
      <g fill="none" stroke="#1a1a14" strokeWidth={1.8} strokeLinecap="round">
        <path d="M 240 40 C 244 36 248 36 250 40 C 252 36 256 36 260 40 M 274 52 C 278 48 282 48 284 52 C 286 48 290 48 294 52 M 212 52 C 216 48 220 48 222 52 C 224 48 228 48 232 52" />
      </g>
      {/* 前景田埂 */}
      <path d="M 0 160 L 0 150 C 50 148 100 154 150 160 Z" fill="#16240f" />
      <g stroke="#d9c06a" strokeWidth={1.4} opacity={0.55} strokeLinecap="round">
        <path d="M 170 154 L 172 146 M 184 156 L 186 148 M 200 155 L 202 148 M 218 156 L 220 149" />
      </g>
    </g>
  );
}

/* ═══════════════════════ 合肥 · 守军 ═══════════════════════ */
function WallShield({ x, y, s = 1, fill }: { x: number; y: number; s?: number; fill: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M -13 -18 C -5 -22 5 -22 13 -18 L 15 -2 C 15 8 8 16 0 20 C -8 16 -15 8 -15 -2 Z" fill={fill} stroke={INK} strokeWidth={1.8} strokeLinejoin="round" />
      <path d="M -9 -14 C -4 -17 4 -17 9 -14 L 11 -2 C 11 5 6 11 0 14 C -6 11 -11 5 -11 -2 Z" fill="none" stroke={GOLD} strokeWidth={1.6} />
      <circle cx={0} cy={-1} r={5} fill={GOLD} stroke={INK} strokeWidth={1.2} />
      <circle cx={0} cy={-1} r={1.8} fill={INK} />
      <path d="M -11 -12 L 11 -12" stroke={GOLD} strokeWidth={1.2} opacity={0.6} />
    </g>
  );
}

function UprightSpear({ x, top, bottom = 120, tassel = true }: { x: number; top: number; bottom?: number; tassel?: boolean }) {
  return (
    <g>
      <line x1={x} y1={top + 12} x2={x + 1.5} y2={bottom} stroke="#241811" strokeWidth={2.4} strokeLinecap="round" />
      <line x1={x} y1={top + 12} x2={x + 1.5} y2={bottom} stroke={GOLD} strokeWidth={0.7} opacity={0.45} />
      <path d={`M ${x - 0.5} ${top + 14} C ${x - 5} ${top + 6} ${x - 2} ${top + 2} ${x + 0.5} ${top - 4} C ${x + 3} ${top + 2} ${x + 5} ${top + 6} ${x + 2} ${top + 14} Z`} fill={P.silver} stroke={INK} strokeWidth={1.1} strokeLinejoin="round" />
      {tassel && (
        <path d={`M ${x + 1} ${top + 14} C ${x - 7} ${top + 18} ${x - 9} ${top + 27} ${x - 5} ${top + 34} C ${x - 2} ${top + 26} ${x + 2} ${top + 20} ${x + 4} ${top + 16} Z`} fill={P.cinnabar} stroke={INK} strokeWidth={0.9} />
      )}
    </g>
  );
}

export function SceneHefei({ id, pal }: SceneProps): ReactElement {
  return (
    <g>
      <rect width={400} height={160} fill={`url(#${id('sky')})`} />
      <rect width={400} height={160} fill={`url(#${id('glow')})`} />
      {/* 冷月 / 日轮 */}
      <circle cx={338} cy={32} r={30} fill={pal.glow} opacity={0.28} />
      <circle cx={338} cy={32} r={19} fill={pal.accentLight} opacity={0.82} />
      {/* 远山与战云 */}
      <path d="M 0 112 L 44 90 L 90 104 L 130 86 L 178 102 L 228 90 L 276 104 L 330 86 L 372 100 L 400 90 L 400 160 L 0 160 Z" fill="#161b1f" />
      <g fill="none" stroke="#22262a" strokeWidth={8} opacity={0.6} strokeLinecap="round">
        <path d="M 24 54 C 44 44 64 52 86 46 M 296 60 C 316 50 338 56 360 48" />
      </g>
      {/* 城楼与城墙 */}
      <g>
        <rect x={86} y={74} width={314} height={62} fill="#4f4a3c" stroke={INK} strokeWidth={2} />
        <Crenels x1={90} x2={398} y={74} w={9} h={7} gap={9} fill="#4f4a3c" stroke="#1c1811" />
        <g stroke="#2a2418" strokeWidth={1.2} opacity={0.65}>
          <path d="M 86 90 L 400 90 M 86 106 L 400 106 M 86 122 L 400 122 M 110 74 L 110 90 M 146 90 L 146 106 M 178 106 L 178 122 M 300 90 L 300 106 M 338 74 L 338 90 M 370 106 L 370 122 M 390 90 L 390 106" />
        </g>
        {/* 城门楼 */}
        <rect x={216} y={56} width={68} height={80} fill="#443f33" stroke={INK} strokeWidth={2} />
        <rect x={232} y={96} width={36} height={42} fill="#17130e" stroke={GOLD} strokeWidth={2.2} />
        <path d="M 250 96 L 250 138 M 232 110 L 268 110 M 232 124 L 268 124" stroke={GOLD} strokeWidth={1.4} opacity={0.6} />
        {[[240, 103], [260, 103], [240, 117], [260, 117], [240, 131], [260, 131]].map(([cx, cy]) => (
          <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={1.8} fill={GOLD} opacity={0.8} />
        ))}
        <Roof cx={250} y={38} w={116} h={23} fill="#1c1814" ridge={GOLD} up={8} />
        <Roof cx={250} y={20} w={80} h={20} fill="#26211a" ridge={GOLD} up={7} />
        <circle cx={250} cy={20} r={3.6} fill={GOLD} stroke={INK} strokeWidth={1} />
        <Flag x={250} top={-6} h={16} w={16} fill={pal.accent} gold={GOLD} poleTo={22} rib={P.cinnabar} />
        {/* 城墙上的守军盾阵 */}
        <UprightSpear x={118} top={40} />
        <UprightSpear x={140} top={30} />
        <UprightSpear x={162} top={44} />
        <UprightSpear x={184} top={32} />
        <UprightSpear x={204} top={46} />
        <UprightSpear x={296} top={38} />
        <UprightSpear x={318} top={28} />
        <UprightSpear x={340} top={42} />
        <UprightSpear x={362} top={34} />
        <UprightSpear x={384} top={44} />
        <WallShield x={112} y={86} fill="#8a744e" />
        <WallShield x={142} y={86} fill={pal.accent} />
        <WallShield x={172} y={86} fill="#8a744e" />
        <WallShield x={200} y={86} fill={P.cinnabar} s={0.92} />
        <WallShield x={300} y={86} fill="#8a744e" />
        <WallShield x={330} y={86} fill={pal.accent} />
        <WallShield x={360} y={86} fill={P.cinnabar} />
        <WallShield x={388} y={86} fill="#8a744e" s={0.9} />
        {/* 插在盾上的箭 */}
        <g stroke="#2a1c12" strokeWidth={1.6} strokeLinecap="round">
          <path d="M 104 72 L 114 82 M 138 70 L 144 82 M 168 68 L 172 82 M 326 70 L 330 82 M 356 68 L 358 82 M 392 70 L 388 82" />
        </g>
        <g stroke={P.ivory} strokeWidth={1.6} strokeLinecap="round">
          <path d="M 102 70 L 105 74 M 104 69 L 107 73 M 136 68 L 139 72 M 166 66 L 169 70 M 324 68 L 327 72 M 354 66 L 357 70 M 394 68 L 391 72" />
        </g>
        {/* 两侧旗帜 */}
        <Flag x={100} top={34} h={22} w={20} fill={P.cinnabar} gold={GOLD} poleTo={74} />
        <Flag x={376} top={30} h={22} w={20} fill={pal.accent} gold={GOLD} poleTo={74} flip />
      </g>
      {/* 近景拒马与盾牌 */}
      <path d="M 0 160 L 0 132 L 40 128 L 80 138 L 104 160 Z" fill="#0b0e0f" />
      <g>
        {/* 拒马 */}
        <g stroke="#3a2a1a" strokeWidth={4} strokeLinecap="round">
          <path d="M 14 152 L 82 134 M 22 134 L 74 154" />
        </g>
        <g stroke="#3a2a1a" strokeWidth={3} strokeLinecap="round">
          <path d="M 30 142 L 20 132 M 46 139 L 52 126 M 62 136 L 72 128 M 38 150 L 28 156 M 54 147 L 48 158 M 70 143 L 80 152" />
        </g>
        <g fill={P.silver} opacity={0.75}>
          <path d="M 20 132 L 16 126 L 24 131 Z M 52 126 L 53 119 L 57 128 Z M 72 128 L 76 122 L 74 130 Z" />
        </g>
        <WallShield x={44} y={156} fill="#6b5a3f" s={1.1} />
        <WallShield x={14} y={158} fill="#8a744e" s={0.92} />
      </g>
      <path d="M 400 160 L 400 138 L 372 132 L 346 142 L 322 138 L 304 160 Z" fill="#0b0e0f" />
      <line x1={332} y1={160} x2={318} y2={110} stroke="#241811" strokeWidth={2.6} strokeLinecap="round" />
      <path d="M 318 110 L 312 100 L 320 104 L 327 98 L 325 112 Z" fill={P.silver} stroke={INK} strokeWidth={1} strokeLinejoin="round" />
      <g fill={P.goldLight} opacity={0.45}>
        {[[250, 8, 1.6], [292, 58, 1.4], [208, 62, 1.4], [364, 60, 1.3], [118, 58, 1.3]].map(([cx, cy, r]) => (
          <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} />
        ))}
      </g>
    </g>
  );
}

/* ═══════════════════════ 通用兜底场景 ═══════════════════════ */
export function SceneFallback({ id, pal }: SceneProps): ReactElement {
  return (
    <g>
      <rect width={400} height={160} fill={`url(#${id('sky')})`} />
      <rect width={400} height={160} fill={`url(#${id('glow')})`} />
      <circle cx={300} cy={46} r={28} fill={pal.accentLight} opacity={0.35} />
      <circle cx={300} cy={46} r={40} fill="none" stroke={GOLD} strokeWidth={1.4} opacity={0.4} />
      <path d="M 0 128 L 48 94 L 92 112 L 140 84 L 184 110 L 228 92 L 274 114 L 320 88 L 364 108 L 400 96 L 400 160 L 0 160 Z" fill="#122420" opacity={0.9} />
      <path d="M 0 142 L 70 120 L 130 132 L 200 118 L 270 134 L 340 122 L 400 134 L 400 160 L 0 160 Z" fill={pal.ground} />
      <Flag x={120} top={62} h={34} w={28} fill={pal.accent} gold={GOLD} rib={P.cinnabar} />
      <Flag x={282} top={70} h={30} w={26} fill={pal.accentDark} gold={GOLD} rib={P.cinnabar} flip />
    </g>
  );
}
