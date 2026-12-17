import { memo, type DragEvent, type KeyboardEvent, type MouseEvent } from 'react';
import { CardArt as CardArtComponent } from '../art/CardArt';
import { getCardDef } from '../game/cards';
import { FACTION_INFO } from '../game/decks';
import type { CardInstance } from '../game/types';

const CardArt = memo(CardArtComponent);

export interface CardViewProps {
  defId: string;
  card?: CardInstance;
  mode?: 'hand' | 'board' | 'mini' | 'grid';
  cost?: number;
  power?: number;
  powerTone?: 'up' | 'down' | 'none';
  selected?: boolean;
  playable?: boolean;
  dimmed?: boolean;
  faceDown?: boolean;
  interactive?: boolean;
  showInspector?: boolean;
  draggable?: boolean;
  className?: string;
  onClick?: (event: MouseEvent<HTMLDivElement> | KeyboardEvent<HTMLDivElement>) => void;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
  onDragStart?: (event: DragEvent<HTMLDivElement>) => void;
}

export function formatAbilityText(text: string): { keyword: string | null; body: string } {
  const match = text.match(/^(揭示|持续)：(.*)$/s);
  if (match) return { keyword: match[1], body: match[2] };
  return { keyword: null, body: text };
}

export function CardView({
  defId,
  card,
  mode = 'hand',
  cost,
  power,
  powerTone = 'none',
  selected = false,
  playable = false,
  dimmed = false,
  faceDown = false,
  interactive = false,
  showInspector = false,
  draggable = false,
  className = '',
  onClick,
  onMouseEnter,
  onMouseLeave,
  onDragStart,
}: CardViewProps) {
  const def = getCardDef(defId);
  const faction = FACTION_INFO[def.faction];
  const shownCost = cost ?? Math.max(0, card ? card.baseCost + card.costDelta : def.cost);
  const shownPower = power ?? (card ? card.basePower + card.powerDelta : def.power);
  const costModified = shownCost !== def.cost;
  const ability = formatAbilityText(def.text);
  const isInteractive = interactive || Boolean(onClick);
  const classes = [
    'card',
    `card--${def.faction}`,
    `card--${mode}`,
    selected ? 'is-selected' : '',
    playable ? 'is-playable' : '',
    dimmed ? 'is-dimmed' : '',
    faceDown ? 'is-facedown' : '',
    isInteractive ? 'is-interactive' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!onClick) return;
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onClick(event);
    }
  };

  return (
    <div
      className={classes}
      onClick={onClick}
      onKeyDown={handleKeyDown}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      onDragStart={onDragStart}
      draggable={draggable}
      role={isInteractive ? 'button' : undefined}
      tabIndex={isInteractive ? 0 : undefined}
      aria-pressed={isInteractive ? selected : undefined}
      aria-label={`${def.name}，${faction.name}势力，费用 ${shownCost}，战力 ${shownPower}。${def.text}`}
      data-card-id={defId}
    >
      <div className="card__frame">
        <div className="card__art">
          <CardArt defId={defId} className="card__art-svg" />
          <div className="card__art-shade" />
          {faceDown ? (
            <div className="card__veil">
              <span>未 揭</span>
            </div>
          ) : null}
          <div className={`card__cost${costModified ? ' is-modified' : ''}`} title={`费用 ${shownCost}`}>
            <span>{shownCost}</span>
          </div>
          <div className={`card__power card__power--${powerTone}`} title={`战力 ${shownPower}`}>
            <span>{shownPower}</span>
          </div>
        </div>
        <div className="card__plate">
          <div className="card__name-row">
            <span className="card__faction" title={`${faction.name}势力`}>
              {faction.seal}
            </span>
            <span className="card__name">{def.name}</span>
          </div>
          {def.token ? <span className="card__token-tag">衍生</span> : null}
        </div>
        <div className="card__text">
          {ability.keyword ? <strong className="card__keyword">{ability.keyword}</strong> : null}
          {ability.keyword ? '：' : null}
          {ability.body}
        </div>
        {showInspector ? (
          <div className="card__inspector" aria-hidden="true">
            <div className="card__inspector-title">
              {def.name}
              <span>{def.title}</span>
            </div>
            <p>{def.text}</p>
            <blockquote>{def.flavor}</blockquote>
          </div>
        ) : null}
      </div>
    </div>
  );
}

export function CardBack({
  mode = 'hand',
  className = '',
}: {
  mode?: 'hand' | 'board' | 'mini';
  className?: string;
}) {
  return (
    <div className={`card card-back card--${mode} ${className}`} aria-hidden="true">
      <div className="card-back__inner">
        <span className="card-back__corner card-back__corner--tl">汉</span>
        <span className="card-back__corner card-back__corner--br">鼎</span>
        <div className="card-back__ring">
          <span className="card-back__glyph">裂</span>
        </div>
        <span className="card-back__sub">逐鹿</span>
      </div>
    </div>
  );
}
