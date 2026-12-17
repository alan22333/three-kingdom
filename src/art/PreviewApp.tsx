import { CardArt } from './CardArt';
import { LocationArt } from './LocationArt';
import { HeroArt } from './HeroArt';
import { CARD_LIST, TOKEN_LIST } from '../game/cards';
import { LOCATION_LIST } from '../game/locations';
import type { CardDef } from '../game/types';
import './preview.css';

interface Group {
  key: string;
  label: string;
  note: string;
  cards: CardDef[];
}

const GROUPS: Group[] = [
  { key: 'wei', label: '魏', note: 'steel blue · 11', cards: CARD_LIST.filter((c) => c.faction === 'wei') },
  { key: 'shu', label: '蜀', note: 'cinnabar · 12', cards: CARD_LIST.filter((c) => c.faction === 'shu') },
  { key: 'wu', label: '吴', note: 'jade · 10', cards: CARD_LIST.filter((c) => c.faction === 'wu') },
  { key: 'qun', label: '群', note: 'ochre bronze · 12', cards: CARD_LIST.filter((c) => c.faction === 'qun') },
  { key: 'token', label: '衍生', note: 'tokens · 5', cards: TOKEN_LIST },
];

const ALL_CARDS: CardDef[] = [...CARD_LIST, ...TOKEN_LIST];

function CardsView() {
  return (
    <div className="cards-page">
      <header className="page-head">
        <div>
          <p className="page-kicker">《三国：裂土》美术预览 · 01</p>
          <h1>武将卡面</h1>
        </div>
        <p className="page-meta">
          45 位武将 + 5 张衍生牌 · 汉代漆器 × 错金兵符 × 木刻版画人物志
          <br />
          大图 180×240 · 缩略 84×112 · viewBox 300×400 · 纯 SVG 确定性渲染
        </p>
      </header>

      {GROUPS.map((g) => (
        <section key={g.key} className={`faction-block faction-${g.key}`} data-faction={g.key}>
          <div className="faction-head">
            <span className="faction-glyph">{g.label}</span>
            <span className="faction-note">{g.note}</span>
            <span className="faction-rule" />
          </div>
          <div className="card-grid card-grid-lg">
            {g.cards.map((c) => (
              <figure key={c.id} className="card-item">
                <div className="card-lg" data-card-id={c.id}>
                  <CardArt defId={c.id} />
                </div>
                <figcaption>
                  <span className="cap-name">{c.name}</span>
                  <span className="cap-title">{c.title}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
      ))}

      <section className="thumbs-block" data-section="thumbs">
        <div className="faction-head">
          <span className="faction-glyph small">缩略</span>
          <span className="faction-note">全部 50 张 · 84×112（约等于局内小牌尺寸）</span>
          <span className="faction-rule" />
        </div>
        <div className="card-grid card-grid-sm">
          {ALL_CARDS.map((c) => (
            <div key={c.id} className="thumb-wrap" title={`${c.name}·${c.title}`}>
              <div className="card-sm">
                <CardArt defId={c.id} />
              </div>
              <span className="thumb-name">{c.name}</span>
            </div>
          ))}
          <div className="thumb-wrap" title="未知 id 兜底">
            <div className="card-sm">
              <CardArt defId="unknown_hero" />
            </div>
            <span className="thumb-name">未知 ID 兜底</span>
          </div>
        </div>
      </section>
    </div>
  );
}

function LocationsView() {
  return (
    <div className="locations-page">
      <header className="page-head">
        <div>
          <p className="page-kicker">《三国：裂土》美术预览 · 02</p>
          <h1>地点插画</h1>
        </div>
        <p className="page-meta">
          十二处战场 · viewBox 400×160 · xMidYMid slice
          <br />
          单体地标剪影 · 同一套漆器色板与金线语言
        </p>
      </header>
      <div className="loc-grid">
        {LOCATION_LIST.map((loc) => (
          <figure key={loc.id} className="loc-item">
            <div className="loc-art" data-location-id={loc.id}>
              <LocationArt locationId={loc.id} />
            </div>
            <figcaption>
              <span className="loc-name">
                {loc.region}
                <i>·</i>
                {loc.epithet}
              </span>
              <span className="loc-text">{loc.text}</span>
            </figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}

function HeroView() {
  return (
    <div className="hero-stage" data-section="hero">
      <HeroArt className="hero-art" />
      <div className="hero-shade" />
      <div className="hero-copy">
        <p className="hero-kicker">SNAP 规则 · 三国乱世 · 单机卡牌对战</p>
        <h1 className="hero-title">
          三国<span>：</span>裂土
        </h1>
        <p className="hero-sub">六回合　·　三处战场　·　十二武将</p>
        <p className="hero-desc">
          汉室倾颓，群雄并起。择一势力，招募名将，于三处战场调兵遣将——六回合之内，裂土封疆。
        </p>
        <div className="hero-cta">开始征战 <span>→</span></div>
        <p className="hero-foot">美术预览样张 · 实际界面排版由 UI 层决定</p>
      </div>
    </div>
  );
}

export function PreviewApp() {
  const view = new URLSearchParams(window.location.search).get('view') ?? 'all';

  if (view === 'cards') return <CardsView />;
  if (view === 'locations') return <LocationsView />;
  if (view === 'hero') return <HeroView />;

  return (
    <div className="preview-all">
      <CardsView />
      <LocationsView />
      <div className="hero-block">
        <div className="page-head">
          <div>
            <p className="page-kicker">《三国：裂土》美术预览 · 03</p>
            <h1>主视觉</h1>
          </div>
          <p className="page-meta">1440×900 · viewBox 1600×900 · 左侧留白压暗，右侧关城长幡与赤日</p>
        </div>
        <div className="hero-wrap">
          <HeroView />
        </div>
      </div>
    </div>
  );
}

export default PreviewApp;
