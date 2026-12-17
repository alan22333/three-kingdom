import type { ReactElement } from 'react';
import { P } from './theme';
import type { CardTheme } from './cardTheme';

const INK = '#140f0d';

function mirrorWrap(side: 'l' | 'r', node: ReactElement): ReactElement {
  if (side === 'l') return <g transform="translate(300 0) scale(-1 1)">{node}</g>;
  return node;
}

function sideOf(t: CardTheme, fallback: 'r' | 'l' = 'r'): 'l' | 'r' {
  return t.spec.weaponSide ?? fallback;
}

/** 通用长杆：默认从 (238,404) 斜向 (258,118) */
function Shaft({
  t, x1 = 238, y1 = 404, x2 = 258, y2 = 118, w = 7, bands = [0.24, 0.47, 0.72],
}: { t: CardTheme; x1?: number; y1?: number; x2?: number; y2?: number; w?: number; bands?: number[] }) {
  return (
    <g>
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={INK} strokeWidth={w + 2.4} strokeLinecap="round" />
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={t.shaft} strokeWidth={w} strokeLinecap="round" />
      <line x1={x1 - 1.6} y1={y1} x2={x2 - 1.6} y2={y2} stroke="#7a4930" strokeWidth={Math.max(1.4, w * 0.24)} strokeLinecap="round" opacity={0.75} />
      {bands.map((b) => {
        const x = x1 + (x2 - x1) * (1 - b);
        const y = y1 + (y2 - y1) * (1 - b);
        return (
          <g key={b}>
            <line x1={x - w * 0.7} y1={y} x2={x + w * 0.7} y2={y} stroke={INK} strokeWidth={w * 0.62} strokeLinecap="round" />
            <line x1={x - w * 0.62} y1={y - 1.2} x2={x + w * 0.62} y2={y - 1.2} stroke={t.trim} strokeWidth={w * 0.34} strokeLinecap="round" />
          </g>
        );
      })}
    </g>
  );
}

function Tassel({ t, x, y, mirror = false, scale = 1 }: { t: CardTheme; x: number; y: number; mirror?: boolean; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${mirror ? -scale : scale} ${scale})`}>
      <path d="M 2 0 C -14 10 -22 32 -16 54 C -8 36 0 20 10 4 Z" fill={t.plume} stroke={INK} strokeWidth={2} strokeLinejoin="round" />
      <path d="M 2 2 C -6 14 -12 28 -12 42 M 5 4 C -2 16 -6 28 -8 36" fill="none" stroke={P.goldLight} strokeWidth={1.4} opacity={0.55} strokeLinecap="round" />
      <circle cx={2} cy={1} r={5} fill={t.trim} stroke={INK} strokeWidth={1.6} />
    </g>
  );
}

/* ───────────────────────────── 长兵器（背层） ───────────────────────────── */

function Spear({ t }: { t: CardTheme }): ReactElement {
  return (
    <g>
      <Shaft t={t} />
      <path d="M 259 124 C 243 106 244 82 256 58 C 258 50 260 38 262 22 C 266 38 270 50 274 58 C 288 82 290 106 273 124 Z" fill={`url(#${t.id('blade')})`} stroke={INK} strokeWidth={2.4} strokeLinejoin="round" />
      <path d="M 262 26 C 266 40 270 52 274 60 C 288 82 289 104 275 120" fill="none" stroke={t.trimLight} strokeWidth={1.8} opacity={0.85} strokeLinecap="round" />
      <path d="M 262 34 L 265 118" fill="none" stroke={INK} strokeWidth={1.5} opacity={0.45} />
      <path d="M 249 124 L 272 121 L 274 136 L 251 139 Z" fill={`url(#${t.id('trim')})`} stroke={INK} strokeWidth={2} />
      <circle cx={261} cy={130} r={3.2} fill={t.plume} stroke={INK} strokeWidth={1.2} />
      <Tassel t={t} x={252} y={138} />
    </g>
  );
}

function SerpentSpear({ t }: { t: CardTheme }): ReactElement {
  return (
    <g>
      <Shaft t={t} />
      <path d="M 250 122 C 240 108 246 94 260 86 C 274 78 278 64 266 56 C 254 48 254 36 272 18 C 276 34 290 46 290 62 C 290 78 276 88 268 98 C 260 108 266 116 274 122 Z" fill={`url(#${t.id('blade')})`} stroke={INK} strokeWidth={2.4} strokeLinejoin="round" />
      <path d="M 272 24 C 262 44 274 56 274 72 C 274 88 258 98 262 116" fill="none" stroke={INK} strokeWidth={1.6} opacity={0.5} />
      <path d="M 273 20 C 278 36 290 48 289 62 C 289 76 278 86 270 96" fill="none" stroke={t.trimLight} strokeWidth={1.8} opacity={0.85} />
      <path d="M 249 122 L 273 120 L 275 136 L 251 139 Z" fill={`url(#${t.id('trim')})`} stroke={INK} strokeWidth={2} />
      <Tassel t={t} x={252} y={138} />
    </g>
  );
}

function Guandao({ t }: { t: CardTheme }): ReactElement {
  return (
    <g>
      <Shaft t={t} x1={236} y1={404} x2={252} y2={150} w={8} />
      <path d="M 236 144 C 248 134 270 128 290 134 L 294 148 C 276 144 258 150 244 162 Z" fill={`url(#${t.id('trim')})`} stroke={INK} strokeWidth={2.2} strokeLinejoin="round" />
      <circle cx={274} cy={140} r={4} fill={t.plume} stroke={INK} strokeWidth={1.3} />
      <path d="M 244 142 C 260 136 280 130 294 118 C 300 102 298 78 282 40 C 278 32 272 24 266 16 C 270 44 266 72 250 96 C 240 112 232 130 236 150 Z" fill={`url(#${t.id('blade')})`} stroke={INK} strokeWidth={2.6} strokeLinejoin="round" />
      <path d="M 268 20 C 276 30 298 78 292 118 C 280 130 262 136 248 141" fill="none" stroke={t.trimLight} strokeWidth={2.2} opacity={0.9} strokeLinecap="round" />
      <path d="M 250 142 C 264 112 280 72 268 30" fill="none" stroke={INK} strokeWidth={1.6} opacity={0.42} />
      <path d="M 244 150 C 252 122 260 104 268 86" fill="none" stroke={P.goldLight} strokeWidth={1.6} opacity={0.55} strokeLinecap="round" />
      <Tassel t={t} x={244} y={152} scale={1.45} />
    </g>
  );
}

