import { useCallback, useMemo } from 'react';
import type { ReactElement } from 'react';
import { playSound } from '../audio';
import { CARD_MAP } from '../game/cards';
import { FACTION_INFO, FACTION_ORDER } from '../game/decks';
import type { DeckFaction, DeckPreset } from '../game/decks';
import type { Difficulty, Faction } from '../game/types';
import type { AISettings } from '../storage';
import { CardView } from './CardView';
import '../styles/prep.css';

export interface PrepScreenProps {
  decks: DeckPreset[]; // presets + custom decks
  activeDeckId: string;
  onSelectDeck: (id: string) => void;
  aiSettings: AISettings;
  onChangeDifficulty: (difficulty: Difficulty) => void;
  onChangeMode: (mode: 'local' | 'llm') => void;
  onOpenSettings: () => void;
  onDeckBuilder: () => void;
  onStart: () => void;
  onBack: () => void;
}

interface DifficultyOption {
  value: Difficulty;
  name: string;
  desc: string;
  rank: number;
}

const DIFFICULTY_OPTIONS: readonly DifficultyOption[] = [
  { value: 'easy', name: '新兵', desc: '初出茅庐，偶有失误', rank: 1 },
  { value: 'normal', name: '宿将', desc: '稳扎稳打，懂得加注', rank: 2 },
  { value: 'hard', name: '军神', desc: '算无遗策，善用彩头', rank: 3 },
];

const TONE_BY_FACTION: Record<DeckFaction, 'wei' | 'shu' | 'wu' | 'qun' | 'mixed'> = {
  wei: 'wei',
  shu: 'shu',
  wu: 'wu',
  qun: 'qun',
  mixed: 'mixed',
};

function deckSeal(faction: DeckFaction): { glyph: string; tone: 'wei' | 'shu' | 'wu' | 'qun' | 'mixed'; eyebrow: string } {
  if (faction === 'mixed') return { glyph: '合', tone: 'mixed', eyebrow: '诸势力合编' };
  const info = FACTION_INFO[faction];
  return { glyph: info.seal, tone: TONE_BY_FACTION[faction], eyebrow: `${info.name}势力` };
}

function usableCards(cardIds: string[]): string[] {
  if (!Array.isArray(cardIds)) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const id of cardIds) {
    const def = CARD_MAP[id];
    if (!def || def.token || seen.has(id)) continue;
    seen.add(id);
    out.push(id);
  }
  return out;
}

function costCurveOf(cardIds: string[]): { counts: number[]; maxCount: number; avg: string } {
  const counts = [0, 0, 0, 0, 0, 0, 0];
  let totalCost = 0;
  let total = 0;
  for (const id of cardIds) {
    const def = CARD_MAP[id];
    if (!def || def.token || def.cost < 0 || def.cost > 6) continue;
    counts[def.cost] += 1;
    totalCost += def.cost;
    total += 1;
  }
  return {
    counts,
    maxCount: Math.max(1, ...counts),
    avg: total > 0 ? (totalCost / total).toFixed(2) : '—',
  };
}

function deckFactions(cardIds: string[]): Faction[] {
  const present = new Set<Faction>();
  for (const id of cardIds) {
    const def = CARD_MAP[id];
    if (def && !def.token) present.add(def.faction);
  }
  return FACTION_ORDER.filter((f) => present.has(f));
}

