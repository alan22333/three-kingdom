import { useEffect, useMemo, useRef, useState } from 'react';
import type { ReactElement } from 'react';
import { playSound } from '../audio';
import { CARD_LIST, CARD_MAP } from '../game/cards';
import { FACTION_INFO, FACTION_ORDER, PRESET_DECKS } from '../game/decks';
import type { DeckPreset } from '../game/decks';
import type { CardDef, Faction } from '../game/types';
import { CardView } from './CardView';
import '../styles/prep.css';

export interface DeckDraftInput {
  id?: string;
  name: string;
  cards: string[];
}

export interface DeckBuilderProps {
  decks: DeckPreset[];
  activeDeckId: string;
  onSave: (input: DeckDraftInput) => void; // App creates/updates a custom deck & makes it active
  onBack: () => void;
}

const MAX_CARDS = 12;
const COST_OPTIONS = [0, 1, 2, 3, 4, 5, 6] as const;
const ORDINALS = ['一', '二', '三', '四', '五', '六', '七', '八', '九', '十', '十一', '十二'] as const;

interface ToastState {
  id: number;
  text: string;
  tone: 'ok' | 'warn';
}

function sanitizeDraft(cardIds: string[]): string[] {
  const out: string[] = [];
  for (const id of cardIds) {
    const def = CARD_MAP[id];
    if (!def || def.token || out.includes(id) || out.length >= MAX_CARDS) continue;
    out.push(id);
  }
  return out;
}

