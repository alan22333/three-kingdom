import type { ReactElement } from 'react';
import { CJK_KAI, P } from './theme';
import type { CardTheme } from './cardTheme';
import type { Motif } from './portraits';

const INK = '#140f0d';

function TalismanPaper({
  x, y, rot, scale = 1, t,
}: { x: number; y: number; rot: number; scale?: number; t: CardTheme }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${scale})`}>
      <rect x={-14} y={-32} width={28} height={64} rx={2} fill={`url(#${t.id('paper')})`} stroke={P.cinnabarDark} strokeWidth={2} />
      <rect x={-10} y={-27} width={20} height={54} fill="none" stroke={P.cinnabar} strokeWidth={1} opacity={0.55} />
      <path d="M -6 -20 C 4 -24 -3 -14 6 -10 M -6 -4 C 5 0 -5 8 6 12 M 0 -14 L 0 17" fill="none" stroke={P.cinnabarDark} strokeWidth={2} strokeLinecap="round" />
      <text x={0} y={-2} textAnchor="middle" fontFamily={CJK_KAI} fontWeight={700} fontSize={15} fill={P.cinnabarDark}>黄</text>
      <path d="M -8 22 C -2 26 2 26 8 22" fill="none" stroke={P.cinnabarDark} strokeWidth={2} strokeLinecap="round" />
    </g>
  );
}

function BambooStalk({ x, lean, t, opacity }: { x: number; lean: number; t: CardTheme; opacity: number }) {
  const segs: ReactElement[] = [];
  for (let i = 0; i < 8; i++) {
    const y = 24 + i * 48;
    const dx = lean * (i + 1) * 2;
    segs.push(
      <g key={i}>
        <rect x={x + dx - 4} y={y} width={8} height={42} rx={3} fill={t.id('bambooFill') ? `url(#${t.id('bambooFill')})` : '#4f7a5e'} opacity={opacity} />
        <rect x={x + dx - 6} y={y + 42} width={12} height={5} rx={2} fill={darkenHex('#365a45')} opacity={opacity + 0.08} />
      </g>,
    );
  }
  return <g>{segs}</g>;
}

function darkenHex(_hex: string): string {
  return '#2c4c3b';
}

