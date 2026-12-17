import { memo, type DragEvent } from 'react';
import { LocationArt as LocationArtComponent } from '../art/LocationArt';
import { getLocationDef, locationFullName } from '../game/locations';
import { getCardCost, getCardPower, getLocationCapacity, getLocationDisplayPower } from '../game/power';
import type { CardInstance, GameState, LocationScore, Owner } from '../game/types';
import { CardBack, CardView } from './CardView';

const LocationArt = memo(LocationArtComponent);

export interface LocationPanelProps {
  state: GameState;
  index: number;
  selectedCardUid: string | null;
  dropState: 'none' | 'valid' | 'invalid';
  revealUid?: string | null;
  resultScore?: LocationScore | null;
  onPlayHere: (location: number) => void;
  onDragOver?: (event: DragEvent<HTMLElement>) => void;
  onDragLeave?: (event: DragEvent<HTMLElement>) => void;
  onDrop?: (event: DragEvent<HTMLElement>) => void;
}

export function LocationPanel({
  state,
  index,
  selectedCardUid,
  dropState,
  revealUid = null,
  resultScore = null,
  onPlayHere,
  onDragOver,
  onDragLeave,
  onDrop,
}: LocationPanelProps) {
  const loc = state.locations[index];
  const def = getLocationDef(loc.defId);
  const fullName = locationFullName(def);

  if (!loc.revealed) {
    return (
      <section className="loc-panel loc-panel--locked" aria-label={`第 ${index + 1} 处战场，尚未探明`}>
        <div className="loc-locked">
          <div className="loc-locked__fan" aria-hidden="true">
            <span className="loc-locked__card"><CardBack mode="mini" /></span>
            <span className="loc-locked__card"><CardBack mode="mini" /></span>
            <span className="loc-locked__card"><CardBack mode="mini" /></span>
          </div>
          <span className="loc-locked__seal" aria-hidden="true">
            未
          </span>
          <p className="loc-locked__title">此战场尚未探明</p>
          <p className="loc-locked__hint">第 {index + 1} 回合开始时揭示</p>
        </div>
      </section>
    );
  }

  const capacity = getLocationCapacity(state, index);
  const playerCards = loc.cards.filter((card) => card.owner === 'player');
  const enemyCards = loc.cards.filter((card) => card.owner === 'enemy');

  let playerPower = getLocationDisplayPower(state, index, 'player');
  let enemyPower = getLocationDisplayPower(state, index, 'enemy');
  let captured: Owner | 'tie' | null = null;
  if (resultScore) {
    playerPower = resultScore.playerScorePower;
    enemyPower = resultScore.enemyScorePower;
    captured = resultScore.winner;
  }
  const playerLeads = playerPower > enemyPower;
  const enemyLeads = enemyPower > playerPower;
  const selectedHandCard = selectedCardUid
    ? state.players.player.hand.find((card) => card.uid === selectedCardUid) ?? null
    : null;
  const dropCost = selectedHandCard ? getCardCost(state, selectedHandCard, index) : null;
  const slotsPerSide = Math.max(capacity, playerCards.length, enemyCards.length);
  const rowStyle =
    slotsPerSide <= 1
      ? { gridTemplateColumns: 'minmax(0, 5.2rem)' }
      : { gridTemplateColumns: `repeat(${slotsPerSide}, minmax(0, 1fr))` };

  const renderSlot = (card: CardInstance | undefined, owner: Owner, slotIndex: number) => {
    if (!card) {
      return (
        <div
          key={`empty-${owner}-${slotIndex}`}
          className={`slot slot--empty slot--${owner}`}
          aria-hidden="true"
        />
      );
    }
    const revealing = revealUid === card.uid && card.revealed;
    const className = `slot slot--filled slot--${owner}${revealing ? ' is-revealing' : ''}`;
    if (owner === 'enemy' && !card.revealed) {
      return (
        <div key={card.uid} className={className}>
          <CardBack mode="board" />
        </div>
      );
    }
    const power = getCardPower(state, card, index);
    const baseline = card.basePower + card.powerDelta;
    const tone = power > baseline ? 'up' : power < baseline ? 'down' : 'none';
    return (
      <div key={card.uid} className={className}>
        <CardView
          defId={card.defId}
          card={card}
          mode="board"
          cost={getCardCost(state, card, index)}
          power={power}
          powerTone={tone}
          faceDown={owner === 'player' && !card.revealed}
          showInspector={card.revealed}
        />
      </div>
    );
  };

  const classNames = [
    'loc-panel',
    playerLeads ? 'loc-panel--player-leads' : '',
    enemyLeads ? 'loc-panel--enemy-leads' : '',
    captured ? `loc-panel--captured loc-panel--captured-${captured}` : '',
    dropState === 'valid' ? 'is-target' : '',
    dropState === 'invalid' ? 'is-invalid-target' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <section
      className={classNames}
      aria-label={`${fullName}：${def.text}。敌方战力 ${enemyPower}，我方战力 ${playerPower}`}
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
    >
      <header className="loc-head">
        <LocationArt locationId={def.id} className="loc-head__art" />
        <div className="loc-head__shade" />
        <div className="loc-head__top">
          <div className="loc-head__name">
            <span className="loc-head__region">{def.region}</span>
            <span className="loc-head__sep">·</span>
            <span className="loc-head__epithet">{def.epithet}</span>
          </div>
          <div className="loc-head__score" key={`score-${enemyPower}-${playerPower}`}>
            <span className={`loc-score loc-score--enemy${enemyLeads || captured === 'enemy' ? ' is-up' : ''}`}>
              {enemyPower}
            </span>
            <span className="loc-score__mark" aria-hidden="true">
              争
            </span>
            <span className={`loc-score loc-score--player${playerLeads || captured === 'player' ? ' is-up' : ''}`}>
              {playerPower}
            </span>
          </div>
        </div>
        <p className="loc-head__text">{def.text}</p>
        {captured ? (
          <span className={`loc-capture loc-capture--${captured}`}>
            {captured === 'player' ? '我方占领' : captured === 'enemy' ? '敌方占领' : '势均力敌'}
          </span>
        ) : null}
      </header>

      <div className="loc-field">
        <div className="loc-row">
          <span className="loc-row__tag loc-row__tag--enemy">敌</span>
          <div className="slot-row slot-row--enemy" style={rowStyle}>
            {Array.from({ length: slotsPerSide }, (_, slotIndex) => renderSlot(enemyCards[slotIndex], 'enemy', slotIndex))}
          </div>
        </div>
        <div className="loc-arena-mark" aria-hidden="true">
          <span />
          <i>战</i>
          <span />
        </div>
        <div className="loc-row">
          <span className="loc-row__tag loc-row__tag--player">我</span>
          <div className="slot-row slot-row--player" style={rowStyle}>
            {Array.from({ length: slotsPerSide }, (_, slotIndex) => renderSlot(playerCards[slotIndex], 'player', slotIndex))}
          </div>
        </div>
      </div>

      {dropState === 'valid' ? (
        <button
          type="button"
          className="loc-drop"
          onClick={() => onPlayHere(index)}
          aria-label={`在${fullName}落子`}
        >
          <span className="loc-drop__label">
            {selectedCardUid ? `落子于此 · 耗 ${dropCost ?? 0} 令` : '选择战场'}
          </span>
        </button>
      ) : null}
    </section>
  );
}
