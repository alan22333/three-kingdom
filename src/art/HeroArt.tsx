import { useId } from 'react';
import type { ReactElement } from 'react';
import { P, sanitizeId } from './theme';

interface Ember {
  x: number;
  y: number;
  r: number;
  o: number;
  warm: boolean;
  streak: boolean;
}

/** 由固定种子 LCG 生成的余烬点，模块加载时确定，渲染时零随机 */
function buildEmbers(): Ember[] {
  let s = 0x9e3779b9;
  const rnd = () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
  const out: Ember[] = [];
  for (let i = 0; i < 54; i++) {
    const rx = rnd();
    const x = 560 + Math.pow(rx, 0.55) * 1000;
    const y = 180 + rnd() * 640;
    const r = 1.2 + Math.pow(rnd(), 1.7) * 4.4;
    out.push({
      x,
      y,
      r,
      o: 0.25 + rnd() * 0.6,
      warm: rnd() > 0.42,
      streak: i % 7 === 0,
    });
  }
  return out;
}

const EMBERS = buildEmbers();

function HeroBanner({
  x, top, w, len, flip, id, opacity = 1,
}: { x: number; top: number; w: number; len: number; flip?: boolean; id: (s: string) => string; opacity?: number }) {
  return (
    <g transform={flip ? `translate(${x} 0) scale(-1 1)` : `translate(${x} 0)`} opacity={opacity}>
      {/* 旗杆 */}
      <line x1={0} y1={top - 30} x2={-4} y2={840} stroke="#0c0907" strokeWidth={9} strokeLinecap="round" />
      <line x1={-0.5} y1={top - 30} x2={-4} y2={840} stroke="#3a2a1c" strokeWidth={3.4} strokeLinecap="round" />
      <path d={`M -12 ${top - 22} C 22 ${top - 44} 74 ${top - 40} 106 ${top - 24}`} fill="none" stroke="#0c0907" strokeWidth={10} strokeLinecap="round" />
      <path d={`M -12 ${top - 22} C 22 ${top - 44} 74 ${top - 40} 106 ${top - 24}`} fill="none" stroke={`url(#${id('gold')})`} strokeWidth={4.6} strokeLinecap="round" />
      {/* 杆头矛尖 */}
      <path d={`M 0 ${top - 30} C -9 ${top - 52} -3 ${top - 70} 2 ${top - 92} C 7 ${top - 70} 11 ${top - 52} 4 ${top - 30} Z`} fill={`url(#${id('gold')})`} stroke="#0c0907" strokeWidth={2.4} strokeLinejoin="round" />
      <circle cx={0} cy={top - 24} r={7} fill="#c8452f" stroke="#0c0907" strokeWidth={2} />
      {/* 垂挂长幡 */}
      <g>
        <path
          d={`M 6 ${top - 14} C 36 ${top - 24} 66 ${top - 6} ${w} ${top - 16} L ${w - 8} ${top + len * 0.78} L ${w - 24} ${top + len} L ${w - 44} ${top + len - 30} L ${w - 62} ${top + len} L ${w - 84} ${top + len - 28} L ${w - 100} ${top + len * 0.94} L 14 ${top + len * 0.86} Z`}
          fill={`url(#${id('banner')})`}
          stroke="#0c0907"
          strokeWidth={3}
          strokeLinejoin="round"
        />
        {/* 金边与暗纹 */}
        <path
          d={`M 16 ${top - 4} C 40 ${top - 12} 66 ${top + 4} ${w - 10} ${top - 4} L ${w - 16} ${top + len * 0.76} L ${w - 28} ${top + len * 0.93} L ${w - 44} ${top + len - 40} L ${w - 60} ${top + len * 0.92} L ${w - 80} ${top + len - 38} L ${w - 94} ${top + len * 0.86} L 22 ${top + len * 0.8} Z`}
          fill="none"
          stroke={`url(#${id('gold')})`}
          strokeWidth={2.6}
          opacity={0.82}
        />
        <path d={`M 26 ${top + 16} C 46 ${top + 10} 66 ${top + 18} ${w - 24} ${top + 10}`} fill="none" stroke="#7a2318" strokeWidth={3} opacity={0.55} />
        <path d={`M 30 ${top + 54} C 50 ${top + 60} 68 ${top + 50} ${w - 26} ${top + 58}`} fill="none" stroke="#f0a070" strokeWidth={2.4} opacity={0.25} />
        {/* 幡心徽记 */}
        <g transform={`translate(${w * 0.46} ${top + len * 0.36})`}>
          <circle r={27} fill="#7a2318" opacity={0.55} />
          <circle r={27} fill="none" stroke={`url(#${id('gold')})`} strokeWidth={3} />
          <circle r={17} fill="none" stroke={`url(#${id('gold')})`} strokeWidth={1.8} opacity={0.75} strokeDasharray="4 5" />
          <path d="M -12 -4 C -4 -14 6 -14 12 -6 M 12 -6 C 8 6 -2 10 -12 6 M -4 -12 L -4 12 M 4 -10 L 4 10" fill="none" stroke={`url(#${id('gold')})`} strokeWidth={3.4} strokeLinecap="round" opacity={0.9} />
        </g>
        {/* 飘带尾穗 */}
        <path d={`M ${w - 44} ${top + len - 26} C ${w - 38} ${top + len + 6} ${w - 46} ${top + len + 22} ${w - 52} ${top + len + 34}`} fill="none" stroke="#d8a45f" strokeWidth={4} strokeLinecap="round" opacity={0.8} />
        <path d={`M ${w - 62} ${top + len - 4} C ${w - 58} ${top + len + 18} ${w - 64} ${top + len + 30} ${w - 68} ${top + len + 40}`} fill="none" stroke="#d8a45f" strokeWidth={3.4} strokeLinecap="round" opacity={0.7} />
      </g>
    </g>
  );
}