function Motif({ kind, t, i }: { kind: Motif; t: CardTheme; i: number }): ReactElement | null {
  const { fac, spec } = t;
  switch (kind) {
    case 'sun': {
      const cx = i === 0 ? 216 : 84;
      return (
        <g>
          <circle cx={cx} cy={102} r={78} fill="none" stroke={t.trimLight} strokeWidth={1.2} opacity={0.34} />
          <circle cx={cx} cy={102} r={64} fill={`url(#${t.id('sun')})`} opacity={0.96} />
          <circle cx={cx} cy={102} r={50} fill="none" stroke={t.trimLight} strokeWidth={1.4} opacity={0.38} />
          <circle cx={cx} cy={102} r={64} fill="none" stroke={t.trimLight} strokeWidth={2} opacity={0.5} />
        </g>
      );
    }
    case 'moon':
      return (
        <g>
          <circle cx={214} cy={96} r={62} fill="none" stroke={t.trimLight} strokeWidth={1.5} opacity={0.4} strokeDasharray="3 6" />
          <circle cx={214} cy={96} r={52} fill={`url(#${t.id('moon')})`} opacity={0.95} />
          <path d="M 174 126 C 196 116 232 116 258 128 C 238 136 200 138 174 126 Z" fill={fac.mid} opacity={0.55} />
          <path d="M 188 72 C 204 64 230 62 246 70" fill="none" stroke={fac.mid} strokeWidth={3} opacity={0.28} strokeLinecap="round" />
        </g>
      );
    case 'rays': {
      const rays = [-156, -134, -112, -90, -68, -46, -24, -2, 20];
      return (
        <g>
          {rays.map((deg, idx) => {
            const rad = (deg * Math.PI) / 180;
            const x1 = 150 + Math.cos(rad) * 104;
            const y1 = 198 + Math.sin(rad) * 104;
            const x2 = 150 + Math.cos(rad) * 380;
            const y2 = 198 + Math.sin(rad) * 380;
            return (
              <line
                key={deg}
                x1={x1} y1={y1} x2={x2} y2={y2}
                stroke={idx % 2 === 0 ? t.trimLight : fac.light}
                strokeWidth={idx % 2 === 0 ? 5 : 2.4}
                opacity={idx % 2 === 0 ? 0.13 : 0.24}
              />
            );
          })}
        </g>
      );
    }
    case 'mountains':
      return (
        <g>
          <path
            d="M 0 296 L 32 252 L 58 272 L 94 224 L 128 268 L 168 238 L 204 274 L 240 228 L 270 262 L 300 240 L 300 400 L 0 400 Z"
            fill={mixLocal(fac.base, fac.light, 0.34)}
            opacity={0.55}
          />
          <path
            d="M 0 296 L 32 252 L 58 272 L 94 224 L 128 268 L 168 238 L 204 274 L 240 228 L 270 262 L 300 240"
            fill="none" stroke={t.trimLight} strokeWidth={1.5} opacity={0.3}
          />
          <path
            d="M 0 336 L 40 294 L 74 322 L 112 278 L 146 318 L 188 290 L 226 324 L 262 288 L 300 320 L 300 400 L 0 400 Z"
            fill={fac.deep}
            opacity={0.92}
          />
          <path
            d="M 0 336 L 40 294 L 74 322 L 112 278 L 146 318 L 188 290 L 226 324 L 262 288 L 300 320"
            fill="none" stroke={t.trim} strokeWidth={1.6} opacity={0.3}
          />
        </g>
      );
    case 'flames': {
      const flames = (
        <g>
          <path
            d="M 210 404 C 204 366 222 342 236 308 C 240 332 244 340 252 348 C 244 318 258 286 280 262 C 276 292 288 304 294 328 C 298 342 298 360 290 374 C 300 368 306 354 310 338 L 314 404 Z"
            fill={`url(#${t.id('flame')})`}
            stroke={P.cinnabarDark}
            strokeWidth={1.6}
            opacity={0.88}
          />
          <path
            d="M 242 404 C 238 376 250 356 262 336 C 264 354 270 364 276 374 C 280 388 278 398 274 404 Z"
            fill={t.trimLight}
            opacity={0.72}
          />
          <path
            d="M 274 290 C 280 310 292 320 296 340"
            fill="none" stroke={P.goldLight} strokeWidth={2.4} opacity={0.45} strokeLinecap="round"
          />
        </g>
      );
      return (
        <g>
          {flames}
          <g transform="translate(300 0) scale(-1 1)" opacity={0.8}>{flames}</g>
        </g>
      );
    }
    case 'waves': {
      const layerColors = [
        mixLocal(fac.base, fac.glow, 0.3),
        mixLocal(fac.dark, fac.color, 0.55),
        mixLocal(fac.deep, fac.color, 0.35),
        fac.deep,
      ];
      return (
        <g>
          {[0, 1, 2, 3].map((i2) => {
            const y = 262 + i2 * 26;
            const d = `M -20 ${y + 20} C 18 ${y - 10} 54 ${y + 20} 94 ${y + 2} C 130 ${y - 14} 166 ${y + 18} 208 ${y + 2} C 244 ${y - 12} 274 ${y + 16} 320 ${y - 2}`;
            return (
              <g key={i2}>
                <path d={`${d} L 320 406 L -20 406 Z`} fill={layerColors[i2]} opacity={i2 === 0 ? 0.55 : 0.8} />
                <path d={d} fill="none" stroke={i2 % 2 === 0 ? t.trimLight : fac.light} strokeWidth={i2 % 2 === 0 ? 2.4 : 1.6} opacity={0.42} />
              </g>
            );
          })}
          <path d="M 12 300 C 6 284 20 270 36 272 C 28 280 28 292 36 300 C 26 304 16 304 12 300 Z" fill={fac.light} opacity={0.32} />
          <path d="M 284 278 C 278 262 292 248 306 252 C 298 260 298 272 304 280 C 296 284 288 284 284 278 Z" fill={fac.light} opacity={0.3} />
        </g>
      );
    }
    case 'clouds':
      return (
        <g>
          <g fill="none" stroke={fac.light} strokeWidth={5} strokeLinecap="round" opacity={0.28}>
            <path d="M 6 86 C 10 60 34 52 46 62 C 52 42 80 42 84 62 C 98 54 114 64 112 80" />
            <path d="M 30 84 C 30 70 46 66 52 76" />
            <path d="M 294 66 C 288 44 266 40 256 54 C 248 34 222 36 218 56 C 204 48 190 58 192 74" />
            <path d="M 270 64 C 270 52 256 48 250 58" />
          </g>
          <path d="M 20 108 C 24 96 40 96 44 104 C 52 96 66 100 64 112 L 16 114 Z" fill={fac.light} opacity={0.14} />
          <path d="M 238 108 C 242 94 258 92 264 102 C 272 92 288 98 286 112 L 232 114 Z" fill={fac.light} opacity={0.12} />
          <g fill="none" stroke={t.trimLight} strokeWidth={1.4} opacity={0.35}>
            <path d="M 18 124 C 40 118 62 122 80 128" />
            <path d="M 222 128 C 244 122 264 124 284 130" />
          </g>
        </g>
      );
    case 'banners': {
      const Banner = ({ flip, top }: { flip?: boolean; top: number }) => (
        <g transform={flip ? 'translate(300 0) scale(-1 1)' : undefined}>
          <line x1={252} y1={top + 6} x2={252} y2={404} stroke="#3a2119" strokeWidth={6} strokeLinecap="round" />
          <line x1={252} y1={top + 6} x2={252} y2={404} stroke={t.trim} strokeWidth={1.6} opacity={0.5} />
          <path d={`M 252 ${top + 10} L 299 ${top + 22} L 288 ${top + 56} L 299 ${top + 94} L 252 ${top + 84} Z`} fill={fac.color} stroke={t.trimLight} strokeWidth={2.4} strokeLinejoin="round" />
          <path d={`M 252 ${top + 10} L 252 ${top + 84} L 262 ${top + 82} L 262 ${top + 12} Z`} fill={t.trim} opacity={0.55} />
          <circle cx={276} cy={top + 52} r={11} fill="none" stroke={t.trimLight} strokeWidth={2.2} opacity={0.8} />
          <path d={`M 270 ${top + 52} L 282 ${top + 52} M 276 ${top + 45} L 276 ${top + 59}`} stroke={t.trimLight} strokeWidth={2} opacity={0.7} />
          <path d={`M 252 ${top + 8} L 244 ${top - 10} L 252 ${top - 4} L 260 ${top - 10} Z`} fill={t.trim} stroke={P.ink} strokeWidth={1.5} />
        </g>
      );
      return (
        <g>
          <Banner top={94} />
          <Banner flip top={118} />
        </g>
      );
    }
    case 'wind':
      return (
        <g fill="none" stroke={fac.light} strokeLinecap="round">
          <path d="M -10 238 C 44 216 86 248 134 230 C 170 216 196 228 216 242" strokeWidth={4} opacity={0.25} />
          <path d="M 288 208 C 242 192 212 212 178 200" strokeWidth={3} opacity={0.22} />
          <path d="M -10 294 C 40 278 70 298 112 286" strokeWidth={2.4} opacity={0.18} />
          <path d="M 302 316 C 260 300 234 314 206 306" strokeWidth={2.4} opacity={0.18} />
          {[
            [64, 196, 2.6], [232, 174, 2.2], [92, 342, 2], [28, 164, 1.8], [268, 330, 2.4], [206, 136, 1.6],
          ].map(([cx, cy, r]) => (
            <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} fill={t.trimLight} stroke="none" opacity={0.4} />
          ))}
        </g>
      );
    case 'bamboo':
      return (
        <g>
          <BambooStalk x={22} lean={0.5} t={t} opacity={0.5} />
          <BambooStalk x={42} lean={0.2} t={t} opacity={0.62} />
          <BambooStalk x={280} lean={-0.3} t={t} opacity={0.45} />
          <g fill={mixLocal('#3f6a52', fac.light, 0.25)} opacity={0.62}>
            <path d="M 46 106 C 64 88 88 82 104 86 C 88 98 68 108 46 106 Z" />
            <path d="M 42 142 C 24 126 8 122 -6 126 C 8 138 26 146 42 142 Z" />
            <path d="M 46 182 C 68 166 90 164 108 170 C 88 180 68 186 46 182 Z" />
            <path d="M 42 236 C 22 222 4 222 -10 230 C 8 238 26 242 42 236 Z" />
            <path d="M 270 132 C 288 118 304 116 316 122 C 302 130 286 136 270 132 Z" />
            <path d="M 264 214 C 246 204 232 206 220 214 C 236 218 252 220 264 214 Z" />
          </g>
          <g fill="none" stroke={t.trimLight} strokeWidth={1.2} opacity={0.25}>
            <path d="M 48 104 C 64 96 82 90 98 88" />
            <path d="M 48 180 C 66 172 84 168 100 170" />
          </g>
        </g>
      );
    case 'feather':
      return (
        <g>
          <path
            d="M 118 356 C 58 304 26 222 18 112 C 52 160 86 212 110 264 C 124 300 130 330 118 356 Z"
            fill={mixLocal(t.accent, P.cinnabar, 0.28)}
            opacity={0.6}
            stroke={t.trimLight}
            strokeWidth={2}
          />
          <path
            d="M 182 356 C 242 304 274 222 282 112 C 248 160 214 212 190 264 C 176 300 170 330 182 356 Z"
            fill={mixLocal(t.accent, P.cinnabar, 0.28)}
            opacity={0.6}
            stroke={t.trimLight}
            strokeWidth={2}
          />
          <path
            d="M 128 376 C 82 330 56 266 48 184 C 74 226 100 268 120 318 Z"
            fill={t.accent}
            opacity={0.42}
            stroke={t.trimLight}
            strokeWidth={1.6}
          />
          <path
            d="M 172 376 C 218 330 244 266 252 184 C 226 226 200 268 180 318 Z"
            fill={t.accent}
            opacity={0.42}
            stroke={t.trimLight}
            strokeWidth={1.6}
          />
          <g fill="none" stroke={t.trimLight} strokeWidth={2} opacity={0.55} strokeLinecap="round">
            <path d="M 116 340 C 82 286 56 224 40 154" />
            <path d="M 184 340 C 218 286 244 224 260 154" />
            <path d="M 38 168 L 20 160 M 42 190 L 22 184 M 50 214 L 30 210 M 62 240 L 44 238 M 78 270 L 62 268 M 96 300 L 82 300" />
            <path d="M 262 168 L 280 160 M 258 190 L 278 184 M 250 214 L 270 210 M 238 240 L 256 238 M 222 270 L 238 268 M 204 300 L 218 300" />
          </g>
        </g>
      );
    case 'smoke':
      return (
        <g fill="none" strokeLinecap="round">
          <path
            d="M 34 404 C 10 344 66 318 46 264 C 30 222 70 196 62 150 C 58 128 74 112 92 104"
            stroke={fac.light} strokeWidth={22} opacity={0.12}
          />
          <path
            d="M 34 404 C 10 344 66 318 46 264 C 30 222 70 196 62 150 C 58 128 74 112 92 104"
            stroke={t.trimLight} strokeWidth={2} opacity={0.28}
          />
          <path
            d="M 272 404 C 296 350 246 322 264 272 C 280 232 244 206 250 162 C 254 140 240 126 224 118"
            stroke={fac.light} strokeWidth={18} opacity={0.1}
          />
          <path
            d="M 272 404 C 296 350 246 322 264 272 C 280 232 244 206 250 162 C 254 140 240 126 224 118"
            stroke={t.trimLight} strokeWidth={1.8} opacity={0.24}
          />
          <path d="M 48 250 C 70 236 100 244 114 260" stroke={t.trimLight} strokeWidth={1.4} opacity={0.22} />
          <circle cx={96} cy={146} r={3} fill={t.trimLight} opacity={0.45} />
          <circle cx={220} cy={166} r={2.4} fill={t.trimLight} opacity={0.4} />
        </g>
      );
    case 'talisman':
      return (
        <g>
          <circle cx={150} cy={186} r={124} fill="none" stroke={t.trimLight} strokeWidth={1.6} opacity={0.3} strokeDasharray="2 8" />
          <circle cx={150} cy={186} r={112} fill="none" stroke={t.trimLight} strokeWidth={2.4} opacity={0.4} strokeDasharray="14 10" />
          <circle cx={150} cy={186} r={96} fill="none" stroke={P.cinnabarLight} strokeWidth={1} opacity={0.22} />
          <TalismanPaper x={42} y={122} rot={-16} t={t} />
          <TalismanPaper x={262} y={144} rot={14} t={t} scale={0.92} />
          <TalismanPaper x={30} y={232} rot={10} t={t} scale={0.82} />
          {[[76, 70, 2.4], [232, 84, 2], [258, 224, 2.2], [58, 306, 1.8]].map(([cx, cy, r]) => (
            <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} fill={P.goldLight} opacity={0.55} />
          ))}
        </g>
      );
    case 'wall': {
      const wallFill = mixLocal(fac.deep, fac.base, 0.62);
      const towerFill = mixLocal(fac.mid, fac.light, 0.18);
      return (
        <g>
          {/* 城墙主体与垛口 */}
          <path
            d="M 0 404 L 0 272 L 16 272 L 16 258 L 36 258 L 36 272 L 56 272 L 56 258 L 76 258 L 76 272 L 100 272 L 100 404 Z"
            fill={wallFill} stroke={t.trim} strokeWidth={1.6} strokeOpacity={0.4}
          />
          <g transform="translate(300 0) scale(-1 1)">
            <path
              d="M 0 404 L 0 272 L 16 272 L 16 258 L 36 258 L 36 272 L 56 272 L 56 258 L 76 258 L 76 272 L 100 272 L 100 404 Z"
              fill={wallFill} stroke={t.trim} strokeWidth={1.6} strokeOpacity={0.4}
            />
          </g>
          <g fill="none" stroke={P.ink} strokeWidth={1.6} opacity={0.45}>
            <path d="M 0 304 L 96 304 M 0 336 L 96 336 M 0 368 L 96 368 M 204 304 L 300 304 M 204 336 L 300 336 M 204 368 L 300 368" />
            <path d="M 22 272 L 22 304 M 48 272 L 48 304 M 72 272 L 72 304 M 16 304 L 16 336 M 42 304 L 42 336 M 66 304 L 66 336 M 230 272 L 230 304 M 252 272 L 252 304 M 280 272 L 280 304 M 240 304 L 240 336 M 262 304 L 262 336 M 286 304 L 286 336" />
          </g>
          {/* 左侧城楼 */}
          <g>
            <rect x={18} y={196} width={44} height={86} fill={towerFill} stroke={t.trim} strokeWidth={1.8} strokeOpacity={0.5} />
            <path d="M 8 200 L 40 172 L 72 200 Z" fill={mixLocal(fac.base, fac.light, 0.22)} stroke={t.trim} strokeWidth={2} strokeOpacity={0.6} />
            <path d="M 18 184 L 40 162 L 62 184 Z" fill={mixLocal(fac.base, fac.light, 0.34)} stroke={t.trim} strokeWidth={1.8} strokeOpacity={0.55} />
            <rect x={32} y={222} width={14} height={26} rx={7} fill={P.ink} opacity={0.7} />
            <line x1={40} y1={162} x2={40} y2={140} stroke={t.trim} strokeWidth={2.4} />
            <path d="M 40 142 L 62 148 L 40 158 Z" fill={P.cinnabar} opacity={0.9} />
          </g>
          {/* 右侧城楼 */}
          <g transform="translate(300 0) scale(-1 1)">
            <rect x={18} y={196} width={44} height={86} fill={towerFill} stroke={t.trim} strokeWidth={1.8} strokeOpacity={0.5} />
            <path d="M 8 200 L 40 172 L 72 200 Z" fill={mixLocal(fac.base, fac.light, 0.22)} stroke={t.trim} strokeWidth={2} strokeOpacity={0.6} />
            <path d="M 18 184 L 40 162 L 62 184 Z" fill={mixLocal(fac.base, fac.light, 0.34)} stroke={t.trim} strokeWidth={1.8} strokeOpacity={0.55} />
            <rect x={32} y={222} width={14} height={26} rx={7} fill={P.ink} opacity={0.7} />
            <line x1={40} y1={162} x2={40} y2={140} stroke={t.trim} strokeWidth={2.4} />
            <path d="M 40 142 L 62 148 L 40 158 Z" fill={P.cinnabar} opacity={0.9} />
          </g>
        </g>
      );
    }
    case 'horse':
      return (
        <g>
          {/* 白马头颈（面向左） */}
          <path
            d="M 118 404 C 114 356 104 306 92 270 C 86 250 82 224 82 204 C 76 196 72 184 72 170 C 66 180 60 188 54 194 C 52 186 50 176 46 168 C 42 186 38 202 32 216 C 26 230 20 248 10 264 C 2 276 2 290 12 298 C 24 306 40 300 52 298 C 54 318 46 340 36 360 C 28 376 26 390 28 404 Z"
            fill={`url(#${t.id('horse')})`}
            stroke="#2c1c18"
            strokeWidth={2.8}
            strokeLinejoin="round"
          />
          {/* 额面高光 */}
          <path d="M 60 204 C 52 226 42 246 32 264 C 44 254 58 234 68 214 Z" fill="#fffaf0" opacity={0.55} />
          {/* 鬃毛 */}
          <path
            d="M 80 200 C 96 208 108 230 104 252 C 116 260 118 278 112 294 C 124 308 126 332 120 352 C 132 364 134 386 128 404 L 102 404 C 108 378 100 354 104 336 C 92 324 94 304 96 292 C 86 282 88 264 92 252 C 78 240 80 218 80 200 Z"
            fill="#e9e2d3"
            stroke="#2c1c18"
            strokeWidth={2.2}
            strokeLinejoin="round"
          />
          <path d="M 92 214 C 102 234 98 256 106 278 M 104 304 C 112 324 110 348 116 370 M 86 200 C 84 220 88 238 98 250" fill="none" stroke="#b5ab96" strokeWidth={2.2} strokeLinecap="round" />
          {/* 额发 */}
          <path d="M 58 196 C 64 184 76 186 82 198 C 74 198 66 200 58 204 Z" fill="#e9e2d3" stroke="#2c1c18" strokeWidth={1.8} strokeLinejoin="round" />
          {/* 眼 */}
          <path d="M 48 236 C 53 228 63 228 68 235 C 61 240 53 240 48 236 Z" fill={P.ink} />
          <circle cx={56} cy={233.4} r={1.8} fill={P.ivory} />
          <path d="M 46 228 C 54 224 64 225 71 231" fill="none" stroke="#2c1c18" strokeWidth={2.2} strokeLinecap="round" />
          {/* 鼻息与口 */}
          <ellipse cx={18} cy={282} rx={3.6} ry={4.4} fill="#3a2520" transform="rotate(-28 18 282)" />
          <path d="M 12 294 C 20 298 30 299 40 296" fill="none" stroke="#2c1c18" strokeWidth={2.4} strokeLinecap="round" />
          {/* 辔头与缰绳 */}
          <g fill="none" strokeLinecap="round">
            <path d="M 12 266 C 28 268 44 274 56 286" stroke={INK} strokeWidth={8} />
            <path d="M 12 266 C 28 268 44 274 56 286" stroke={t.plume} strokeWidth={5} />
            <path d="M 46 234 C 52 252 58 272 62 296" stroke={INK} strokeWidth={8} />
            <path d="M 46 234 C 52 252 58 272 62 296" stroke={t.plume} strokeWidth={5} />
            <path d="M 30 290 C 24 322 36 352 58 374" stroke={t.trim} strokeWidth={3.2} opacity={0.85} />
            <circle cx={34} cy={272} r={5} fill={t.trim} stroke="#2c1c18" strokeWidth={1.5} />
            <circle cx={52} cy={246} r={4.4} fill={t.trim} stroke="#2c1c18" strokeWidth={1.5} />
          </g>
        </g>
      );
    default:
      return null;
  }
}