function Halberd({ t }: { t: CardTheme }): ReactElement {
  return (
    <g>
      <Shaft t={t} x1={236} y1={404} x2={254} y2={132} w={8} />
      <path d="M 244 132 L 280 128 L 282 146 L 246 148 Z" fill={`url(#${t.id('trim')})`} stroke={INK} strokeWidth={2.2} />
      <path d="M 244 128 C 244 102 250 68 260 6 C 270 68 278 102 280 128 Z" fill={`url(#${t.id('blade')})`} stroke={INK} strokeWidth={2.4} strokeLinejoin="round" />
      <path d="M 260 14 L 262 126" fill="none" stroke={INK} strokeWidth={1.6} opacity={0.45} />
      <path d="M 260 10 C 266 42 274 76 279 124" fill="none" stroke={t.trimLight} strokeWidth={1.8} opacity={0.85} />
      <path d="M 246 92 C 226 92 214 108 214 132 C 222 118 234 110 248 110 Z" fill={`url(#${t.id('blade')})`} stroke={INK} strokeWidth={2.2} strokeLinejoin="round" />
      <path d="M 244 94 C 227 94 217 108 216 128" fill="none" stroke={t.trimLight} strokeWidth={1.6} opacity={0.8} />
      <path d="M 272 92 C 288 92 298 106 298 128 C 292 116 284 110 272 110 Z" fill={`url(#${t.id('blade')})`} stroke={INK} strokeWidth={2.2} strokeLinejoin="round" />
      <path d="M 274 94 C 288 94 297 106 297 124" fill="none" stroke={t.trimLight} strokeWidth={1.6} opacity={0.8} />
      <circle cx={228} cy={108} r={4} fill={t.trim} stroke={INK} strokeWidth={1.4} />
      <circle cx={284} cy={108} r={4} fill={t.trim} stroke={INK} strokeWidth={1.4} />
      <Tassel t={t} x={244} y={148} scale={1.35} />
    </g>
  );
}

function Ji({ t }: { t: CardTheme }): ReactElement {
  return (
    <g>
      <Shaft t={t} />
      <path d="M 246 128 L 278 124 L 280 142 L 248 144 Z" fill={`url(#${t.id('trim')})`} stroke={INK} strokeWidth={2.2} />
      <path d="M 248 128 C 248 102 254 72 262 34 C 270 72 276 102 278 128 Z" fill={`url(#${t.id('blade')})`} stroke={INK} strokeWidth={2.4} strokeLinejoin="round" />
      <path d="M 262 40 L 263 124" fill="none" stroke={INK} strokeWidth={1.5} opacity={0.45} />
      <path d="M 262 38 C 268 68 273 96 277 124" fill="none" stroke={t.trimLight} strokeWidth={1.7} opacity={0.85} />
      <path d="M 270 92 C 286 92 297 106 296 128 C 290 116 282 110 270 110 Z" fill={`url(#${t.id('blade')})`} stroke={INK} strokeWidth={2.2} strokeLinejoin="round" />
      <path d="M 273 94 C 287 94 296 106 296 124" fill="none" stroke={t.trimLight} strokeWidth={1.6} opacity={0.8} />
      <circle cx={280} cy={110} r={3.6} fill={t.trim} stroke={INK} strokeWidth={1.3} />
      <Tassel t={t} x={248} y={144} scale={1.2} />
    </g>
  );
}

function TwinHalberds({ t }: { t: CardTheme }): ReactElement {
  const one = (
    <g>
      <Shaft t={t} w={7} />
      <path d="M 246 128 L 276 124 L 278 140 L 248 142 Z" fill={`url(#${t.id('trim')})`} stroke={INK} strokeWidth={2} />
      <path d="M 248 128 C 248 100 254 66 262 26 C 270 66 276 100 277 128 Z" fill={`url(#${t.id('blade')})`} stroke={INK} strokeWidth={2.3} strokeLinejoin="round" />
      <path d="M 262 34 L 263 124" fill="none" stroke={INK} strokeWidth={1.5} opacity={0.45} />
      <path d="M 269 88 C 288 88 299 104 298 130 C 292 114 284 108 269 108 Z" fill={`url(#${t.id('blade')})`} stroke={INK} strokeWidth={2.2} strokeLinejoin="round" />
      <path d="M 272 91 C 288 91 297 104 297 124" fill="none" stroke={t.trimLight} strokeWidth={1.7} opacity={0.85} />
      <circle cx={281} cy={109} r={3.8} fill={t.trim} stroke={INK} strokeWidth={1.3} />
      <Tassel t={t} x={246} y={142} scale={1} />
    </g>
  );
  return (
    <g>
      {one}
      <g transform="translate(300 0) scale(-1 1)">{one}</g>
    </g>
  );
}

function Axe({ t }: { t: CardTheme }): ReactElement {
  return (
    <g>
      <Shaft t={t} y2={150} w={8} />
      {/* 阔刃大斧 */}
      <path d="M 248 80 L 266 46 C 284 40 298 56 297 86 C 297 116 284 140 258 154 L 242 154 C 250 130 252 106 248 80 Z" fill={`url(#${t.id('blade')})`} stroke={INK} strokeWidth={2.6} strokeLinejoin="round" />
      <path d="M 270 50 C 288 48 298 64 296 86 C 295 113 283 136 263 150" fill="none" stroke={t.trimLight} strokeWidth={3} opacity={0.9} strokeLinecap="round" />
      <path d="M 268 64 C 283 72 286 104 270 132" fill="none" stroke={INK} strokeWidth={1.6} opacity={0.38} />
      <path d="M 264 60 C 280 74 282 104 266 132" fill="none" stroke={t.trim} strokeWidth={1.4} opacity={0.5} strokeDasharray="3 5" />
      <circle cx={278} cy={96} r={6.4} fill={`url(#${t.id('trim')})`} stroke={INK} strokeWidth={1.6} />
      <circle cx={278} cy={96} r={2.4} fill={t.plume} stroke={INK} strokeWidth={1} />
      {/* 斧背尖刺 */}
      <path d="M 252 96 L 224 80 L 246 112 Z" fill={`url(#${t.id('blade')})`} stroke={INK} strokeWidth={2.2} strokeLinejoin="round" />
      <path d="M 244 80 L 272 76 L 274 92 L 246 96 Z" fill={`url(#${t.id('trim')})`} stroke={INK} strokeWidth={2.1} />
      <path d="M 242 146 L 270 142 L 272 158 L 244 162 Z" fill={`url(#${t.id('trim')})`} stroke={INK} strokeWidth={2.1} />
      <Tassel t={t} x={246} y={160} scale={1.35} />
    </g>
  );
}