export function PrepScreen({
  decks,
  activeDeckId,
  onSelectDeck,
  aiSettings,
  onChangeDifficulty,
  onChangeMode,
  onOpenSettings,
  onDeckBuilder,
  onStart,
  onBack,
}: PrepScreenProps): ReactElement {
  const activeDeck = decks.find((deck) => deck.id === activeDeckId) ?? decks[0];
  const activeCards = useMemo(() => usableCards(activeDeck.cards), [activeDeck.cards]);
  const curve = useMemo(() => costCurveOf(activeCards), [activeCards]);
  const curveDesc = useMemo(() => {
    const bars = curve.counts.map((count, cost) => `${cost} 费 ${count} 张`).join('，');
    return `军令曲线：${bars}；均费 ${curve.avg}，共 ${activeCards.length} 名武将。`;
  }, [curve, activeCards.length]);

  const seal = deckSeal(activeDeck.faction);
  const difficulty = DIFFICULTY_OPTIONS.find((opt) => opt.value === aiSettings.difficulty) ?? DIFFICULTY_OPTIONS[1];
  const llm = aiSettings.llm;
  const llmModel = llm.model.trim();
  const llmBaseUrl = llm.baseUrl.trim();
  const llmReady = llmModel.length > 0 && llmBaseUrl.length > 0;

  const handleBack = useCallback(() => {
    playSound('click');
    onBack();
  }, [onBack]);

  const handleSelectDeck = useCallback(
    (id: string) => {
      if (id === activeDeck.id) return;
      playSound('select');
      onSelectDeck(id);
    },
    [activeDeck.id, onSelectDeck],
  );

  const handleDeckBuilder = useCallback(() => {
    playSound('click');
    onDeckBuilder();
  }, [onDeckBuilder]);

  const handleDifficulty = useCallback(
    (value: Difficulty) => {
      if (value === aiSettings.difficulty) return;
      playSound('click');
      onChangeDifficulty(value);
    },
    [aiSettings.difficulty, onChangeDifficulty],
  );

  const handleMode = useCallback(
    (value: 'local' | 'llm') => {
      if (value === aiSettings.mode) return;
      playSound('click');
      onChangeMode(value);
    },
    [aiSettings.mode, onChangeMode],
  );

  const handleSettings = useCallback(() => {
    playSound('click');
    onOpenSettings();
  }, [onOpenSettings]);

  const handleStart = useCallback(() => {
    playSound('click');
    onStart();
  }, [onStart]);

  return (
    <main className="prep" aria-label="点将台">
      <div className="prep__bg" aria-hidden="true">
        <svg className="prep__ink" viewBox="0 0 1440 420" preserveAspectRatio="xMidYMax slice" focusable="false">
          <path
            d="M0 296 C 150 252 262 292 402 268 C 540 244 640 186 760 214 C 880 242 966 158 1104 176 C 1228 192 1324 138 1440 156 L 1440 420 L 0 420 Z"
            fill="rgba(19, 37, 33, 0.55)"
          />
          <path
            d="M0 330 C 180 300 340 332 520 302 C 700 272 820 302 980 272 C 1140 242 1280 282 1440 252 L 1440 420 L 0 420 Z"
            fill="rgba(5, 11, 9, 0.72)"
          />
          <g fill="none" stroke="rgba(201, 162, 90, 0.16)" strokeWidth="1.4" strokeLinecap="round">
            <path d="M0 296 C 150 252 262 292 402 268 C 540 244 640 186 760 214 C 880 242 966 158 1104 176 C 1228 192 1324 138 1440 156" />
            <path d="M420 330 C 560 300 680 322 800 300 C 930 276 1040 300 1180 278" opacity="0.7" />
            <path d="M120 370 C 300 350 480 366 660 348 C 840 330 1040 352 1320 330" opacity="0.5" />
          </g>
        </svg>
      </div>

      <header className="prep__top">
        <button type="button" className="prep__back" onClick={handleBack}>
          <span className="prep__back-arrow" aria-hidden="true">
            ←
          </span>
          <span>返回大厅</span>
        </button>
        <span className="prep__top-div" aria-hidden="true" />
        <div className="prep__heading">
          <span className="seal seal--sm prep__heading-seal" aria-hidden="true">
            将
          </span>
          <div className="prep__heading-text">
            <h1 className="prep__title">点将台</h1>
            <p className="prep__subtitle">定牌组 · 择对手 · 出征</p>
          </div>
        </div>
        <div className="prep__top-right" aria-hidden="true">
          <span className="prep__top-rule" />
          <span className="prep__top-note">PVE 单机 · 六回合定胜负</span>
          <span className="prep__top-rule" />
        </div>
      </header>

      <div className="prep__grid">
        {/* 左：牌组选择 */}
        <section className="prep-panel prep__decks" aria-labelledby="prep-decks-title">
          <header className="prep-panel__head">
            <span className="prep-panel__numeral" aria-hidden="true">
              壹
            </span>
            <h2 id="prep-decks-title" className="prep-panel__title">
              牌组选择
            </h2>
            <span className="prep-panel__meta">
              共 <span className="num">{decks.length}</span> 套
            </span>
          </header>

          <div className="prep__deck-list" role="group" aria-labelledby="prep-decks-title">
            {decks.map((deck) => {
              const active = deck.id === activeDeck.id;
              const itemSeal = deckSeal(deck.faction);
              const pips = deckFactions(deck.cards);
              return (
                <button
                  key={deck.id}
                  type="button"
                  className={`prep-deck${active ? ' is-active' : ''}`}
                  onClick={() => handleSelectDeck(deck.id)}
                  aria-pressed={active}
                >
                  <span className={`prep-seal prep-seal--${itemSeal.tone}`} aria-hidden="true">
                    {itemSeal.glyph}
                  </span>
                  <span className="prep-deck__body">
                    <span className="prep-deck__name-row">
                      <span className="prep-deck__name">{deck.name}</span>
                      {deck.preset ? null : (
                        <span className="prep-deck__tag" title="自拟牌组">
                          自拟
                        </span>
                      )}
                    </span>
                    <span className="prep-deck__tagline">{deck.tagline}</span>
                  </span>
                  <span className="prep-deck__side">
                    <span className="prep-deck__count">
                      <span className="num">{deck.cards.length}</span> 将
                    </span>
                    {active ? (
                      <span className="prep-deck__picked" aria-hidden="true">
                        已选
                      </span>
                    ) : (
                      <span className="prep-deck__pips" aria-hidden="true" title={pips.map((f) => FACTION_INFO[f].name).join(' · ')}>
                        {pips.map((f) => (
                          <i key={f} className={`prep-deck__pip prep-deck__pip--${f}`} />
                        ))}
                      </span>
                    )}
                  </span>
                </button>
              );
            })}
          </div>

          <button type="button" className="prep__build" onClick={handleDeckBuilder}>
            <span className="prep__build-plus" aria-hidden="true">
              ＋
            </span>
            <span className="prep__build-text">
              <span className="prep__build-title">编组武将</span>
              <span className="prep__build-sub">自拟十二将，另辟蹊径</span>
            </span>
            <span className="prep__build-arrow" aria-hidden="true">
              →
            </span>
          </button>
        </section>

        {/* 中：牌组详情 */}
        <section className="prep-panel prep__detail" aria-labelledby="prep-detail-title">
          <div className="prep-detail__scroll">
            <header className="prep-detail__head">
              <div className="prep-detail__titles">
                <p className="prep-detail__eyebrow">
                  <span className={`prep-detail__dot prep-detail__dot--${seal.tone}`} aria-hidden="true" />
                  <span>{seal.eyebrow}</span>
                  <span className="prep-detail__eyebrow-sep" aria-hidden="true">
                    ·
                  </span>
                  <span>{activeDeck.preset ? '预组牌阵' : '自拟牌阵'}</span>
                </p>
                <h2 id="prep-detail-title" className="prep-detail__name">
                  {activeDeck.name}
                </h2>
                <p className="prep-detail__tagline">「{activeDeck.tagline}」</p>
              </div>
              <span className={`prep-seal prep-detail__crest prep-seal--${seal.tone}`} aria-hidden="true">
                {seal.glyph}
              </span>
            </header>

            <p className="prep-detail__desc">{activeDeck.description}</p>

            <div className="prep-curve" role="img" aria-label={curveDesc}>
              <div className="prep-curve__caption">
                <span className="prep-curve__label">军令曲线</span>
                <span className="prep-curve__avg">
                  均费 <span className="num">{curve.avg}</span>
                </span>
              </div>
              <div className="prep-curve__bars" aria-hidden="true">
                {curve.counts.map((count, cost) => (
                  <div className="prep-curve__col" key={cost} title={`${cost} 费 · ${count} 张`}>
                    <span className={`prep-curve__count num${count > 0 ? '' : ' is-zero'}`}>{count > 0 ? count : '·'}</span>
                    <span className="prep-curve__track">
                      <span
                        className="prep-curve__fill"
                        style={{ height: count > 0 ? `${Math.max(18, Math.round((count / curve.maxCount) * 100))}%` : '0%' }}
                      />
                    </span>
                    <span className="prep-curve__cost num">{cost}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="prep-detail__cards" key={activeDeck.id} role="group" aria-label={`${activeDeck.name} 牌组武将`}>
              {activeCards.map((id, index) => (
                <div className="prep-detail__card" key={id} style={{ animationDelay: `${index * 22}ms` }}>
                  <CardView defId={id} mode="mini" />
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 右：对局设置 */}
        <aside className="prep-panel prep__config" aria-labelledby="prep-config-title">
          <header className="prep-panel__head">
            <span className="prep-panel__numeral" aria-hidden="true">
              叁
            </span>
            <h2 id="prep-config-title" className="prep-panel__title">
              对局设置
            </h2>
            <span className="prep-panel__meta">择敌手</span>
          </header>

          <div className="prep-config__body">
            <section className="prep-config__section" aria-labelledby="prep-diff-label">
              <div className="prep-config__label-row">
                <h3 id="prep-diff-label" className="prep-config__label">
                  对手强度
                </h3>
                <span className="prep-config__aside">
                  当前 · <b>{difficulty.name}</b>
                </span>
              </div>
              <div className="prep-diffs" role="group" aria-labelledby="prep-diff-label">
                {DIFFICULTY_OPTIONS.map((opt) => {
                  const on = aiSettings.difficulty === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      className={`prep-diff prep-diff--${opt.value}${on ? ' is-active' : ''}`}
                      aria-pressed={on}
                      onClick={() => handleDifficulty(opt.value)}
                    >
                      <span className="prep-diff__rank" aria-hidden="true">
                        {[1, 2, 3].map((step) => (
                          <i key={step} className={step <= opt.rank ? 'is-on' : ''} />
                        ))}
                      </span>
                      <span className="prep-diff__main">
                        <span className="prep-diff__name">{opt.name}</span>
                        <span className="prep-diff__desc">{opt.desc}</span>
                      </span>
                      <span className="prep-diff__slot" aria-hidden="true">
                        {on ? <span className="prep-diff__picked">已选</span> : null}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            <section className="prep-config__section" aria-labelledby="prep-mode-label">
              <div className="prep-config__label-row">
                <h3 id="prep-mode-label" className="prep-config__label">
                  军师模式
                </h3>
                <button type="button" className="prep-config__link" onClick={handleSettings}>
                  军师设置 <span aria-hidden="true">→</span>
                </button>
              </div>
              <div className="prep-modes" role="group" aria-labelledby="prep-mode-label">
                <button
                  type="button"
                  className={`prep-mode${aiSettings.mode === 'local' ? ' is-active' : ''}`}
                  aria-pressed={aiSettings.mode === 'local'}
                  onClick={() => handleMode('local')}
                >
                  <span className="prep-mode__top">
                    <span className="prep-mode__glyph" aria-hidden="true">
                      本
                    </span>
                    <span className="prep-mode__name">本地军师</span>
                    {aiSettings.mode === 'local' ? (
                      <span className="prep-mode__check" aria-hidden="true">
                        ✓
                      </span>
                    ) : null}
                  </span>
                  <span className="prep-mode__desc">内置启发式，无需联网</span>
                </button>
                <button
                  type="button"
                  className={`prep-mode${aiSettings.mode === 'llm' ? ' is-active' : ''}`}
                  aria-pressed={aiSettings.mode === 'llm'}
                  onClick={() => handleMode('llm')}
                >
                  <span className="prep-mode__top">
                    <span className="prep-mode__glyph prep-mode__glyph--llm" aria-hidden="true">
                      谋
                    </span>
                    <span className="prep-mode__name">大模型军师</span>
                    {aiSettings.mode === 'llm' ? (
                      <span className="prep-mode__check" aria-hidden="true">
                        ✓
                      </span>
                    ) : null}
                  </span>
                  <span className="prep-mode__desc">
                    接入 OpenAI 兼容模型，
                    <br />
                    更善谋略
                  </span>
                </button>
              </div>

              {aiSettings.mode === 'llm' ? (
                <div className={`prep-llm${llmReady ? ' is-ready' : ' is-warn'}`} role="status">
                  <span className="prep-llm__dot" aria-hidden="true" />
                  <span className="prep-llm__text" title={llmReady ? `${llmBaseUrl} · ${llmModel}` : undefined}>
                    {llmReady ? (
                      <>
                        已配置：<strong>{llmModel}</strong>
                      </>
                    ) : (
                      <>尚未配置模型，开战后将回退本地军师</>
                    )}
                  </span>
                  <button type="button" className="prep-llm__btn" onClick={handleSettings}>
                    {llmReady ? '修改设置' : '前往设置'}
                  </button>
                </div>
              ) : null}
            </section>

            <div className="prep-config__ornament" aria-hidden="true">
              <span className="prep-config__ornament-line" />
              <span className="prep-config__ornament-seal">令</span>
              <span className="prep-config__ornament-text">运筹帷幄 · 逐鹿中原</span>
              <span className="prep-config__ornament-line" />
            </div>
          </div>

          <footer className="prep-config__foot">
            <button type="button" className="btn btn--primary prep__start" onClick={handleStart}>
              <span className="prep__start-label">出 征</span>
              <span className="prep__start-arrow" aria-hidden="true">
                →
              </span>
            </button>
            <p className="prep__start-note">
              {difficulty.name} · 六回合 · 三处战场 · 十二将
            </p>
          </footer>
        </aside>
      </div>
    </main>
  );
}

export default PrepScreen;
