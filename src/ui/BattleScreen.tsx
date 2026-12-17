import { useCallback, useEffect, useMemo, useRef, useState, type DragEvent } from 'react';
import { playSound } from '../audio';
import { getCardDef } from '../game/cards';
import {
  applyAIPlan,
  canSnap,
  createGame,
  playCard,
  resolveTurn,
  retreat,
  snap,
} from '../game/engine';
import { planHeuristic } from '../game/ai/heuristic';
import { planWithLLM } from '../game/ai/llm';
import { planLocalAsync } from '../game/ai/local-planner';
import type { LLMSettings } from '../game/ai/types';
import {
  getCardCost,
  getLocationName,
  getPlayableLocations,
} from '../game/power';
import type { AIPlan, Difficulty, GameResult, GameState, RevealStep } from '../game/types';
import type { PlayerProfile } from '../storage';
import { CardBack, CardView } from './CardView';
import { LocationPanel } from './LocationPanel';
import { Modal } from './Modal';
import { ResultModal } from './ResultModal';

export interface BattleConfig {
  playerDeck: string[];
  enemyDeck: string[];
  playerDeckName: string;
  enemyDeckName: string;
  difficulty: Difficulty;
  aiMode: 'local' | 'llm';
  seed?: number;
}

export interface BattleScreenProps {
  config: BattleConfig;
  llm: LLMSettings;
  profile: PlayerProfile;
  onResult: (result: GameResult) => void;
  onExit: (target: 'home' | 'prep') => void;
  onOpenRules: () => void;
  onOpenSettings: () => void;
}

const DIFFICULTY_META: Record<Difficulty, { label: string; commander: string; style: string }> = {
  easy: {
    label: '新兵',
    commander: '校尉 · 淳于琼',
    style: '初出茅庐，出牌偶有疏漏，不会主动加注。',
  },
  normal: {
    label: '宿将',
    commander: '都督 · 曹仁',
    style: '稳扎稳打，懂得审时度势、加注与撤军。',
  },
  hard: {
    label: '军神',
    commander: '军师 · 诸葛亮',
    style: '算无遗策，善用武将联动、地点与终局彩头。',
  },
};

interface AIState {
  status: 'idle' | 'thinking' | 'ready';
  quote: string;
  reasoning?: string;
  source?: 'heuristic' | 'llm';
  error?: string;
  turn: number;
  fallback?: boolean;
}

interface AnimState {
  steps: RevealStep[];
  reveals: RevealStep[];
  index: number;
  finalState: GameState;
  turn: number;
}

interface ToastState {
  id: number;
  text: string;
  tone: 'info' | 'good' | 'warn';
}

interface ConfirmState {
  kind: 'retreat' | 'leave';
}

function randomSeed(): number {
  return Math.floor(Math.random() * 0x7ffffffe) + 1;
}