function Saber({ t }: { t: CardTheme }): ReactElement {
  return (
    <g>
      <Shaft t={t} y2={140} w={7} />
      <path d="M 250 146 C 274 142 290 122 295 92 C 297 74 292 58 280 42 C 282 66 276 86 262 102 C 250 114 240 124 238 138 Z" fill={`url(#${t.id('blade')})`} stroke={INK} strokeWidth={2.6} strokeLinejoin="round" />
      <path d="M 282 46 C 294 60 297 76 293 94 C 287 121 272 139 250 145" fill="none" stroke={t.trimLight} strokeWidth={2.3} opacity={0.88} strokeLinecap="round" />
      <path d="M 276 60 C 280 78 272 98 256 114" fill="none" stroke={INK} strokeWidth={1.5} opacity={0.4} />
      <path d="M 244 144 L 268 138 L 272 152 L 248 158 Z" fill={`url(#${t.id('trim')})`} stroke={INK} strokeWidth={2} />
      <circle cx={258} cy={148} r={3.2} fill={t.plume} stroke={INK} strokeWidth={1.2} />
      <Tassel t={t} x={250} y={158} />
    </g>
  );
}

function Sanjian({ t }: { t: CardTheme }): ReactElement {
  return (
    <g>
      <Shaft t={t} y2={128} w={7} />
      <path d="M 246 128 L 272 125 L 274 141 L 248 144 Z" fill={`url(#${t.id('trim')})`} stroke={INK} strokeWidth={2.1} />
      <path d="M 250 126 C 236 118 228 92 232 44 C 240 76 248 94 260 106 Z" fill={`url(#${t.id('blade')})`} stroke={INK} strokeWidth={2.2} strokeLinejoin="round" />
      <path d="M 268 126 C 282 118 290 92 286 44 C 278 76 271 94 260 106 Z" fill={`url(#${t.id('blade')})`} stroke={INK} strokeWidth={2.2} strokeLinejoin="round" />
      <path d="M 251 126 C 251 102 257 68 260 18 C 264 68 272 102 275 126 Z" fill={`url(#${t.id('blade')})`} stroke={INK} strokeWidth={2.3} strokeLinejoin="round" />
      <path d="M 260 24 L 261 122" fill="none" stroke={INK} strokeWidth={1.4} opacity={0.45} />
      <path d="M 234 52 C 232 80 240 100 252 114 M 286 52 C 288 80 280 100 268 114" fill="none" stroke={t.trimLight} strokeWidth={1.5} opacity={0.75} />
      <path d="M 261 24 C 265 54 270 86 274 120" fill="none" stroke={t.trimLight} strokeWidth={1.6} opacity={0.85} />
      <Tassel t={t} x={250} y={142} scale={1.15} />
    </g>
  );
}

function Sword({ t, x = 244 }: { t: CardTheme; x?: number }): ReactElement {
  const dx = x - 244;
  return (
    <g transform={`rotate(-3 ${x} 190) translate(${dx} 0)`}>
      <path d="M 230 258 L 232 106 L 244 36 L 256 106 L 258 258 Z" fill={`url(#${t.id('blade')})`} stroke={INK} strokeWidth={2.6} strokeLinejoin="round" />
      <path d="M 244 44 L 244 256" fill="none" stroke={INK} strokeWidth={1.7} opacity={0.48} />
      <path d="M 251 64 L 254 250" fill="none" stroke={t.trimLight} strokeWidth={1.8} opacity={0.8} />
      <path d="M 237 110 L 235 248" fill="none" stroke={t.trimLight} strokeWidth={1.4} opacity={0.45} />
      <path d="M 214 256 C 222 248 236 251 244 258 C 252 251 266 248 274 256 L 270 274 L 218 274 Z" fill={`url(#${t.id('trim')})`} stroke={INK} strokeWidth={2.4} strokeLinejoin="round" />
      <path d="M 216 258 C 224 252 236 254 244 260 C 252 254 264 252 272 258" fill="none" stroke={t.trimLight} strokeWidth={1.6} opacity={0.75} strokeLinecap="round" />
      <circle cx={244} cy={264} r={5} fill={t.plume} stroke={INK} strokeWidth={1.5} />
      <circle cx={243} cy={262.6} r={1.6} fill={P.ivory} opacity={0.6} />
      <rect x={235} y={274} width={18} height={46} rx={4} fill={t.shaft} stroke={INK} strokeWidth={2.3} />
      <path d="M 235 284 L 253 294 M 235 296 L 253 306 M 235 308 L 253 318" stroke={t.trim} strokeWidth={2.2} opacity={0.9} />
      <circle cx={244} cy={326} r={9} fill={`url(#${t.id('trim')})`} stroke={INK} strokeWidth={2.3} />
      <circle cx={244} cy={326} r={3.2} fill={t.plume} stroke={INK} strokeWidth={1.2} />
      <path d="M 244 334 C 231 352 231 374 244 394 C 255 374 255 352 248 336 Z" fill={t.plume} stroke={INK} strokeWidth={1.9} strokeLinejoin="round" />
      <path d="M 245 340 C 238 354 238 372 244 384" fill="none" stroke={P.goldLight} strokeWidth={1.4} opacity={0.55} />
    </g>
  );
}

function TwinSwords({ t }: { t: CardTheme }): ReactElement {
  return (
    <g>
      {<Sword t={t} />}
      <g transform="translate(300 0) scale(-1 1)">{<Sword t={t} />}</g>
    </g>
  );
}