function mixLocal(a: string, b: string, t: number): string {
  // 局部引入避免与 theme.mix 循环依赖（实际直接调用 theme.mix 亦可）
  const pa = parse(a);
  const pb = parse(b);
  const c = (x: number, y: number) => Math.round(x + (y - x) * t).toString(16).padStart(2, '0');
  return `#${c(pa[0], pb[0])}${c(pa[1], pb[1])}${c(pa[2], pb[2])}`;
}

function parse(hex: string): [number, number, number] {
  const h = hex.replace('#', '');
  const f = h.length === 3 ? h.split('').map((ch) => ch + ch).join('') : h;
  return [parseInt(f.slice(0, 2), 16), parseInt(f.slice(2, 4), 16), parseInt(f.slice(4, 6), 16)];
}

export function Backdrop({ t }: { t: CardTheme }) {
  const { uid, spec, fac } = t;
  return (
    <g>
      <rect width={300} height={400} fill={`url(#${uid}-bg)`} />
      <rect width={300} height={400} fill={`url(#${uid}-glow)`} />
      {spec.motif.map((m, i) => (
        <Motif key={`${m}-${i}`} kind={m} t={t} i={i} />
      ))}
      {/* 巨幅水印字 */}
      <text
        x={150}
        y={298}
        textAnchor="middle"
        fontFamily={CJK_KAI}
        fontWeight={700}
        fontSize={228}
        letterSpacing={-6}
        fill={`url(#${uid}-gold)`}
        opacity={0.16}
      >
        {spec.glyph}
      </text>
      {/* 底部墨色压场 */}
      <path d="M 0 330 C 40 318 84 324 126 320 C 170 314 212 324 260 318 C 278 316 290 320 300 316 L 300 400 L 0 400 Z" fill={fac.deep} opacity={0.72} />
      <path d="M 0 356 C 50 344 108 354 160 348 C 210 342 250 352 300 344 L 300 400 L 0 400 Z" fill={P.ink} opacity={0.5} />
    </g>
  );
}