export function BattleScreen({
  config,
  llm,
  profile,
  onResult,
  onExit,
  onOpenRules,
  onOpenSettings,
}: BattleScreenProps) {
  const [state, setState] = useState<GameState>(() =>
    createGame({
      playerDeck: config.playerDeck,
      enemyDeck: config.enemyDeck,
      seed: config.seed ?? randomSeed(),
      playerDeckName: config.playerDeckName,
      enemyDeckName: config.enemyDeckName,
    }),
  );
  const [selectedUid, setSelectedUid] = useState<string | null>(null);
  const [anim, setAnim] = useState<AnimState | null>(null);
  const [ai, setAi] = useState<AIState>({ status: 'idle', quote: '', turn: 0 });
  const [resultOpen, setResultOpen] = useState(false);
  const [confirm, setConfirm] = useState<ConfirmState | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);

  const planRequestRef = useRef(0);
  const aiRequestRef = useRef<{ turn: number; gameId: number } | null>(null);
  const gameIdRef = useRef(0);
  const reportedRef = useRef(false);
  const logListRef = useRef<HTMLOListElement | null>(null);
  const llmRef = useRef(llm);
  llmRef.current = llm;

  const aiMeta = DIFFICULTY_META[config.difficulty];

  const displayState = anim
    ? anim.index < anim.reveals.length
      ? anim.reveals[anim.index].state
      : anim.finalState
    : state;
  const currentStep =
    anim && anim.index >= 0 && anim.index < anim.reveals.length ? anim.reveals[anim.index] : null;
  const result = state.result ?? displayState.result;
  const canAct = !anim && state.phase === 'planning' && !resultOpen;

  const playerHand = displayState.players.player.hand;
  const selectedCard = selectedUid ? playerHand.find((card) => card.uid === selectedUid) ?? null : null;
  const playableLocations = useMemo(() => {
    if (!selectedCard || anim || state.phase !== 'planning') return [];
    return getPlayableLocations(state, 'player', selectedCard.uid);
  }, [selectedCard, state, anim]);
  const hasPlayableCards = playerHand.some(
    (card) => getPlayableLocations(state, 'player', card.uid).length > 0,
  );
  const revealedIndexes = state.locations
    .map((loc, index) => (loc.revealed ? index : -1))
    .filter((index) => index >= 0);

  const showToast = useCallback((text: string, tone: ToastState['tone'] = 'info') => {
    setToast({ id: Date.now() + Math.random(), text, tone });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2800);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    const el = logListRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [displayState.log.length, anim?.index]);

  useEffect(() => {
    if (selectedUid && !state.players.player.hand.some((card) => card.uid === selectedUid)) {
      setSelectedUid(null);
    }
  }, [state, selectedUid]);

  const applyEnemyPlan = useCallback(
    (plan: AIPlan, fallback: boolean, error: string | undefined, turn: number, requestId: number) => {
      if (planRequestRef.current !== requestId) return;
      setState((prev) => {
        if (prev.phase !== 'planning' || prev.turn !== turn) return prev;
        if (prev.aiPlanAppliedTurn === prev.turn) return prev;
        const res = applyAIPlan(prev, plan, turn);
        return res.ok ? res.state : prev;
      });
      setAi({
        status: 'ready',
        quote: plan.quote,
        reasoning: plan.reasoning,
        source: fallback ? 'heuristic' : plan.source,
        error,
        turn,
        fallback,
      });
      if (fallback && error) showToast(error, 'warn');
    },
    [showToast],
  );

  // Ask the AI for its turn plan whenever a fresh planning phase begins.
  useEffect(() => {
    if (state.phase !== 'planning') return;
    if (state.aiPlanAppliedTurn === state.turn) return;
    const existing = aiRequestRef.current;
    if (existing && existing.turn === state.turn && existing.gameId === gameIdRef.current) return;

    aiRequestRef.current = { turn: state.turn, gameId: gameIdRef.current };
    const requestId = ++planRequestRef.current;
    const turn = state.turn;
    const snapshot = state;

    if (config.aiMode === 'llm') {
      setAi({ status: 'thinking', quote: '军师正俯瞰沙盘，推演此回合……', turn });
      void planWithLLM(snapshot, config.difficulty, { ...llmRef.current, enabled: true }, { fallback: planLocalAsync })
        .then((res) => applyEnemyPlan(res.plan, res.fallback, res.error, turn, requestId))
        .catch(() =>
          applyEnemyPlan(
            planHeuristic(snapshot, config.difficulty),
            true,
            '大模型调用失败，已切换本地军师',
            turn,
            requestId,
          ),
        );
    } else {
      setAi({ status: 'thinking', quote: '军师正俯瞰沙盘，推演此回合……', turn });
      void planLocalAsync(snapshot, config.difficulty).then((plan) =>
        applyEnemyPlan(plan, false, undefined, turn, requestId),
      );
    }
  }, [state, config.aiMode, config.difficulty, applyEnemyPlan]);

  // Reveal animation ticking through engine snapshots.
  useEffect(() => {
    if (!anim) return;
    if (anim.index < anim.reveals.length) playSound('flip');
    const last = anim.index >= anim.reveals.length - 1;
    const timer = window.setTimeout(
      () => {
        if (!last) {
          setAnim((prev) => (prev ? { ...prev, index: prev.index + 1 } : prev));
          return;
        }
        setAnim(null);
        setState(anim.finalState);
        setSelectedUid(null);
      },
      last ? 820 : 700,
    );
    return () => window.clearTimeout(timer);
  }, [anim]);

  // Report result and open the settlement curtain once the board settles.
  useEffect(() => {
    if (state.phase !== 'gameOver' || !state.result || anim) return;
    if (!reportedRef.current) {
      reportedRef.current = true;
      onResult(state.result);
      playSound(state.result.winner === 'player' ? 'win' : state.result.winner === 'enemy' ? 'lose' : 'click');
    }
    if (resultOpen) return;
    const timer = window.setTimeout(() => setResultOpen(true), 650);
    return () => window.clearTimeout(timer);
  }, [state.phase, state.result, anim, onResult, resultOpen]);

  const startNewGame = () => {
    planRequestRef.current += 1;
    gameIdRef.current += 1;
    aiRequestRef.current = null;
    reportedRef.current = false;
    setAnim(null);
    setSelectedUid(null);
    setResultOpen(false);
    setConfirm(null);
    setToast(null);
    setAi({ status: 'idle', quote: '', turn: 0 });
    setState(
      createGame({
        playerDeck: config.playerDeck,
        enemyDeck: config.enemyDeck,
        seed: config.seed !== undefined ? config.seed + gameIdRef.current : randomSeed(),
        playerDeckName: config.playerDeckName,
        enemyDeckName: config.enemyDeckName,
      }),
    );
  };

  const selectCard = (uid: string) => {
    if (!canAct) return;
    if (selectedUid === uid) {
      setSelectedUid(null);
      playSound('click');
      return;
    }
    setSelectedUid(uid);
    playSound('select');
    if (getPlayableLocations(state, 'player', uid).length === 0) {
      showToast('此牌暂无处可落：军令不足，或可用战场已满。', 'warn');
    } else {
      setToast(null);
    }
  };

  const playSelectedAt = (location: number, uidOverride?: string) => {
    if (!canAct) return;
    const uid = uidOverride ?? selectedUid;
    if (!uid) return;
    const card = state.players.player.hand.find((c) => c.uid === uid);
    const locationName = getLocationName(state, location);
    const res = playCard(state, 'player', uid, location);
    if (!res.ok) {
      showToast(res.reason ?? '无法在此落子', 'warn');
      playSound('click');
      return;
    }
    setState(res.state);
    setSelectedUid(null);
    playSound('play');
    if (card) showToast(`「${getCardDef(card.defId).name}」暗置于 ${locationName}`, 'info');
  };

  const handleDragStart = (uid: string) => (event: DragEvent<HTMLDivElement>) => {
    if (!canAct) {
      event.preventDefault();
      return;
    }
    setSelectedUid(uid);
    event.dataTransfer.effectAllowed = 'move';
    event.dataTransfer.setData('text/plain', uid);
  };

  const handleDragOver = (index: number) => (event: DragEvent<HTMLElement>) => {
    if (!canAct || !selectedUid) return;
    if (playableLocations.includes(index)) {
      event.preventDefault();
      event.dataTransfer.dropEffect = 'move';
    }
  };

  const handleDrop = (index: number) => (event: DragEvent<HTMLElement>) => {
    event.preventDefault();
    if (!canAct || !selectedUid) return;
    if (!getPlayableLocations(state, 'player', selectedUid).includes(index)) {
      showToast('此处无法落子：军令不足或战场已满。', 'warn');
      return;
    }
    playSelectedAt(index, selectedUid);
  };

  const handleSnap = () => {
    if (!canAct) return;
    const res = snap(state, 'player');
    if (!res.ok) {
      showToast(res.reason ?? '无法加注', 'warn');
      return;
    }
    setState(res.state);
    playSound('snap');
    const both = res.state.players.player.snapped && res.state.players.enemy.snapped;
    showToast(
      `你已加注！本局彩头 ×${res.state.stakeMultiplier}${both ? '，终局将翻倍至 ×8' : ''}`,
      'good',
    );
  };

  const handleEndTurn = () => {
    if (state.phase !== 'planning' || anim) return;
    setToast(null);
    let current = state;
    if (current.aiPlanAppliedTurn !== current.turn) {
      planRequestRef.current += 1;
      aiRequestRef.current = { turn: current.turn, gameId: gameIdRef.current };
      const plan = planHeuristic(current, config.difficulty);
      const applied = applyAIPlan(current, plan, current.turn);
      if (!applied.ok) {
        showToast(applied.reason, 'warn');
        return;
      }
      current = applied.state;
      setAi({
        status: 'ready',
        quote: plan.quote,
        reasoning: plan.reasoning,
        source: 'heuristic',
        error: config.aiMode === 'llm' ? '大模型未及时响应，已由本地军师接手。' : undefined,
        turn: current.turn,
        fallback: true,
      });
      if (config.aiMode === 'llm') showToast('军师推演未及，本地军师已接手此回合。', 'warn');
    }
    setSelectedUid(null);
    if (current.phase === 'gameOver') {
      setState(current);
      return;
    }
    const resolved = resolveTurn(current);
    const reveals = resolved.steps.filter((step) => step.kind === 'reveal');
    if (reveals.length === 0) {
      playSound('flip');
      setState(resolved.state);
      return;
    }
    setAnim({
      steps: resolved.steps,
      reveals,
      index: 0,
      finalState: resolved.state,
      turn: current.turn,
    });
  };

  const skipAnimation = () => {
    if (!anim) return;
    const finalState = anim.finalState;
    setAnim(null);
    setState(finalState);
    setSelectedUid(null);
    playSound('click');
  };

  const confirmRetreat = () => {
    setConfirm(null);
    planRequestRef.current += 1;
    const res = retreat(state, 'player');
    if (!res.ok) return;
    setState(res.state);
    playSound('click');
  };

  const confirmLeave = () => {
    setConfirm(null);
    onExit('prep');
  };

  const snapCheck = canSnap(state, 'player');
  const snapLabel = state.players.player.snapped
    ? '已加注'
    : state.players.enemy.snapped
      ? '跟注'
      : '加注';
  const snapTitle = snapCheck.ok
    ? '每局一次：彩头翻倍。若双方都曾加注且战至终局，彩头再翻倍至 ×8。'
    : snapCheck.reason;

  const enemyHandCount = displayState.players.enemy.hand.length;
  const energy = displayState.players.player.energy;
  const maxEnergy = displayState.turn;
  const overlapRem = playerHand.length > 9 ? Math.min(2.2, (playerHand.length - 9) * 0.55) : 0;
  const logEntries = displayState.log.slice(-46);

  return (
    <div className={`battle${anim ? ' is-animating' : ''}${resultOpen ? ' has-result' : ''}`}>
      <div className="battle__bg" aria-hidden="true" />

      <header className="battle-top">
        <div className="battle-top__left">
          <div className="battle-top__brand">
            <span className="seal seal--sm">裂</span>
            <span className="battle-top__brand-text">三国：裂土</span>
          </div>
          <div className="battle-top__round">
            <span className="battle-top__round-label">
              第 <b className="num">{displayState.turn}</b> / 6 回合
            </span>
            <div className="turn-track" aria-hidden="true">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <span
                  key={n}
                  className={`turn-pip${n === displayState.turn ? ' is-current' : ''}${n < displayState.turn ? ' is-done' : ''}`}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="battle-top__center" aria-live="polite">
          <span className={`battle-top__status${ai.status === 'thinking' && !anim ? ' is-thinking' : ''}`}>
            {anim
              ? '翻牌结算中'
              : displayState.phase === 'gameOver'
                ? '对局已终'
                : ai.status === 'thinking'
                  ? '敌方军师推演中'
                  : '你的回合'}
          </span>
        </div>

        <div className="battle-top__right">
          <div
            className="stake"
            title="本局彩头：决定本局军功倍数"
            key={`stake-${displayState.stakeMultiplier}-${displayState.players.player.snapped}-${displayState.players.enemy.snapped}`}
          >
            <span className="coin" aria-hidden="true" />
            <span className="stake__label">彩头</span>
            <b className="num">×{displayState.stakeMultiplier}</b>
            {displayState.players.player.snapped ? <i className="stake__who stake__who--player">我</i> : null}
            {displayState.players.enemy.snapped ? <i className="stake__who stake__who--enemy">敌</i> : null}
          </div>
          <button type="button" className="battle-top__link" onClick={onOpenRules}>
            兵法
          </button>
          <button
            type="button"
            className="battle-top__link"
            onClick={() => setConfirm({ kind: 'leave' })}
          >
            离席
          </button>
        </div>
      </header>

      <main className="battle-stage">
        <section className="battle-board" aria-label="三处战场">
          <div className="battle-board__enemy-row">
            <div className="enemy-info">
              <span className="seal seal--sm seal--enemy">敌</span>
              <div className="enemy-info__text">
                <strong>{aiMeta.commander}</strong>
                <span>
                  {aiMeta.label} · {config.aiMode === 'llm' ? `大模型 ${llm.model || '军师'}` : '本地军师'}
                </span>
              </div>
            </div>
            <div className="enemy-hand" aria-label={`敌方手牌 ${enemyHandCount} 张`}>
              <span className="enemy-hand__label">敌方手牌</span>
              <div className="enemy-hand__fan">
                {Array.from({ length: enemyHandCount }, (_, i) => (
                  <span key={i} className="enemy-hand__card">
                    <CardBack mode="mini" />
                  </span>
                ))}
              </div>
            </div>
            <span className="deck-count">
              敌库 <b className="num">{displayState.players.enemy.deck.length}</b>
            </span>
          </div>

          <div className="locations">
            {[0, 1, 2].map((index) => (
              <LocationPanel
                key={index}
                state={displayState}
                index={index}
                selectedCardUid={selectedUid}
                dropState={
                  selectedUid && canAct && playableLocations.includes(index) ? 'valid' : 'none'
                }
                revealUid={currentStep && currentStep.location === index ? currentStep.cardUid : null}
                resultScore={result ? result.locations.find((loc) => loc.index === index) ?? null : null}
                onPlayHere={(loc) => playSelectedAt(loc)}
                onDragOver={handleDragOver(index)}
                onDragLeave={() => undefined}
                onDrop={handleDrop(index)}
              />
            ))}
          </div>

          {currentStep ? (
            <div className="battle-spotlight" role="status">
              <span className="battle-spotlight__kicker">
                {currentStep.owner === 'player' ? '我方' : '敌方'} ·{' '}
                {getLocationName(displayState, currentStep.location ?? 0)}
              </span>
              <p>{currentStep.notes[0] ?? '翻牌'}</p>
              {currentStep.notes.length > 1 ? (
                <small>{currentStep.notes.slice(1, 4).join(' ')}</small>
              ) : null}
            </div>
          ) : null}

        </section>

        <aside className="battle-side">
          <section
            className="ai-panel"
            aria-label="敌方军师"
            data-ai-status={ai.status}
            data-ai-turn={ai.turn}
            data-ai-source={ai.source ?? ''}
            data-ai-fallback={ai.fallback ? 'true' : 'false'}
          >
            <div className="ai-panel__head">
              <span className="seal seal--sm seal--enemy">师</span>
              <div className="ai-panel__who">
                <strong>{aiMeta.commander}</strong>
                <span>
                  {aiMeta.label} · {config.aiMode === 'llm' ? `大模型 ${llm.model || '军师'}` : '本地军师'}
                </span>
              </div>
            </div>
            <p className={`ai-panel__quote${ai.status === 'thinking' ? ' is-thinking' : ''}`}>
              {ai.quote ? `「${ai.quote}」` : aiMeta.style}
            </p>
            {ai.reasoning ? (
              <p className="ai-panel__reason">
                {ai.fallback ? '本地接手 · ' : ai.source === 'llm' ? '大模型推演 · ' : ''}
                {ai.reasoning}
              </p>
            ) : null}
            {ai.error ? <p className="ai-panel__warning">{ai.error}</p> : null}
            <button type="button" className="ai-panel__link" onClick={onOpenSettings}>
              军师设置
            </button>
          </section>

          <section className="log-panel" aria-label="战报">
            <header className="log-panel__head">
              <h3>战报</h3>
              <span>第 {displayState.turn} 回合</span>
            </header>
            <ol className="log-panel__list" ref={logListRef}>
              {logEntries.map((entry) => (
                <li key={entry.id} className={`log-item log-item--${entry.kind}`}>
                  <span className="log-item__turn">{entry.turn}</span>
                  <p>{entry.text}</p>
                </li>
              ))}
            </ol>
          </section>
        </aside>
      </main>

      <footer className="battle-dock">
        <div className="battle-dock__bar">
          <div className="battle-dock__left">
            <div className="energy" aria-label={`军令 ${energy} / ${maxEnergy}`}>
              <span className="energy__label">军令</span>
              <span className="energy__pips" aria-hidden="true">
                {Array.from({ length: maxEnergy }, (_, i) => (
                  <i key={i} className={i < energy ? 'is-full' : ''} />
                ))}
              </span>
              <b className="num">
                {energy}
                <small>/{maxEnergy}</small>
              </b>
            </div>
            <span className="deck-count">
              我库 <b className="num">{displayState.players.player.deck.length}</b>
            </span>
          </div>

          <div className="battle-dock__hint" aria-live="polite">
            {anim ? (
              '翻牌结算中，请稍候……'
            ) : resultOpen ? (
              ''
            ) : selectedCard ? (
              <>
                已选「{getCardDef(selectedCard.defId).name}」 · 点击高亮战场落子，或再次点击手牌取消
              </>
            ) : !hasPlayableCards ? (
              '本回合没有可打出的武将（军令不足或战场已满），可直接结束回合'
            ) : ai.status === 'thinking' ? (
              '敌方军师推演中，你可先部署手牌'
            ) : (
              '点击手牌，再点高亮战场落子；悬停战场上的牌可查看效果'
            )}
          </div>

          <div className="battle-dock__actions">
            {anim ? (
              <button type="button" className="btn btn--ghost btn--sm battle-skip" onClick={skipAnimation}>
                跳过翻牌
              </button>
            ) : (
              <>
                <button
                  type="button"
                  className="btn btn--ghost btn--sm battle-btn-snap"
                  onClick={handleSnap}
                  disabled={!canAct || !snapCheck.ok}
                  title={snapTitle}
                >
                  {snapLabel}
                </button>
                <button
                  type="button"
                  className="btn btn--ghost btn--sm battle-btn-retreat"
                  onClick={() => setConfirm({ kind: 'retreat' })}
                  disabled={!canAct}
                >
                  撤军
                </button>
                <button
                  type="button"
                  className="btn btn--primary battle-btn-end"
                  onClick={handleEndTurn}
                  disabled={!canAct}
                >
                  结束回合
                </button>
              </>
            )}
          </div>
        </div>

        <div className="battle-hand">
          <div className="battle-hand__cards" role="group" aria-label="你的手牌">
            {playerHand.length === 0 ? (
              <p className="battle-hand__empty">手中已无武将</p>
            ) : (
              playerHand.map((card, index) => {
                const anyPlayable = getPlayableLocations(state, 'player', card.uid).length > 0;
                const handCost = Math.min(
                  getCardCost(state, card),
                  ...revealedIndexes.map((locIndex) => getCardCost(state, card, locIndex)),
                );
                return (
                  <div
                    key={card.uid}
                    className="battle-hand__slot"
                    style={{
                      marginLeft: index > 0 && overlapRem > 0 ? `-${overlapRem}rem` : undefined,
                      animationDelay: `${Math.min(index, 6) * 34}ms`,
                    }}
                  >
                    <CardView
                      defId={card.defId}
                      card={card}
                      mode="hand"
                      cost={handCost}
                      power={card.basePower + card.powerDelta}
                      selected={selectedUid === card.uid}
                      dimmed={!anyPlayable || !canAct}
                      interactive
                      draggable={canAct}
                      onClick={() => selectCard(card.uid)}
                      onDragStart={handleDragStart(card.uid)}
                    />
                  </div>
                );
              })
            )}
          </div>
        </div>
      </footer>

      {toast ? (
        <div className={`battle-toast battle-toast--${toast.tone}`} role="status" key={toast.id}>
          {toast.text}
        </div>
      ) : null}

      {confirm ? (
        <Modal
          open
          onClose={() => setConfirm(null)}
          title={confirm.kind === 'retreat' ? '鸣金撤军？' : '暂且离席？'}
          subtitle={confirm.kind === 'retreat' ? '此局立即判负' : '当前对局不会计入战绩'}
          actions={
            <>
              <button type="button" className="btn btn--ghost" onClick={() => setConfirm(null)}>
                {confirm.kind === 'retreat' ? '继续对局' : '留在战场'}
              </button>
              <button
                type="button"
                className="btn btn--danger"
                onClick={confirm.kind === 'retreat' ? confirmRetreat : confirmLeave}
              >
                {confirm.kind === 'retreat' ? '确认撤军' : '确认离席'}
              </button>
            </>
          }
        >
          <p className="confirm-copy">
            {confirm.kind === 'retreat'
              ? `撤军后，敌方将按当前彩头 ×${state.stakeMultiplier} 赢得军功；本局不计入你的胜负记录。此操作不可撤回。`
              : '当前对局尚未结束，离席不会计入战绩，也不会保存本局进度。'}
          </p>
        </Modal>
      ) : null}

      <ResultModal
        open={resultOpen && Boolean(result)}
        result={result ?? {
          winner: 'draw',
          reason: 'draw',
          cubes: 0,
          locationWins: { player: 0, enemy: 0 },
          locations: [],
          totals: { player: 0, enemy: 0 },
          stakesCapped: false,
        }}
        state={state}
        profile={profile}
        quote={ai.quote}
        reasoning={ai.reasoning}
        difficultyLabel={aiMeta.label}
        onRematch={startNewGame}
        onExit={(target) => {
          setResultOpen(false);
          onExit(target);
        }}
      />
    </div>
  );
}