function Staff({ t, gourd = false }: { t: CardTheme; gourd?: boolean }): ReactElement {
  if (gourd) {
    return (
      <g>
        <Shaft t={t} x1={236} y1={404} x2={254} y2={116} w={7} />
        <path d="M 254 120 C 252 96 272 84 282 100 C 286 108 282 118 272 120" fill="none" stroke={INK} strokeWidth={8} strokeLinecap="round" />
        <path d="M 254 120 C 252 96 272 84 282 100 C 286 108 282 118 272 120" fill="none" stroke={t.trim} strokeWidth={5} strokeLinecap="round" />
        <g transform="translate(276 124)">
          <path d="M 0 -18 C 10 -18 14 -10 12 -2 C 22 4 24 20 16 30 C 8 38 -8 38 -16 30 C -24 20 -22 4 -12 -2 C -14 -10 -10 -18 0 -18 Z" fill={`url(#${t.id('paper')})`} stroke={INK} strokeWidth={2.2} />
          <path d="M -6 -8 C -2 -12 2 -12 6 -8" fill="none" stroke={P.ivory} strokeWidth={2} opacity={0.6} strokeLinecap="round" />
          <path d="M -11 -1 C -3 -4 3 -4 11 -1" fill="none" stroke={t.plume} strokeWidth={4} strokeLinecap="round" />
          <path d="M 10 -2 C 22 2 24 16 16 22 M 10 -2 C 4 6 2 10 0 18" fill="none" stroke={t.plume} strokeWidth={2.4} strokeLinecap="round" />
          <circle cx={0} cy={34} r={4} fill={t.trim} stroke={INK} strokeWidth={1.4} />
        </g>
        <Tassel t={t} x={256} y={128} scale={0.8} />
      </g>
    );
  }
  return (
    <g>
      <Shaft t={t} x1={236} y1={404} x2={254} y2={104} w={7} bands={[0.2, 0.4, 0.62, 0.88]} />
      <circle cx={260} cy={84} r={13} fill="none" stroke={INK} strokeWidth={8} />
      <circle cx={260} cy={84} r={13} fill="none" stroke={t.trim} strokeWidth={4.6} />
      <circle cx={260} cy={84} r={5} fill={t.plume} stroke={INK} strokeWidth={1.6} />
      <path d="M 252 70 C 256 52 272 46 284 54 C 272 56 264 64 262 76 Z" fill={`url(#${t.id('trim')})`} stroke={INK} strokeWidth={2} strokeLinejoin="round" />
      {[
        { x: 238, y: 104, rot: -12 },
        { x: 282, y: 112, rot: 12 },
        { x: 262, y: 124, rot: 2, s: 0.86 },
      ].map((p, idx) => (
        <g key={idx} transform={`translate(${p.x} ${p.y}) rotate(${p.rot}) scale(${p.s ?? 1})`}>
          <rect x={-11} y={-4} width={22} height={52} rx={2} fill={`url(#${t.id('paper')})`} stroke={P.cinnabarDark} strokeWidth={2} />
          <path d="M -5 8 C 3 4 -3 14 5 18 M 0 4 L 0 36" fill="none" stroke={P.cinnabarDark} strokeWidth={2} strokeLinecap="round" />
          <text x={0} y={30} textAnchor="middle" fontFamily="'Kaiti SC','STKaiti',serif" fontWeight={700} fontSize={15} fill={P.cinnabarDark}>黄</text>
        </g>
      ))}
      <path d="M 262 98 C 258 110 252 120 244 126" fill="none" stroke={P.cinnabar} strokeWidth={2} />
      <Tassel t={t} x={244} y={98} scale={0.9} />
    </g>
  );
}

function Whip({ t }: { t: CardTheme }): ReactElement {
  return (
    <g>
      <Shaft t={t} y2={114} w={6.5} bands={[]} />
      {[0.16, 0.32, 0.48, 0.64, 0.8].map((b) => {
        const y = 404 + (114 - 404) * b;
        const x = 238 + 20 * b;
        return (
          <g key={b}>
            <line x1={x - 5} y1={y} x2={x + 5} y2={y} stroke={INK} strokeWidth={7} strokeLinecap="round" />
            <line x1={x - 4} y1={y} x2={x + 4} y2={y} stroke={t.trim} strokeWidth={4} strokeLinecap="round" />
          </g>
        );
      })}
      <path d="M 254 114 C 250 94 258 74 266 50 C 268 72 278 84 274 100 C 272 108 268 112 266 116 Z" fill={`url(#${t.id('blade')})`} stroke={INK} strokeWidth={2.3} strokeLinejoin="round" />
      <path d="M 248 112 L 270 108 L 272 122 L 251 126 Z" fill={`url(#${t.id('trim')})`} stroke={INK} strokeWidth={2} />
      <Tassel t={t} x={252} y={124} scale={1.05} />
    </g>
  );
}

function Mace({ t }: { t: CardTheme }): ReactElement {
  return (
    <g>
      <Shaft t={t} x1={234} y1={404} x2={250} y2={128} w={10} bands={[0.2, 0.36, 0.86]} />
      <path d="M 240 132 L 264 126 L 268 144 L 244 150 Z" fill={`url(#${t.id('trim')})`} stroke={INK} strokeWidth={2.2} />
      {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
        <g key={deg} transform={`rotate(${deg} 252 98)`}>
          <path d="M 244 72 L 260 72 L 252 48 Z" fill={`url(#${t.id('blade')})`} stroke={INK} strokeWidth={2.2} strokeLinejoin="round" />
        </g>
      ))}
      <circle cx={252} cy={98} r={28} fill={`url(#${t.id('blade')})`} stroke={INK} strokeWidth={2.8} />
      <path d="M 230 84 C 238 72 260 68 274 78" fill="none" stroke={t.trimLight} strokeWidth={2.2} opacity={0.7} strokeLinecap="round" />
      <circle cx={252} cy={98} r={10} fill={t.trim} stroke={INK} strokeWidth={2.2} />
      <circle cx={252} cy={98} r={4} fill={INK} />
      <Tassel t={t} x={244} y={148} scale={1.1} />
    </g>
  );
}

function Woodbird({ t }: { t: CardTheme }): ReactElement {
  const wood = t.blade;
  return (
    <g transform="translate(58 226) rotate(-6)">
      {/* 双翼：木片与金铰 */}
      <path d="M 0 0 L -52 -38 L -44 -14 L -12 6 Z" fill={lightenLocal(wood, 0.2)} stroke={INK} strokeWidth={2.2} strokeLinejoin="round" />
      <path d="M 0 0 L 40 -46 L 40 -22 L 12 4 Z" fill={lightenLocal(wood, 0.2)} stroke={INK} strokeWidth={2.2} strokeLinejoin="round" />
      <path d="M -8 2 L -44 -20 M -4 2 L -32 -30 M 8 2 L 32 -30 M 8 2 L 36 -18" fill="none" stroke={INK} strokeWidth={1.4} opacity={0.5} />
      <path d="M -12 -8 L -36 -26 M 14 -6 L 32 -32" fill="none" stroke={t.trim} strokeWidth={2} opacity={0.8} />
      {/* 尾羽 */}
      <path d="M -12 4 L -42 24 L -28 2 L -44 -8 L -14 -2 Z" fill={t.accent} stroke={INK} strokeWidth={2} strokeLinejoin="round" />
      <path d="M -20 2 L -36 12" stroke={t.trim} strokeWidth={1.4} opacity={0.7} />
      {/* 机身 */}
      <path d="M -16 2 C -16 -12 6 -18 20 -8 C 26 -2 24 12 10 14 C -2 16 -14 12 -16 2 Z" fill={darkenLocal(wood, 0.18)} stroke={INK} strokeWidth={2.4} />
      <path d="M -8 -6 C 0 -12 12 -10 18 -4" fill="none" stroke={t.trimLight} strokeWidth={2} opacity={0.7} strokeLinecap="round" />
      {/* 机关齿轮 */}
      <g transform="translate(2 12)">
        <circle r={6.5} fill={t.trim} stroke={INK} strokeWidth={1.8} />
        <circle r={2.4} fill={INK} />
      </g>
      {/* 头与喙 */}
      <circle cx={23} cy={-10} r={9} fill={lightenLocal(wood, 0.12)} stroke={INK} strokeWidth={2.2} />
      <path d="M 29 -13 L 43 -8 L 29 -4 Z" fill={t.trim} stroke={INK} strokeWidth={1.8} strokeLinejoin="round" />
      <circle cx={24} cy={-11} r={3.8} fill={t.trim} stroke={INK} strokeWidth={1.4} />
      <circle cx={24} cy={-11} r={1.4} fill={INK} />
      {/* 羽冠 */}
      <path d="M 20 -19 C 18 -28 24 -34 32 -34 C 28 -28 26 -22 26 -17 Z" fill={P.cinnabar} stroke={INK} strokeWidth={1.6} />
    </g>
  );
}