function HeroDefs({ id }: { id: (s: string) => string }) {
  return (
    <defs>
      <linearGradient id={id('sky')} x1="0.1" y1="0" x2="0.75" y2="1">
        <stop offset="0" stopColor="#050e0c" />
        <stop offset="0.4" stopColor="#0b1d19" />
        <stop offset="0.74" stopColor="#173228" />
        <stop offset="1" stopColor="#0a1915" />
      </linearGradient>
      <radialGradient id={id('sunHalo')} cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#f6ae63" stopOpacity={0.8} />
        <stop offset="0.3" stopColor="#e8754a" stopOpacity={0.46} />
        <stop offset="0.62" stopColor="#c8452f" stopOpacity={0.18} />
        <stop offset="1" stopColor="#c8452f" stopOpacity={0} />
      </radialGradient>
      <linearGradient id={id('sun')} x1="0.2" y1="0" x2="0.7" y2="1">
        <stop offset="0" stopColor="#f29a66" />
        <stop offset="0.45" stopColor="#d5563a" />
        <stop offset="1" stopColor="#97301f" />
      </linearGradient>
      <linearGradient id={id('far')} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#2a5046" stopOpacity={0.85} />
        <stop offset="0.4" stopColor="#1a3b33" />
        <stop offset="1" stopColor="#0b1f1b" />
      </linearGradient>
      <linearGradient id={id('mid')} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#17352d" />
        <stop offset="0.5" stopColor="#0d231e" />
        <stop offset="1" stopColor="#071310" />
      </linearGradient>
      <linearGradient id={id('near')} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#10251f" />
        <stop offset="1" stopColor="#050d0b" />
      </linearGradient>
      <linearGradient id={id('fort')} x1="0" y1="0" x2="0.2" y2="1">
        <stop offset="0" stopColor="#1c3a32" />
        <stop offset="0.55" stopColor="#0c1d19" />
        <stop offset="1" stopColor="#050d0b" />
      </linearGradient>
      <linearGradient id={id('gold')} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={P.goldLight} />
        <stop offset="0.5" stopColor={P.gold} />
        <stop offset="1" stopColor={P.goldDark} />
      </linearGradient>
      <linearGradient id={id('banner')} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#e06a4a" />
        <stop offset="0.42" stopColor="#c8452f" />
        <stop offset="1" stopColor="#7c2519" />
      </linearGradient>
      <linearGradient id={id('mist')} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#cfe3d6" stopOpacity={0} />
        <stop offset="0.45" stopColor="#cfe3d6" stopOpacity={0.22} />
        <stop offset="1" stopColor="#cfe3d6" stopOpacity={0} />
      </linearGradient>
      <radialGradient id={id('gateGlow')} cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#f7c46c" stopOpacity={0.85} />
        <stop offset="0.42" stopColor="#e0793f" stopOpacity={0.42} />
        <stop offset="1" stopColor="#c8452f" stopOpacity={0} />
      </radialGradient>
      <linearGradient id={id('leftDark')} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#040b09" stopOpacity={0.94} />
        <stop offset="0.46" stopColor="#040b09" stopOpacity={0.82} />
        <stop offset="0.72" stopColor="#040b09" stopOpacity={0.42} />
        <stop offset="1" stopColor="#040b09" stopOpacity={0} />
      </linearGradient>
      <linearGradient id={id('bottomDark')} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#040b09" stopOpacity={0} />
        <stop offset="1" stopColor="#040b09" stopOpacity={0.82} />
      </linearGradient>
      <radialGradient id={id('vignette')} cx="0.56" cy="0.46" r="0.78">
        <stop offset="0" stopColor="#040b09" stopOpacity={0} />
        <stop offset="0.66" stopColor="#040b09" stopOpacity={0} />
        <stop offset="0.9" stopColor="#040b09" stopOpacity={0.38} />
        <stop offset="1" stopColor="#040b09" stopOpacity={0.82} />
      </radialGradient>
      <filter id={id('noise')} x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.82" numOctaves={2} stitchTiles="stitch" result="t" />
        <feColorMatrix in="t" type="saturate" values="0" />
        <feComponentTransfer>
          <feFuncA type="linear" slope={0.6} />
        </feComponentTransfer>
      </filter>
    </defs>
  );
}