function costCurve(cardIds: string[]): { counts: number[]; maxCount: number; avg: string } {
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

export function DeckBuilder({ decks, activeDeckId, onSave, onBack }: DeckBuilderProps): ReactElement {
  const initialDeck = decks.find((deck) => deck.id === activeDeckId) ?? decks[0] ?? PRESET_DECKS[0];

  const [cards, setCards] = useState<string[]>(() => sanitizeDraft(initialDeck?.cards ?? []));
  const [name, setName] = useState<string>(() => initialDeck?.name ?? '未命名牌组');
  const [editingCustomId, setEditingCustomId] = useState<string | undefined>(() =>
    initialDeck && initialDeck.preset === false ? initialDeck.id : undefined,
  );

  const [factionFilter, setFactionFilter] = useState<'all' | Faction>('all');
  const [costFilter, setCostFilter] = useState<'all' | number>('all');
  const [search, setSearch] = useState('');
  const [hoverCardId, setHoverCardId] = useState<string | null>(null);

  const [toast, setToast] = useState<ToastState | null>(null);
  const toastTimer = useRef<number | null>(null);
  const toastSeq = useRef(0);

  useEffect(
    () => () => {
      if (toastTimer.current !== null) window.clearTimeout(toastTimer.current);
    },
    [],
  );

  const showToast = (text: string, tone: ToastState['tone'] = 'ok') => {
    if (toastTimer.current !== null) window.clearTimeout(toastTimer.current);
    toastSeq.current += 1;
    setToast({ id: toastSeq.current, text, tone });
    toastTimer.current = window.setTimeout(() => {
      setToast(null);
      toastTimer.current = null;
    }, 2800);
  };

  const draftSet = useMemo(() => new Set(cards), [cards]);
  const isFull = cards.length === MAX_CARDS;
  const draftCurve = useMemo(() => costCurve(cards), [cards]);
  const draftCurveLabel = useMemo(() => {
    const bars = draftCurve.counts.map((count, cost) => `${cost} 费 ${count} 张`).join('，');
    return `当前牌组军令曲线：${bars}；均费 ${draftCurve.avg}，已选 ${cards.length} 名武将。`;
  }, [draftCurve, cards.length]);

  const query = search.trim().toLowerCase();
  const hasFilter = factionFilter !== 'all' || costFilter !== 'all' || query.length > 0;

  const visibleCards = useMemo(
    () =>
      CARD_LIST.filter((def) => {
        if (factionFilter !== 'all' && def.faction !== factionFilter) return false;
        if (costFilter !== 'all' && def.cost !== costFilter) return false;
        if (query.length > 0) {
          const haystack = `${def.name} ${def.title} ${def.text}`.toLowerCase();
          if (!haystack.includes(query)) return false;
        }
        return true;
      }),
    [factionFilter, costFilter, query],
  );

  const previewDef: CardDef | null = hoverCardId ? CARD_MAP[hoverCardId] ?? null : null;

  const isPresetLoaded = (preset: DeckPreset): boolean =>
    editingCustomId === undefined &&
    cards.length === preset.cards.length &&
    cards.every((id, index) => id === preset.cards[index]);

  const handleBack = () => {
    playSound('click');
    onBack();
  };

  const handleLoadPreset = (preset: DeckPreset) => {
    setCards(sanitizeDraft(preset.cards));
    setName(`${preset.name}·改`.slice(0, 16));
    setEditingCustomId(undefined);
    setHoverCardId(null);
    playSound('select');
  };

  const handleClear = () => {
    if (cards.length === 0) return;
    setCards([]);
    playSound('click');
  };

  const handleToggleCard = (def: CardDef) => {
    if (draftSet.has(def.id)) {
      setCards((prev) => prev.filter((id) => id !== def.id));
      playSound('click');
      return;
    }
    if (cards.length >= MAX_CARDS) {
      playSound('click');
      showToast('牌组已满（12 张），先移除一名武将', 'warn');
      return;
    }
    setCards((prev) => (prev.length >= MAX_CARDS || prev.includes(def.id) ? prev : [...prev, def.id]));
    playSound('select');
  };

  const handleRemove = (defId: string) => {
    setCards((prev) => prev.filter((id) => id !== defId));
    playSound('click');
  };

  const handleSave = () => {
    if (!isFull) return;
    const finalName = (name.trim() || '未命名牌组').slice(0, 16);
    if (finalName !== name) setName(finalName);
    const payload: DeckDraftInput = { id: editingCustomId, name: finalName, cards: [...cards] };
    onSave(payload);
    showToast('已保存并设为当前牌组', 'ok');
    playSound('stamp');
  };

  const handleFaction = (value: 'all' | Faction) => {
    if (value === factionFilter) return;
    playSound('click');
    setFactionFilter(value);
    setHoverCardId(null);
  };

  const handleCost = (value: 'all' | number) => {
    if (value === costFilter) return;
    playSound('click');
    setCostFilter(value);
    setHoverCardId(null);
  };

  const resetFilters = () => {
    playSound('click');
    setFactionFilter('all');
    setCostFilter('all');
    setSearch('');
    setHoverCardId(null);
  };

  return (
    <main className="deck" aria-label="编组武将">
      <div className="deck__bg" aria-hidden="true" />

      <header className="deck__top">
        <button type="button" className="deck__back" onClick={handleBack}>
          <span className="deck__back-arrow" aria-hidden="true">
            ←
          </span>
          <span>返回点将台</span>
        </button>
        <span className="deck__top-div" aria-hidden="true" />
        <div className="deck__heading">
          <span className="seal seal--sm deck__heading-seal" aria-hidden="true">
            编
          </span>
          <h1 className="deck__title">编组武将</h1>
          <span className="deck__heading-dot" aria-hidden="true">
            ·
          </span>
          <p className="deck__subtitle">自拟十二将，成一家之阵</p>
        </div>
        <div className="deck__top-right" aria-hidden="true">
          <span className="deck__top-rule" />
          <span>十二员 · 同名限一</span>
          <span className="deck__top-rule" />
        </div>
      </header>

      <div className="deck__main">
        {/* 左：当前牌组 */}
        <aside className="deck-panel deck__edit" aria-labelledby="deck-edit-title">
          <div className="deck__edit-scroll">
            <header className="deck__edit-head">
              <div className="deck__edit-heading">
                <p className="deck__eyebrow">
                  <span className="deck__numeral" aria-hidden="true">
                    壹
                  </span>
                  <span id="deck-edit-title">当前牌组</span>
                </p>
                <p className="deck__edit-kind">
                  {editingCustomId ? '自拟牌组 · 保存即覆盖' : '预组牌阵 · 存为自拟牌组'}
                </p>
              </div>
              <div className={`deck__count${isFull ? ' is-full' : ''}`} aria-label={`已选 ${cards.length} 名武将，共 12 名`}>
                <span className="deck__count-row">
                  <span className="deck__count-num num">{String(cards.length).padStart(2, '0')}</span>
                  <span className="deck__count-den num">/ 12</span>
                </span>
                <span className="deck__count-label">已选武将</span>
              </div>
            </header>

            <label className="deck__name" htmlFor="deck-name-input">
              <span className="deck__name-label">
                <span>牌组名号</span>
                <span className="deck__name-hint">最多 16 字</span>
              </span>
              <input
                id="deck-name-input"
                className="input deck__name-input"
                type="text"
                value={name}
                maxLength={16}
                placeholder="为牌组取个名号"
                autoComplete="off"
                spellCheck={false}
                onChange={(event) => setName(event.target.value)}
              />
            </label>

            <div className="deck__templates">
              <div className="deck__templates-head">
                <span className="deck__label">载入预组</span>
                <button type="button" className="deck__clear" onClick={handleClear} disabled={cards.length === 0}>
                  清空
                </button>
              </div>
              <div className="deck__chips" role="group" aria-label="载入预组牌阵">
                {PRESET_DECKS.map((preset) => {
                  const on = isPresetLoaded(preset);
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      className={`deck-chip${on ? ' is-on' : ''}`}
                      aria-pressed={on}
                      onClick={() => handleLoadPreset(preset)}
                      title={`载入「${preset.name}」的十二员武将`}
                    >
                      {preset.name}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="deck__curve" role="img" aria-label={draftCurveLabel}>
              <span className="deck__label">军令曲线</span>
              <div className="deck__curve-bars" aria-hidden="true">
                {draftCurve.counts.map((count, cost) => (
                  <div className="deck__curve-col" key={cost} title={`${cost} 费 · ${count} 张`}>
                    <span className="deck__curve-track">
                      <span
                        className="deck__curve-fill"
                        style={{ height: count > 0 ? `${Math.max(16, Math.round((count / draftCurve.maxCount) * 100))}%` : '0%' }}
                      />
                    </span>
                    <span className="deck__curve-cost num">{cost}</span>
                  </div>
                ))}
              </div>
              <span className="deck__curve-avg">
                均费 <span className="num">{draftCurve.avg}</span>
              </span>
            </div>

            <div className="deck__slots" role="group" aria-label={`当前牌组，共 ${cards.length} 名武将`}>
              {Array.from({ length: MAX_CARDS }, (_, index) => {
                const id = cards[index];
                const def = id ? CARD_MAP[id] : undefined;
                if (!id || !def) {
                  return (
                    <div className="deck__slot deck__slot--empty" key={`empty-${index}`} aria-hidden="true">
                      <span className="deck__slot-index">{ORDINALS[index]}</span>
                    </div>
                  );
                }
                return (
                  <button
                    key={id}
                    type="button"
                    className="deck__slot deck__slot--filled"
                    onClick={() => handleRemove(id)}
                    onMouseEnter={() => setHoverCardId(id)}
                    onMouseLeave={() => setHoverCardId((cur) => (cur === id ? null : cur))}
                    onFocus={() => setHoverCardId(id)}
                    onBlur={() => setHoverCardId((cur) => (cur === id ? null : cur))}
                    aria-label={`移除 ${def.name}`}
                    title={`撤下 ${def.name}`}
                  >
                    <CardView defId={id} mode="mini" />
                    <span className="deck__slot-veil" aria-hidden="true">
                      撤下
                    </span>
                  </button>
                );
              })}
            </div>

            <div className={`deck__preview${previewDef ? ' is-filled' : ''}`}>
              {previewDef ? (
                <>
                  <div className="deck__preview-head">
                    <span className={`prep-seal deck__preview-seal prep-seal--${previewDef.faction}`} aria-hidden="true">
                      {FACTION_INFO[previewDef.faction].seal}
                    </span>
                    <p className="deck__preview-id">
                      <span className="deck__preview-name">{previewDef.name}</span>
                      <span className="deck__preview-title"> · {previewDef.title}</span>
                    </p>
                    <span className="deck__preview-meta">
                      <span className="num">{previewDef.cost}</span> 费 · <span className="num">{previewDef.power}</span> 战力
                    </span>
                    {draftSet.has(previewDef.id) ? (
                      <span className="deck__preview-in" aria-hidden="true">
                        已入阵
                      </span>
                    ) : null}
                  </div>
                  <p className="deck__preview-text">{previewDef.text}</p>
                  <p className="deck__preview-flavor">「{previewDef.flavor}」</p>
                </>
              ) : (
                <div className="deck__preview-empty">
                  <span className="deck__preview-empty-seal" aria-hidden="true">
                    鉴
                  </span>
                  <span className="deck__preview-empty-text">
                    <span className="deck__preview-empty-title">悬停查看武将详情</span>
                    <span className="deck__preview-empty-sub">于右侧名册移步或聚焦武将，此处展示技能与典故</span>
                  </span>
                </div>
              )}
            </div>
          </div>

          <footer className="deck__edit-foot">
            <p className={`deck__valid${isFull ? ' is-ok' : ''}`} role="status">
              <span className="deck__valid-mark" aria-hidden="true">
                {isFull ? '成' : '待'}
              </span>
              <span>{isFull ? '十二将齐备，可保存编组' : `还需 ${MAX_CARDS - cards.length} 名武将`}</span>
            </p>
            <div className="deck__actions">
              <button type="button" className="btn btn--primary deck__save" onClick={handleSave} disabled={!isFull}>
                保存牌组
              </button>
              <button type="button" className="btn btn--ghost deck__back-btn" onClick={handleBack}>
                返回点将台
              </button>
            </div>
          </footer>
        </aside>

        {/* 右：武将名册 */}
        <section className="deck-panel deck__roster" aria-labelledby="deck-roster-title">
          <header className="deck__roster-head">
            <div className="deck__roster-titlerow">
              <span className="deck__numeral" aria-hidden="true">
                贰
              </span>
              <h2 id="deck-roster-title" className="deck__roster-title">
                武将名册
              </h2>
              <span className="deck__roster-count">
                <span className="num">{CARD_LIST.length}</span> 名武将
                <span className="deck__roster-dot" aria-hidden="true">
                  ·
                </span>
                已选 <span className={`num deck__roster-picked${isFull ? ' is-full' : ''}`}>{cards.length}</span>
                {hasFilter ? (
                  <span className="deck__roster-filtered">
                    （当前 <span className="num">{visibleCards.length}</span> 名）
                  </span>
                ) : null}
              </span>
              <span className="deck__roster-hint" aria-hidden="true">
                点选入阵 · 再点撤下
              </span>
            </div>

            <div className="deck__filters">
              <div className="deck__filter-group" role="group" aria-label="按势力筛选">
                <button
                  type="button"
                  className={`deck-filter${factionFilter === 'all' ? ' is-on' : ''}`}
                  aria-pressed={factionFilter === 'all'}
                  onClick={() => handleFaction('all')}
                >
                  全部
                </button>
                {FACTION_ORDER.map((faction) => (
                  <button
                    key={faction}
                    type="button"
                    className={`deck-filter deck-filter--faction${factionFilter === faction ? ' is-on' : ''}`}
                    aria-pressed={factionFilter === faction}
                    onClick={() => handleFaction(faction)}
                  >
                    <i className={`deck-filter__dot deck-filter__dot--${faction}`} aria-hidden="true" />
                    {FACTION_INFO[faction].name}
                  </button>
                ))}
              </div>

              <span className="deck__filter-div" aria-hidden="true" />

              <div className="deck__filter-group deck__filter-group--cost" role="group" aria-label="按费用筛选">
                <button
                  type="button"
                  className={`deck-filter deck-filter--cost${costFilter === 'all' ? ' is-on' : ''}`}
                  aria-pressed={costFilter === 'all'}
                  onClick={() => handleCost('all')}
                >
                  全部
                </button>
                {COST_OPTIONS.map((cost) => (
                  <button
                    key={cost}
                    type="button"
                    className={`deck-filter deck-filter--cost${costFilter === cost ? ' is-on' : ''}`}
                    aria-pressed={costFilter === cost}
                    onClick={() => handleCost(cost)}
                  >
                    <span className="num">{cost}</span>
                  </button>
                ))}
              </div>

              <label className="deck__search">
                <span className="sr-only">搜索武将名、称号或技能</span>
                <svg className="deck__search-icon" viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" focusable="false">
                  <circle cx="7" cy="7" r="4.4" fill="none" stroke="currentColor" strokeWidth="1.4" />
                  <path d="M10.4 10.4 14 14" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
                </svg>
                <input
                  type="text"
                  className="deck__search-input"
                  value={search}
                  placeholder="搜索武将 / 称号 / 技能"
                  autoComplete="off"
                  spellCheck={false}
                  onChange={(event) => setSearch(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === 'Escape' && search.length > 0) {
                      event.preventDefault();
                      setSearch('');
                    }
                  }}
                />
                {search.length > 0 ? (
                  <button
                    type="button"
                    className="deck__search-clear"
                    onClick={() => setSearch('')}
                    aria-label="清空搜索"
                    title="清空搜索"
                  >
                    ×
                  </button>
                ) : null}
              </label>
            </div>
          </header>

          {visibleCards.length > 0 ? (
            <div className="deck__grid" role="group" aria-label="武将列表">
              {visibleCards.map((def) => {
                const picked = draftSet.has(def.id);
                return (
                  <div
                    key={def.id}
                    className={`deck__cell${picked ? ' is-picked' : ''}`}
                    onMouseEnter={() => setHoverCardId(def.id)}
                    onMouseLeave={() => setHoverCardId((cur) => (cur === def.id ? null : cur))}
                    onFocus={() => setHoverCardId(def.id)}
                    onBlur={() => setHoverCardId((cur) => (cur === def.id ? null : cur))}
                  >
                    <CardView
                      defId={def.id}
                      mode="grid"
                      interactive
                      selected={picked}
                      dimmed={isFull && !picked}
                      onClick={() => handleToggleCard(def)}
                    />
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="deck__empty">
              <span className="deck__empty-seal" aria-hidden="true">
                空
              </span>
              <p className="deck__empty-title">未寻得匹配的武将</p>
              <p className="deck__empty-desc">换一个名号、势力或费用再试</p>
              <button type="button" className="btn btn--sm deck__empty-btn" onClick={resetFilters}>
                重置筛选
              </button>
            </div>
          )}
        </section>
      </div>

      <div className="deck__toast-region" role="status" aria-live="polite">
        {toast ? (
          <div key={toast.id} className={`deck__toast${toast.tone === 'warn' ? ' is-warn' : ''}`}>
            <span className="deck__toast-seal" aria-hidden="true">
              {toast.tone === 'warn' ? '戒' : '成'}
            </span>
            <span className="deck__toast-text">{toast.text}</span>
          </div>
        ) : null}
      </div>
    </main>
  );
}

export default DeckBuilder;