function lightenLocal(hex: string, t: number): string {
  const h = hex.replace('#', '');
  const f = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  const ch = (i: number) => {
    const v = parseInt(f.slice(i * 2, i * 2 + 2), 16);
    return Math.round(v + (255 - v) * t).toString(16).padStart(2, '0');
  };
  return `#${ch(0)}${ch(1)}${ch(2)}`;
}

function darkenLocal(hex: string, t: number): string {
  const h = hex.replace('#', '');
  const f = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  const ch = (i: number) => {
    const v = parseInt(f.slice(i * 2, i * 2 + 2), 16);
    return Math.round(v * (1 - t)).toString(16).padStart(2, '0');
  };
  return `#${ch(0)}${ch(1)}${ch(2)}`;
}

function BackProp(t: CardTheme): ReactElement | null {
  const w = t.spec.weapon;
  if (w === 'spear') return <Spear t={t} />;
  if (w === 'serpent_spear') return <SerpentSpear t={t} />;
  if (w === 'guandao') return <Guandao t={t} />;
  if (w === 'halberd') return <Halberd t={t} />;
  if (w === 'ji') return <Ji t={t} />;
  if (w === 'twin_halberds') return <TwinHalberds t={t} />;
  if (w === 'axe') return <Axe t={t} />;
  if (w === 'saber') return <Saber t={t} />;
  if (w === 'sanjian') return <Sanjian t={t} />;
  if (w === 'sword') return <Sword t={t} />;
  if (w === 'twin_swords') return <TwinSwords t={t} />;
  if (w === 'staff') return <Staff t={t} />;
  if (w === 'gourd_staff') return <Staff t={t} gourd />;
  if (w === 'whip') return <Whip t={t} />;
  if (w === 'mace') return <Mace t={t} />;
  if (w === 'woodbird') return <Woodbird t={t} />;
  if (w === 'shield_spear') return <Spear t={t} />;
  return null;
}

export function WeaponBack({ t }: { t: CardTheme }): ReactElement | null {
  const w = t.spec.weapon;
  if (w === 'shield' || w === 'fan' || w === 'scroll' || w === 'roundfan' || w === 'goblet' || w === 'talisman' || w === 'bow') {
    return null;
  }
  const node = BackProp(t);
  if (!node) return null;
  const mirrored = ['spear', 'serpent_spear', 'guandao', 'halberd', 'ji', 'axe', 'saber', 'sanjian', 'sword', 'staff', 'gourd_staff', 'whip', 'mace'].includes(w);
  const side = sideOf(t, 'r');
  if (!mirrored) return node;
  return mirrorWrap(side, node);
}

/* ───────────────────────────── 前层道具 / 盾 / 弓 ───────────────────────────── */

function TowerShield({ t }: { t: CardTheme }): ReactElement {
  const node = (
    <g transform="translate(62 328) rotate(2)">
      <path d="M -28 -76 C -12 -88 14 -88 30 -78 L 36 6 C 32 34 18 56 2 72 C -14 58 -28 36 -34 8 Z" fill={`url(#${t.id('blade')})`} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
      <path d="M -20 -66 C -8 -75 12 -75 24 -68 L 29 4 C 25 26 14 44 2 58 C -10 46 -22 28 -26 4 Z" fill="none" stroke={t.trim} strokeWidth={3.6} />
      <path d="M -32 -32 C -10 -26 12 -26 33 -32 M -33 12 C -12 20 14 20 34 12" fill="none" stroke={INK} strokeWidth={2} opacity={0.4} />
      <circle cx={0} cy={-10} r={23} fill={darkenLocal(t.blade, 0.22)} stroke={t.trim} strokeWidth={4.4} />
      <circle cx={0} cy={-10} r={13} fill="none" stroke={t.trimLight} strokeWidth={1.8} opacity={0.7} />
      <path d="M -10 -10 C -6 -20 8 -20 12 -10 C 8 -2 -4 -2 -10 -10 Z" fill={t.trim} />
      <circle cx={0} cy={-10} r={4.4} fill={P.cinnabar} stroke={INK} strokeWidth={1.4} />
      {[[-24, -62], [26, -64], [29, 2], [2, 62], [-27, 2], [0, -78]].map(([cx, cy]) => (
        <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={2.8} fill={t.trim} stroke={INK} strokeWidth={1.2} />
      ))}
      <path d="M -20 34 L -10 46 M 12 30 L 20 42" stroke={P.ivory} strokeWidth={1.4} opacity={0.35} />
    </g>
  );
  return sideOf(t, 'l') === 'r' ? mirrorWrap('r', node) : node;
}