export function HeroArt({ className }: { className?: string }): ReactElement {
  const rawId = useId();
  const uid = `he${sanitizeId(rawId)}`;
  const id = (suffix: string) => `${uid}-${suffix}`;

  const crenels: ReactElement[] = [];
  for (let i = 0; i < 18; i++) {
    crenels.push(
      <rect key={i} x={1086 + i * 29} y={662} width={15} height={14} fill="#0d211c" stroke="#050d0b" strokeWidth={1.4} />,
    );
  }

  return (
    <svg
      width="100%"
      height="100%"
      viewBox="0 0 1600 900"
      preserveAspectRatio="xMidYMid slice"
      className={className}
      role="img"
      aria-label="三国：裂土 主视觉背景：墨色群山、赤日、关城与长幡"
      data-art="hero"
      focusable="false"
      style={{ display: 'block' }}
    >
      <HeroDefs id={id} />

      {/* 天幕 */}
      <rect width={1600} height={900} fill={`url(#${id('sky')})`} />

      {/* 极远淡岭（在日轮之后，拉开纵深） */}
      <path
        d="M 560 640 C 660 580 740 560 820 548 C 890 538 940 560 1000 530 C 1060 500 1110 470 1170 480 C 1230 490 1280 450 1340 430 C 1400 410 1460 442 1520 412 C 1556 394 1584 404 1600 396 L 1600 760 L 560 760 Z"
        fill="#16342d"
        opacity={0.5}
      />
      <path
        d="M 820 548 C 890 538 940 560 1000 530 C 1060 500 1110 470 1170 480 C 1230 490 1280 450 1340 430"
        fill="none"
        stroke="#e7b27a"
        strokeWidth={2}
        opacity={0.18}
      />

      {/* 低垂赤日与光晕 */}
      <circle cx={1140} cy={278} r={470} fill={`url(#${id('sunHalo')})`} />
      <circle cx={1140} cy={278} r={188} fill="none" stroke={`url(#${id('gold')})`} strokeWidth={2} opacity={0.32} strokeDasharray="4 10" />
      <circle cx={1140} cy={278} r={146} fill={`url(#${id('sun')})`} />
      <circle cx={1140} cy={278} r={146} fill="none" stroke="#f6c78c" strokeWidth={2.4} opacity={0.45} />
      <circle cx={1140} cy={278} r={164} fill="none" stroke="#e7744c" strokeWidth={1.6} opacity={0.35} />

      {/* 云气：细长墨云横过日轮 */}
      <g fill="none" strokeLinecap="round">
        <path d="M 960 320 C 1020 306 1080 322 1130 312 C 1180 302 1240 314 1300 304" stroke="#0b1d19" strokeWidth={14} opacity={0.45} />
        <path d="M 1210 238 C 1260 226 1320 240 1380 230 C 1430 222 1470 232 1510 224" stroke="#0b1d19" strokeWidth={10} opacity={0.38} />
        <path d="M 860 226 C 910 216 960 228 1010 220" stroke="#163a32" strokeWidth={8} opacity={0.5} />
        <path d="M 1360 372 C 1420 360 1480 372 1540 362" stroke="#2a5145" strokeWidth={7} opacity={0.4} />
      </g>

      {/* 远山（第一层，压在日轮下方） */}
      <path
        d="M 220 680 C 330 650 430 580 520 540 C 590 508 640 540 700 500 C 760 460 800 482 860 440 C 906 408 940 370 986 338 C 1020 314 1052 356 1098 354 C 1136 352 1162 322 1202 348 C 1246 376 1278 320 1320 278 C 1352 246 1394 270 1430 322 C 1454 356 1480 328 1514 292 C 1540 264 1568 288 1600 276 L 1600 900 L 220 900 Z"
        fill={`url(#${id('far')})`}
        opacity={0.95}
      />
      <path
        d="M 700 500 C 746 468 800 474 860 440 C 906 408 940 370 986 338 C 1020 314 1052 356 1098 354 C 1136 352 1162 322 1202 348 C 1246 376 1278 320 1320 278 C 1352 246 1394 270 1430 322 C 1454 356 1480 328 1514 292 C 1540 264 1568 288 1600 276"
        fill="none"
        stroke="#f0b57c"
        strokeWidth={3.4}
        opacity={0.42}
      />
      <path
        d="M 860 444 C 846 496 820 548 800 600 M 986 344 C 974 402 950 452 938 506 M 1098 360 C 1106 414 1090 466 1082 520 M 1202 354 C 1192 410 1212 462 1224 516 M 1320 284 C 1304 348 1318 404 1338 460 M 1430 328 C 1418 390 1436 444 1448 500 M 1514 298 C 1502 352 1516 404 1528 452"
        fill="none"
        stroke="#061512"
        strokeWidth={3}
        opacity={0.32}
        strokeLinecap="round"
      />
      <path
        d="M 520 544 C 540 590 524 636 500 676 M 700 506 C 712 552 700 602 682 644 M 1514 296 C 1530 336 1540 372 1548 408"
        fill="none"
        stroke="#0a1c18"
        strokeWidth={2.4}
        opacity={0.28}
        strokeLinecap="round"
      />

      {/* 中景嶙峋山岩：右侧峰丛与中左山肩 */}
      <path
        d="M 1160 660 C 1196 610 1232 556 1276 498 L 1300 528 L 1322 488 L 1348 536 L 1372 512 L 1404 566 L 1432 540 L 1466 590 L 1500 558 L 1540 604 L 1578 576 L 1600 594 L 1600 760 L 1160 760 Z"
        fill="#0b201b"
        opacity={0.9}
      />
      <path
        d="M 1276 498 L 1300 528 L 1322 488 L 1348 536 L 1372 512 L 1404 566 L 1432 540 L 1466 590 L 1500 558 L 1540 604 L 1578 576 L 1600 594"
        fill="none"
        stroke="#e7b277"
        strokeWidth={2.2}
        opacity={0.3}
        strokeLinejoin="round"
      />
      <path
        d="M 1322 496 C 1314 540 1296 580 1280 622 M 1372 520 C 1368 566 1352 604 1340 640 M 1432 548 C 1420 590 1404 626 1388 660 M 1500 566 C 1492 606 1478 640 1464 672 M 1578 584 C 1570 620 1560 650 1548 680"
        fill="none"
        stroke="#cd9a63"
        strokeWidth={2}
        opacity={0.22}
        strokeLinecap="round"
      />

      {/* 中景山脊 */}
      <path
        d="M 470 760 C 580 720 680 668 782 640 C 860 618 920 648 992 616 C 1060 586 1100 626 1170 638 C 1230 648 1280 598 1352 584 C 1424 570 1476 612 1540 604 C 1570 600 1590 608 1600 602 L 1600 900 L 470 900 Z"
        fill={`url(#${id('mid')})`}
      />
      <path
        d="M 782 640 C 860 618 920 648 992 616 C 1060 586 1100 626 1170 638"
        fill="none"
        stroke="#e6b57a"
        strokeWidth={2.4}
        opacity={0.26}
      />
      <path
        d="M 782 644 C 760 692 760 740 778 790 M 992 622 C 976 672 986 724 1006 770 M 1170 644 C 1152 690 1160 740 1182 788 M 1352 590 C 1336 640 1350 690 1372 738 M 1540 610 C 1552 650 1548 690 1540 728"
        fill="none"
        stroke="#05100e"
        strokeWidth={4}
        opacity={0.32}
        strokeLinecap="round"
      />
      <path
        d="M 676 704 C 770 660 870 664 940 690 C 880 722 780 738 690 742 Z M 1210 668 C 1290 640 1390 650 1450 684 C 1390 704 1290 708 1218 700 Z"
        fill="#0a1d19"
        opacity={0.42}
      />

      {/* 山间雾带 */}
      <path
        d="M 420 664 C 620 632 760 668 940 646 C 1120 626 1240 660 1420 636 C 1500 626 1560 640 1600 632 L 1600 706 C 1500 694 1380 712 1240 700 C 1080 686 960 712 800 696 C 660 682 540 696 420 680 Z"
        fill={`url(#${id('mist')})`}
      />
      <path
        d="M 560 546 C 700 524 820 548 960 530 C 1080 514 1200 536 1340 520 C 1420 512 1500 524 1600 514 L 1600 566 C 1500 558 1400 574 1300 566 C 1180 556 1080 572 980 562 C 840 550 720 566 560 556 Z"
        fill={`url(#${id('mist')})`}
        opacity={0.65}
      />

      {/* 远处小幡与飞鸟 */}
      <HeroBanner x={812} top={470} w={64} len={150} id={id} opacity={0.62} />
      <g fill="none" stroke="#0a1512" strokeWidth={3} strokeLinecap="round" opacity={0.6}>
        <path d="M 636 286 C 646 276 656 276 662 286 C 668 276 678 276 688 286" />
        <path d="M 704 254 C 712 246 720 246 724 254 C 730 246 738 246 746 254" />
        <path d="M 586 332 C 592 325 600 325 604 332 M 622 318 C 628 312 634 312 638 318" />
      </g>

      {/* 右侧长幡（远景层次） */}
      <HeroBanner x={918} top={252} w={122} len={288} id={id} />
      <HeroBanner x={1502} top={196} w={112} len={272} id={id} flip />

      {/* 关城所在山台 */}
      <path
        d="M 820 900 C 902 830 986 782 1068 760 C 1152 738 1238 750 1320 736 C 1404 722 1510 730 1600 698 L 1600 900 Z"
        fill={`url(#${id('near')})`}
      />
      <path
        d="M 1068 760 C 1152 738 1238 750 1320 736 C 1404 722 1510 730 1600 698"
        fill="none"
        stroke="#e7b277"
        strokeWidth={2.6}
        opacity={0.28}
      />

      {/* 关城与城楼 */}
      <g>
        {/* 门洞暖光 */}
        <ellipse cx={1308} cy={716} rx={190} ry={74} fill={`url(#${id('gateGlow')})`} />
        {/* 城墙主体 */}
        <rect x={1080} y={668} width={522} height={90} fill="#0c1f1b" stroke="#050d0b" strokeWidth={3} />
        <rect x={1080} y={668} width={522} height={16} fill="#1c3a32" opacity={0.7} />
        {crenels}
        <g stroke="#050d0b" strokeWidth={2} opacity={0.7}>
          <path d="M 1080 700 L 1600 700 M 1080 730 L 1600 730 M 1120 668 L 1120 700 M 1164 700 L 1164 730 M 1212 668 L 1212 700 M 1424 668 L 1424 700 M 1468 700 L 1468 730 M 1512 668 L 1512 700 M 1556 668 L 1556 700 M 1578 700 L 1578 730" />
        </g>
        <path d="M 1080 668 L 1600 668" stroke={`url(#${id('gold')})`} strokeWidth={3} opacity={0.55} />
        {/* 城门洞 */}
        <path d="M 1268 760 L 1268 706 C 1268 672 1348 672 1348 706 L 1348 760 Z" fill="#050d0b" stroke={`url(#${id('gold')})`} strokeWidth={5} />
        <path d="M 1278 760 L 1278 708 C 1278 684 1338 684 1338 708 L 1338 760 Z" fill="#e8994c" opacity={0.38} />
        <path d="M 1286 760 L 1286 712 C 1286 694 1338 694 1338 712 L 1338 760 Z" fill="#f6c375" opacity={0.42} />
        {[1300, 1316].map((x) => (
          <line key={x} x1={x} y1={680} x2={x} y2={760} stroke="#07110f" strokeWidth={3} opacity={0.7} />
        ))}
        {/* 中央城楼 */}
        <g>
          <rect x={1238} y={600} width={140} height={72} fill={`url(#${id('fort')})`} stroke="#050d0b" strokeWidth={3} />
          <path d="M 1252 668 L 1252 612 L 1364 612 L 1364 668" fill="none" stroke="#2f5a4c" strokeWidth={2} opacity={0.6} />
          {/* 底层屋檐 */}
          <path
            d="M 1204 612 C 1210 604 1220 602 1228 600 L 1388 600 C 1396 602 1406 604 1412 612 L 1424 590 C 1404 592 1388 592 1372 582 L 1244 582 C 1228 592 1212 592 1192 590 Z"
            fill="#0a1815" stroke="#050d0b" strokeWidth={3} strokeLinejoin="round"
          />
          <path d="M 1204 612 C 1222 604 1240 600 1248 600 M 1412 612 C 1394 604 1376 600 1368 600" fill="none" stroke={`url(#${id('gold')})`} strokeWidth={4} opacity={0.75} strokeLinecap="round" />
          {/* 上层楼身 */}
          <rect x={1262} y={540} width={92} height={46} fill={`url(#${id('fort')})`} stroke="#050d0b" strokeWidth={3} />
          {[1276, 1296, 1316, 1336].map((x) => (
            <rect key={x} x={x} y={548} width={8} height={22} fill="#f2b25e" opacity={0.55} />
          ))}
          {/* 顶部重檐 */}
          <path
            d="M 1238 550 C 1242 542 1252 540 1260 538 L 1356 538 C 1364 540 1374 542 1378 550 L 1394 522 C 1372 526 1352 524 1334 512 L 1282 512 C 1264 524 1244 526 1222 522 Z"
            fill="#0b1b17" stroke="#050d0b" strokeWidth={3} strokeLinejoin="round"
          />
          <path d="M 1238 550 C 1246 544 1254 540 1260 538 M 1378 550 C 1370 544 1362 540 1356 538" fill="none" stroke={`url(#${id('gold')})`} strokeWidth={4} opacity={0.8} strokeLinecap="round" />
          <path d="M 1294 512 L 1308 512 L 1308 496 L 1294 496 Z" fill="#122923" stroke="#050d0b" strokeWidth={2.4} />
          <path d="M 1301 496 L 1301 474" stroke="#0c0907" strokeWidth={4} />
          <path d="M 1301 474 L 1322 480 L 1301 488 Z" fill="#b8402d" stroke="#050d0b" strokeWidth={1.6} />
          <circle cx={1301} cy={512} r={5} fill={`url(#${id('gold')})`} stroke="#050d0b" strokeWidth={2} />
        </g>
        {/* 左侧角楼 */}
        <g>
          <rect x={1118} y={624} width={62} height={48} fill={`url(#${id('fort')})`} stroke="#050d0b" strokeWidth={2.6} />
          <path d="M 1104 630 C 1108 624 1116 622 1122 620 L 1176 620 C 1182 622 1190 624 1194 630 L 1202 608 C 1184 612 1170 610 1158 602 L 1140 602 C 1128 610 1114 612 1096 608 Z" fill="#0b1b17" stroke="#050d0b" strokeWidth={2.6} strokeLinejoin="round" />
          <path d="M 1104 630 C 1112 624 1120 620 1124 618 M 1194 630 C 1186 624 1178 620 1174 618" fill="none" stroke={`url(#${id('gold')})`} strokeWidth={3.4} opacity={0.75} strokeLinecap="round" />
          <rect x={1140} y={638} width={12} height={20} fill="#f2b25e" opacity={0.55} />
          <circle cx={1149} cy={600} r={4} fill={`url(#${id('gold')})`} />
        </g>
        {/* 右侧角楼 */}
        <g>
          <rect x={1428} y={624} width={62} height={48} fill={`url(#${id('fort')})`} stroke="#050d0b" strokeWidth={2.6} />
          <path d="M 1414 630 C 1418 624 1426 622 1432 620 L 1486 620 C 1492 622 1500 624 1504 630 L 1512 608 C 1494 612 1480 610 1468 602 L 1450 602 C 1438 610 1424 612 1406 608 Z" fill="#0b1b17" stroke="#050d0b" strokeWidth={2.6} strokeLinejoin="round" />
          <path d="M 1414 630 C 1422 624 1430 622 1434 620 M 1504 630 C 1496 624 1488 620 1484 618" fill="none" stroke={`url(#${id('gold')})`} strokeWidth={3.4} opacity={0.75} strokeLinecap="round" />
          <rect x={1452} y={638} width={12} height={20} fill="#f2b25e" opacity={0.55} />
        </g>
        {/* 城头小旗与火盆 */}
        <line x1={1100} y1={664} x2={1100} y2={604} stroke="#0c0907" strokeWidth={4} />
        <path d="M 1100 606 C 1118 598 1132 606 1146 598 L 1140 620 C 1128 626 1114 622 1100 626 Z" fill="#c8452f" stroke="#050d0b" strokeWidth={2} />
        <line x1={1388} y1={664} x2={1388} y2={596} stroke="#0c0907" strokeWidth={4} />
        <path d="M 1388 598 C 1406 590 1420 598 1432 592 L 1426 614 C 1414 620 1400 616 1388 620 Z" fill="#c8452f" stroke="#050d0b" strokeWidth={2} />
        <line x1={1552} y1={664} x2={1552} y2={608} stroke="#0c0907" strokeWidth={4} />
        <path d="M 1552 610 C 1568 602 1580 610 1594 604 L 1590 626 C 1578 632 1566 628 1552 632 Z" fill="#c8452f" stroke="#050d0b" strokeWidth={2} />
        {[[1236, 682], [1372, 682]].map(([cx, cy]) => (
          <g key={cx}>
            <circle cx={cx} cy={cy} r={26} fill={`url(#${id('gateGlow')})`} />
            <circle cx={cx} cy={cy} r={5} fill="#f8cc78" />
            <path d={`M ${cx - 5} ${cy + 13} L ${cx + 5} ${cy + 13} L ${cx + 4} ${cy + 4} L ${cx - 4} ${cy + 4} Z`} fill="#0c0907" stroke="#c9a25a" strokeWidth={1.4} />
          </g>
        ))}
        {/* 城前石阶 */}
        <path d="M 1254 760 L 1362 760 L 1388 786 L 1228 786 Z" fill="#0a1815" stroke="#050d0b" strokeWidth={2.4} />
        <path d="M 1262 767 L 1354 767 M 1250 775 L 1366 775 M 1238 782 L 1378 782" stroke="#2f5a4c" strokeWidth={2} opacity={0.5} />
      </g>

      {/* 关城前的山道与守卒 */}
      <path d="M 1228 786 C 1140 812 1040 838 900 862 C 820 876 740 884 660 892" fill="none" stroke="#1d3b33" strokeWidth={20} opacity={0.5} strokeLinecap="round" />
      <path d="M 1228 786 C 1140 812 1040 838 900 862 C 820 876 740 884 660 892" fill="none" stroke="#caa064" strokeWidth={2} opacity={0.28} strokeLinecap="round" />
      <path d="M 1228 792 C 1140 818 1040 844 900 868 C 820 882 740 890 660 898" fill="none" stroke="#050d0b" strokeWidth={3} opacity={0.7} strokeLinecap="round" />
      <g fill="#050d0b">
        <g transform="translate(1168 806)">
          <circle cx={0} cy={-22} r={5} />
          <path d="M -6 -16 L 6 -16 L 8 0 L -8 0 Z" />
          <line x1={4} y1={-2} x2={12} y2={-44} stroke="#050d0b" strokeWidth={2.6} />
          <path d="M 12 -44 L 8 -56 L 15 -52 L 19 -58 L 17 -44 Z" fill="#050d0b" />
          <path d="M 12 -40 L 24 -34 L 16 -30 L 12 -32 Z" fill="#b8402d" />
        </g>
        <g transform="translate(1124 818) scale(0.9)">
          <circle cx={0} cy={-22} r={5} />
          <path d="M -6 -16 L 6 -16 L 8 0 L -8 0 Z" />
          <line x1={-4} y1={-2} x2={-10} y2={-42} stroke="#050d0b" strokeWidth={2.8} />
          <path d="M -10 -42 L -14 -54 L -7 -50 L -3 -56 L -5 -42 Z" fill="#050d0b" />
        </g>
        <g transform="translate(1084 830) scale(0.8)">
          <circle cx={0} cy={-22} r={5} />
          <path d="M -6 -16 L 6 -16 L 8 0 L -8 0 Z" />
          <line x1={4} y1={-2} x2={12} y2={-40} stroke="#050d0b" strokeWidth={3} />
        </g>
      </g>
      {/* 山台松林 */}
      <g fill="#06110e">
        <g transform="translate(1042 800) scale(1.3)">
          <path d="M -16 0 L -8 -24 L -12 -24 L -4 -52 L 0 -42 L 4 -52 L 12 -24 L 8 -24 L 16 0 Z" />
          <rect x={-2.4} y={-4} width={4.8} height={14} />
        </g>
        <g transform="translate(982 824) scale(1.05)">
          <path d="M -16 0 L -8 -24 L -12 -24 L -4 -52 L 0 -42 L 4 -52 L 12 -24 L 8 -24 L 16 0 Z" />
          <rect x={-2.4} y={-4} width={4.8} height={16} />
        </g>
        <g transform="translate(932 846) scale(0.85)">
          <path d="M -16 0 L -8 -24 L -12 -24 L -4 -52 L 0 -42 L 4 -52 L 12 -24 L 8 -24 L 16 0 Z" />
          <rect x={-2.4} y={-4} width={4.8} height={16} />
        </g>
      </g>
      <path d="M 1042 792 C 1034 770 1052 754 1040 736" fill="none" stroke="#2a5a4c" strokeWidth={2.4} opacity={0.4} strokeLinecap="round" />

      {/* 关城前坡松影 */}
      <g fill="#050d0b">
        <g transform="translate(1524 790) scale(1.5)">
          <path d="M -16 0 L -8 -24 L -12 -24 L -4 -52 L 0 -42 L 4 -52 L 12 -24 L 8 -24 L 16 0 Z" />
          <rect x={-2.4} y={-4} width={4.8} height={14} />
        </g>
        <g transform="translate(1572 806) scale(1.1)">
          <path d="M -16 0 L -8 -24 L -12 -24 L -4 -52 L 0 -42 L 4 -52 L 12 -24 L 8 -24 L 16 0 Z" />
          <rect x={-2.4} y={-4} width={4.8} height={14} />
        </g>
        <g transform="translate(1478 802) scale(0.9)">
          <path d="M -16 0 L -8 -24 L -12 -24 L -4 -52 L 0 -42 L 4 -52 L 12 -24 L 8 -24 L 16 0 Z" />
          <rect x={-2.4} y={-4} width={4.8} height={14} />
        </g>
      </g>

      {/* 右前景崖壁与草影 */}
      <path
        d="M 1110 900 C 1160 866 1240 846 1320 838 C 1390 832 1460 850 1530 826 C 1560 816 1584 818 1600 810 L 1600 900 Z"
        fill="#030a08"
      />
      <path
        d="M 1110 900 C 1160 866 1240 846 1320 838 C 1390 832 1460 850 1530 826"
        fill="none"
        stroke="#c9a25a"
        strokeWidth={2.6}
        opacity={0.22}
      />
      <g fill="none" stroke="#071310" strokeWidth={4} strokeLinecap="round">
        <path d="M 1150 900 C 1160 876 1178 864 1196 856 M 1182 900 C 1188 884 1200 872 1216 866 M 1264 900 C 1270 882 1282 872 1300 866 M 1298 900 C 1302 886 1312 878 1326 874 M 1368 900 C 1372 884 1380 876 1394 870 M 1438 900 C 1440 886 1446 878 1458 870" />
      </g>
      <circle cx={1310} cy={836} r={3} fill={P.goldLight} opacity={0.5} />
      <circle cx={1340} cy={848} r={2.2} fill={P.cinnabarLight} opacity={0.55} />

      {/* 左侧远景：压低对比，留给标题文字 */}
      <path
        d="M 0 702 C 130 678 260 708 400 688 C 520 672 610 688 740 664 L 740 900 L 0 900 Z"
        fill="#081713"
        opacity={0.72}
      />
      <path
        d="M 0 702 C 130 678 260 708 400 688 C 520 672 610 688 740 664"
        fill="none"
        stroke="#4f8876"
        strokeWidth={2.2}
        opacity={0.2}
      />
      <path
        d="M 0 760 C 160 738 300 764 460 748 C 580 736 680 752 800 736 L 800 900 L 0 900 Z"
        fill="#040c0a"
        opacity={0.82}
      />
      <path
        d="M 0 790 C 180 766 360 792 540 774 C 660 762 760 778 860 766 L 860 900 L 0 900 Z"
        fill={`url(#${id('mist')})`}
        opacity={0.45}
      />
      {/* 左下方抽象金线水纹（极淡，呼应漆器错金） */}
      <g fill="none" stroke={`url(#${id('gold')})`} strokeLinecap="round">
        <path d="M 96 822 C 176 806 256 822 336 810 C 400 800 448 810 500 802" strokeWidth={2} opacity={0.14} />
        <path d="M 140 846 C 214 832 282 846 352 836 C 408 828 452 836 492 830" strokeWidth={1.6} opacity={0.1} />
        <path d="M 540 802 C 588 790 628 800 668 792" strokeWidth={1.6} opacity={0.12} />
      </g>

      {/* 前景底部压暗 */}
      <rect x={0} y={700} width={1600} height={200} fill={`url(#${id('bottomDark')})`} />

      {/* 飘散余烬 */}
      <g>
        {EMBERS.map((e, i) => (
          <g key={i}>
            {e.streak && (
              <line x1={e.x} y1={e.y} x2={e.x - 16} y2={e.y + 10} stroke={e.warm ? P.goldLight : P.cinnabarLight} strokeWidth={Math.max(1.2, e.r * 0.5)} strokeLinecap="round" opacity={e.o * 0.6} />
            )}
            <circle cx={e.x} cy={e.y} r={e.r * 3.2} fill={e.warm ? P.goldLight : P.cinnabarLight} opacity={e.o * 0.14} />
            <circle cx={e.x} cy={e.y} r={e.r} fill={e.warm ? P.goldLight : P.cinnabarLight} opacity={e.o} />
          </g>
        ))}
      </g>

      {/* 左侧压暗，保证标题可读 */}
      <rect x={0} y={0} width={940} height={900} fill={`url(#${id('leftDark')})`} />
      {/* 暗角与纸墨颗粒 */}
      <rect width={1600} height={900} fill={`url(#${id('vignette')})`} />
      <rect width={1600} height={900} filter={`url(#${id('noise')})`} opacity={0.12} style={{ mixBlendMode: 'overlay' }} />
    </svg>
  );
}

export default HeroArt;