function FeatherFan({ t }: { t: CardTheme }): ReactElement {
  const side = sideOf(t, 'r');
  const angles = [-35, -20, -5, 10, 25, 40, 55];
  const lengths = [76, 90, 100, 106, 100, 90, 76];
  const node = (
    <g>
      {/* 扇柄 */}
      <line x1={228} y1={314} x2={236} y2={404} stroke={INK} strokeWidth={11} strokeLinecap="round" />
      <line x1={228} y1={314} x2={236} y2={404} stroke={t.trim} strokeWidth={7} strokeLinecap="round" />
      <line x1={226} y1={320} x2={234} y2={398} stroke={t.trimLight} strokeWidth={2} opacity={0.7} strokeLinecap="round" />
      {angles.map((deg, idx) => {
        const len = lengths[idx];
        const edge = idx === 0 || idx === angles.length - 1 ? 0.72 : idx === 1 || idx === angles.length - 2 ? 0.84 : 1;
        const fillBase = idx === 3 ? lightenLocal(t.blade, 0.18) : idx % 2 === 0 ? t.blade : lightenLocal(t.blade, 0.1);
        return (
          <g key={deg} transform={`translate(228 312) rotate(${deg})`}>
            <path
              d={`M 0 8 C ${-15 * edge} -30 ${-16 * edge} ${-len * 0.62} 0 ${-len} C ${16 * edge} ${-len * 0.62} ${15 * edge} -30 0 8 Z`}
              fill={fillBase}
              stroke={INK}
              strokeWidth={2.1}
              strokeLinejoin="round"
            />
            <path d={`M 0 2 L 0 ${-len + 8}`} stroke={t.trim} strokeWidth={1.6} opacity={0.75} />
            <path d={`M 0 ${-len * 0.3} L ${-8 * edge} ${-len * 0.44} M 0 ${-len * 0.48} L ${8 * edge} ${-len * 0.62} M 0 ${-len * 0.64} L ${-6 * edge} ${-len * 0.78}`} stroke={INK} strokeWidth={1.1} opacity={0.35} fill="none" />
          </g>
        );
      })}
      {/* 扇托 */}
      <path d="M 216 314 C 222 304 238 302 244 312 L 240 326 C 232 320 222 320 214 326 Z" fill={`url(#${t.id('trim')})`} stroke={INK} strokeWidth={2.2} strokeLinejoin="round" />
      <circle cx={228} cy={314} r={5} fill={t.plume} stroke={INK} strokeWidth={1.5} />
      <path d="M 232 324 C 242 338 246 358 240 374 C 234 358 230 342 226 330 Z" fill={t.plume} stroke={INK} strokeWidth={1.6} />
    </g>
  );
  return mirrorWrap(side, node);
}

function ScrollProp({ t }: { t: CardTheme }): ReactElement {
  const side = sideOf(t, 'l');
  const paper = lightenLocal(t.blade, 0.25);
  const node = (
    <g transform="translate(228 322) rotate(-26)">
      <rect x={-52} y={-21} width={104} height={42} rx={3} fill={paper} stroke={INK} strokeWidth={2.6} />
      <path d="M -36 -9 C -16 -5 12 -5 36 -9 M -38 2 C -18 6 14 6 38 2 M -34 12 C -14 15 10 15 30 12" fill="none" stroke={INK} strokeWidth={1.6} opacity={0.34} strokeLinecap="round" />
      <rect x={-64} y={-27} width={14} height={54} rx={5} fill={`url(#${t.id('trim')})`} stroke={INK} strokeWidth={2.2} />
      <rect x={50} y={-27} width={14} height={54} rx={5} fill={`url(#${t.id('trim')})`} stroke={INK} strokeWidth={2.2} />
      <ellipse cx={-57} cy={0} rx={4.5} ry={22} fill={darkenLocal(t.trim, 0.2)} opacity={0.55} />
      <ellipse cx={57} cy={0} rx={4.5} ry={22} fill={darkenLocal(t.trim, 0.2)} opacity={0.55} />
      <rect x={-13} y={-24} width={26} height={48} rx={2} fill={t.plume} stroke={INK} strokeWidth={1.8} />
      <path d="M -3 -5 L 3 -5 L 0 -1 Z M -3 5 L 3 5 L 0 1 Z" fill={P.ivory} opacity={0.8} />
      <circle cx={0} cy={0} r={3.4} fill={`url(#${t.id('trim')})`} stroke={INK} strokeWidth={1.2} />
      <path d="M -64 0 C -78 6 -84 18 -80 30 C -74 18 -68 10 -58 4 Z" fill={t.plume} stroke={INK} strokeWidth={1.6} />
    </g>
  );
  return mirrorWrap(side, node);
}

function RoundFan({ t }: { t: CardTheme }): ReactElement {
  const side = sideOf(t, 'l');
  const node = (
    <g>
      <line x1={64} y1={330} x2={38} y2={404} stroke={INK} strokeWidth={11} strokeLinecap="round" />
      <line x1={64} y1={330} x2={38} y2={404} stroke={t.trim} strokeWidth={6.5} strokeLinecap="round" />
      <line x1={63} y1={330} x2={39} y2={400} stroke={t.trimLight} strokeWidth={2} opacity={0.7} />
      <circle cx={64} cy={294} r={37} fill={`url(#${t.id('blade')})`} stroke={INK} strokeWidth={2.8} />
      <circle cx={64} cy={294} r={34} fill="none" stroke={t.trim} strokeWidth={4.4} />
      <circle cx={64} cy={294} r={26} fill="none" stroke={t.trim} strokeWidth={1.2} opacity={0.5} strokeDasharray="2 5" />
      {[0, 72, 144, 216, 288].map((deg) => (
        <g key={deg} transform={`translate(64 294) rotate(${deg})`}>
          <path d="M 0 -4 C -8 -10 -8 -20 0 -24 C 8 -20 8 -10 0 -4 Z" fill={P.cinnabar} stroke={P.cinnabarDark} strokeWidth={1.4} />
        </g>
      ))}
      <circle cx={64} cy={294} r={6} fill={`url(#${t.id('trim')})`} stroke={INK} strokeWidth={1.6} />
      <path d="M 48 312 C 40 304 32 304 26 310 C 36 312 44 316 50 322 Z" fill={P.jade} stroke={INK} strokeWidth={1.6} />
      <path d="M 78 308 C 88 302 96 304 100 310 C 90 310 84 314 78 318 Z" fill={P.jade} stroke={INK} strokeWidth={1.6} />
      <circle cx={64} cy={338} r={6} fill={`url(#${t.id('trim')})`} stroke={INK} strokeWidth={1.8} />
      <path d="M 56 342 C 44 356 40 374 44 390 C 52 376 58 360 64 346 Z" fill={t.plume} stroke={INK} strokeWidth={1.8} />
      <path d="M 70 344 C 82 356 88 374 84 392 C 76 376 70 360 66 348 Z" fill={darkenLocal(t.plume, 0.15)} stroke={INK} strokeWidth={1.8} />
    </g>
  );
  return mirrorWrap(side, node);
}

function Goblet({ t }: { t: CardTheme }): ReactElement {
  const side = sideOf(t, 'l');
  const node = (
    <g>
      <g fill="none" strokeLinecap="round">
        <path d="M 52 290 C 40 274 60 262 52 246 C 46 232 58 220 70 212" stroke={P.cinnabarLight} strokeWidth={3} opacity={0.6} />
        <path d="M 76 294 C 86 280 70 268 80 252 C 86 242 82 234 76 228" stroke={P.cinnabarLight} strokeWidth={2.4} opacity={0.45} />
        <path d="M 42 254 C 34 244 42 234 50 230" stroke={t.trimLight} strokeWidth={1.6} opacity={0.4} />
      </g>
      <circle cx={56} cy={222} r={2.6} fill={P.cinnabarLight} opacity={0.6} />
      <circle cx={84} cy={246} r={2} fill={P.cinnabarLight} opacity={0.5} />
      <circle cx={36} cy={238} r={1.8} fill={t.trimLight} opacity={0.55} />
      {/* 袖口 / 手 */}
      <path d="M 58 358 C 72 366 92 380 108 404 L 76 404 C 66 388 58 374 52 364 Z" fill={t.costumeDark} stroke={INK} strokeWidth={2.2} />
      <ellipse cx={64} cy={346} rx={14} ry={10} fill={`url(#${t.id('skin')})`} stroke={INK} strokeWidth={2.4} />
      <path d="M 56 342 C 62 340 68 340 74 344 M 56 350 L 74 350" stroke={INK} strokeWidth={1.4} opacity={0.5} fill="none" strokeLinecap="round" />
      {/* 杯 */}
      <rect x={60} y={330} width={8} height={20} fill={`url(#${t.id('trim')})`} stroke={INK} strokeWidth={2} />
      <path d="M 44 362 C 50 354 78 354 84 362 L 86 370 L 42 370 Z" fill={`url(#${t.id('trim')})`} stroke={INK} strokeWidth={2.2} strokeLinejoin="round" />
      <path d="M 42 294 C 44 318 52 332 64 332 C 76 332 84 318 86 294 Z" fill={`url(#${t.id('trim')})`} stroke={INK} strokeWidth={2.4} strokeLinejoin="round" />
      <ellipse cx={64} cy={294} rx={22} ry={5.4} fill={darkenLocal(t.trim, 0.22)} stroke={INK} strokeWidth={2.2} />
      <ellipse cx={64} cy={295} rx={18} ry={3.8} fill={P.cinnabar} stroke={P.cinnabarDark} strokeWidth={1.2} />
      <path d="M 48 300 C 50 312 54 320 60 325" fill="none" stroke={t.trimLight} strokeWidth={2} opacity={0.75} strokeLinecap="round" />
      <circle cx={64} cy={294} r={2.4} fill={P.goldLight} opacity={0.8} />
    </g>
  );
  return mirrorWrap(side, node);
}

function TalismanProp({ t }: { t: CardTheme }): ReactElement {
  const side = sideOf(t, 'l');
  const node = (
    <g>
      <circle cx={58} cy={252} r={62} fill={`url(#${t.id('glowSoft')})`} />
      <path d="M 66 306 C 80 320 92 344 100 374 L 70 382 C 62 356 56 334 54 314 Z" fill={t.costumeDark} stroke={INK} strokeWidth={2.2} />
      <ellipse cx={62} cy={314} rx={14} ry={10} fill={`url(#${t.id('skin')})`} stroke={INK} strokeWidth={2.4} />
      <g transform="translate(58 250) rotate(-9)">
        <rect x={-20} y={-48} width={40} height={96} rx={3} fill={`url(#${t.id('paper')})`} stroke={P.cinnabarDark} strokeWidth={2.6} />
        <rect x={-14} y={-41} width={28} height={82} fill="none" stroke={P.cinnabar} strokeWidth={1.4} opacity={0.65} />
        <path d="M -9 -32 C 6 -38 -5 -22 9 -16 M -10 -6 C 8 0 -8 12 10 18 M 0 -36 L 0 34" fill="none" stroke={P.cinnabarDark} strokeWidth={2.6} strokeLinecap="round" />
        <text x={0} y={6} textAnchor="middle" fontFamily="'Kaiti SC','STKaiti',serif" fontWeight={700} fontSize={30} fill={P.cinnabarDark}>黄</text>
        <path d="M -12 38 C -4 44 4 44 12 38" fill="none" stroke={P.cinnabarDark} strokeWidth={2.6} strokeLinecap="round" />
      </g>
      <circle cx={100} cy={196} r={3} fill={P.goldLight} opacity={0.7} />
      <circle cx={24} cy={186} r={2.4} fill={P.goldLight} opacity={0.6} />
      <circle cx={98} cy={282} r={2.2} fill={P.goldLight} opacity={0.55} />
      <path d="M 42 206 C 46 190 60 182 72 184" fill="none" stroke={P.goldLight} strokeWidth={1.8} opacity={0.5} strokeLinecap="round" />
    </g>
  );
  return mirrorWrap(side, node);
}

function Bow({ t }: { t: CardTheme }): ReactElement {
  const side = sideOf(t, 'l');
  const node = (
    <g>
      {/* 弓身 */}
      <path d="M 246 92 C 276 96 298 150 298 236 C 298 322 276 376 246 380" fill="none" stroke={INK} strokeWidth={15} strokeLinecap="round" />
      <path d="M 246 92 C 276 96 298 150 298 236 C 298 322 276 376 246 380" fill="none" stroke={`url(#${t.id('trim')})`} strokeWidth={9} strokeLinecap="round" />
      <path d="M 246 92 C 276 96 298 150 298 236 C 298 322 276 376 246 380" fill="none" stroke={darkenLocal(t.trim, 0.34)} strokeWidth={3.2} strokeLinecap="round" opacity={0.85} />
      <path d="M 251 104 C 278 110 294 162 294 236 C 294 310 278 362 251 368" fill="none" stroke={t.trimLight} strokeWidth={1.8} opacity={0.78} strokeLinecap="round" />
      {/* 弓梢 */}
      <path d="M 246 92 C 236 88 232 78 240 72 M 246 380 C 236 384 232 394 240 400" fill="none" stroke={INK} strokeWidth={9} strokeLinecap="round" />
      <path d="M 246 92 C 236 88 232 78 240 72 M 246 380 C 236 384 232 394 240 400" fill="none" stroke={t.trim} strokeWidth={4.4} strokeLinecap="round" />
      {/* 弓弦 */}
      <line x1={244} y1={88} x2={244} y2={384} stroke={P.ivory} strokeWidth={2.2} opacity={0.85} />
      {/* 搭箭 */}
      <line x1={250} y1={300} x2={164} y2={314} stroke={INK} strokeWidth={6.4} strokeLinecap="round" />
      <line x1={250} y1={300} x2={164} y2={314} stroke={t.shaft} strokeWidth={3.8} strokeLinecap="round" />
      <line x1={250} y1={299} x2={164} y2={313} stroke="#8a5234" strokeWidth={1.2} opacity={0.7} strokeLinecap="round" />
      <path d="M 148 316 L 178 298 L 174 313 L 181 327 Z" fill={`url(#${t.id('blade')})`} stroke={INK} strokeWidth={2.2} strokeLinejoin="round" />
      <path d="M 176 302 L 172 313 L 178 323" fill="none" stroke={t.trimLight} strokeWidth={1.4} opacity={0.8} />
      <path d="M 232 292 L 256 284 L 249 298 L 260 306 L 236 304 Z" fill={t.plume} stroke={INK} strokeWidth={1.7} strokeLinejoin="round" />
      <path d="M 238 296 L 252 292 M 240 300 L 255 302" stroke={INK} strokeWidth={1.1} opacity={0.5} />
      {/* 握弓之手 */}
      <g transform="translate(250 300)">
        <path d="M 6 6 C 24 24 38 50 50 84 L 34 100 C 22 68 8 36 -8 16 Z" fill={t.costumeDark} stroke={INK} strokeWidth={2.4} strokeLinejoin="round" />
        <path d="M 2 2 L 18 -8 L 32 6 L 16 18 Z" fill={`url(#${t.id('trim')})`} stroke={INK} strokeWidth={2} strokeLinejoin="round" />
        <path d="M -15 -12 C -18 -21 -6 -26 5 -24 C 15 -22 19 -12 18 0 C 17 10 9 15 0 14 C -10 13 -16 7 -15 -12 Z" fill={`url(#${t.id('skin')})`} stroke={INK} strokeWidth={2.5} />
        <path d="M -3 -21 C 3 -13 3 -2 -1 10 M 6 -20 C 12 -12 12 -2 8 8" fill="none" stroke={INK} strokeWidth={1.5} opacity={0.55} strokeLinecap="round" />
        <path d="M -15 -7 C -24 -3 -24 7 -16 10 C -11 8 -11 0 -13 -4 Z" fill={`url(#${t.id('skin')})`} stroke={INK} strokeWidth={2.1} />
      </g>
    </g>
  );
  return mirrorWrap(side, node);
}

export function WeaponTop({ t }: { t: CardTheme }): ReactElement | null {
  if (t.spec.weapon === 'bow') return <Bow t={t} />;
  return null;
}

export function WeaponFront({ t }: { t: CardTheme }): ReactElement | null {
  const w = t.spec.weapon;
  if (w === 'shield') return <TowerShield t={t} />;
  if (w === 'shield_spear') return <TowerShield t={t} />;
  if (w === 'fan') return <FeatherFan t={t} />;
  if (w === 'scroll') return <ScrollProp t={t} />;
  if (w === 'roundfan') return <RoundFan t={t} />;
  if (w === 'goblet') return <Goblet t={t} />;
  if (w === 'talisman') return <TalismanProp t={t} />;
  return null;
}

/* ───────────────────────────── 握持的手（压在身体之上） ───────────────────────────── */

function Fist({ t, mirror }: { t: CardTheme; mirror?: boolean }) {
  return (
    <g transform={mirror ? 'translate(300 0) scale(-1 1)' : undefined}>
      <g transform="translate(240 344)">
        <g transform="rotate(34 6 0)">
          <rect x={8} y={-13} width={86} height={27} rx={13} fill={t.costumeDark} stroke={INK} strokeWidth={2.6} />
          <rect x={4} y={-17} width={15} height={35} rx={6} fill={`url(#${t.id('trim')})`} stroke={INK} strokeWidth={2.2} />
          <path d="M 28 -8 L 78 -8" stroke={P.ivory} strokeWidth={1.6} opacity={0.22} strokeLinecap="round" />
        </g>
        <path d="M -16 -12 C -18 -22 -6 -26 4 -24 C 14 -22 19 -12 18 0 C 17 11 9 16 0 15 C -10 14 -17 8 -16 -12 Z" fill={`url(#${t.id('skin')})`} stroke={INK} strokeWidth={2.6} />
        <path d="M -4 -21 C 2 -13 2 -2 -2 10 M 5 -20 C 11 -12 11 -2 7 8 M 12 -15 C 15 -8 15 0 12 6" fill="none" stroke={INK} strokeWidth={1.5} opacity={0.55} strokeLinecap="round" />
        <path d="M -16 -7 C -25 -3 -25 7 -17 10 C -12 8 -12 0 -14 -4 Z" fill={`url(#${t.id('skin')})`} stroke={INK} strokeWidth={2.2} />
      </g>
    </g>
  );
}

function SwordFist({ t, mirror }: { t: CardTheme; mirror?: boolean }) {
  return (
    <g transform={mirror ? 'translate(300 0) scale(-1 1)' : undefined}>
      <g transform="translate(240 302)">
        <g transform="rotate(38 6 0)">
          <rect x={8} y={-13} width={84} height={27} rx={13} fill={t.costumeDark} stroke={INK} strokeWidth={2.6} />
          <rect x={4} y={-17} width={15} height={35} rx={6} fill={`url(#${t.id('trim')})`} stroke={INK} strokeWidth={2.2} />
        </g>
        <path d="M -16 -12 C -18 -22 -6 -26 4 -24 C 14 -22 19 -12 18 0 C 17 11 9 16 0 15 C -10 14 -17 8 -16 -12 Z" fill={`url(#${t.id('skin')})`} stroke={INK} strokeWidth={2.6} />
        <path d="M -4 -21 C 2 -13 2 -2 -2 10 M 5 -20 C 11 -12 11 -2 7 8" fill="none" stroke={INK} strokeWidth={1.5} opacity={0.55} strokeLinecap="round" />
        <path d="M -16 -7 C -25 -3 -25 7 -17 10 C -12 8 -12 0 -14 -4 Z" fill={`url(#${t.id('skin')})`} stroke={INK} strokeWidth={2.2} />
      </g>
    </g>
  );
}

export function GripHands({ t }: { t: CardTheme }): ReactElement | null {
  const w = t.spec.weapon;
  const side = sideOf(t, w === 'shield_spear' ? 'r' : 'r');
  const polearms = ['spear', 'serpent_spear', 'guandao', 'halberd', 'ji', 'axe', 'saber', 'sanjian', 'staff', 'gourd_staff', 'whip', 'mace', 'shield_spear'];
  if (polearms.includes(w)) {
    return <Fist t={t} mirror={w !== 'shield_spear' && side === 'l'} />;
  }
  if (w === 'sword') return <SwordFist t={t} mirror={side === 'l'} />;
  if (w === 'twin_swords') return <><SwordFist t={t} /><SwordFist t={t} mirror /></>;
  if (w === 'twin_halberds') return <><Fist t={t} /><Fist t={t} mirror /></>;
  return null;
}
