import { createPortal } from 'react-dom';
import { getLocationDef, locationFullName } from '../game/locations';
import type { GameResult, GameState } from '../game/types';
import type { PlayerProfile } from '../storage';

export interface ResultModalProps {
  open: boolean;
  result: GameResult;
  state: GameState;
  profile: PlayerProfile;
  quote?: string;
  reasoning?: string;
  difficultyLabel?: string;
  onRematch: () => void;
  onExit: (target: 'home' | 'prep') => void;
}

function resultCopy(result: GameResult): { title: string; glyph: string; line: string } {
  const { winner, reason, locationWins } = result;
  if (winner === 'player') {
    if (reason === 'retreat') {
      return { title: '大捷', glyph: '胜', line: '敌方鸣金收兵，你按当前彩头赢得此局。' };
    }
    if (reason === 'totalPower') {
      return { title: '大捷', glyph: '胜', line: '各据战场，凭总战力胜出，天下归心。' };
    }
    return { title: '大捷', glyph: '胜', line: `连下 ${locationWins.player} 处战场，三军振奋，乘胜再进。` };
  }
  if (winner === 'enemy') {
    if (reason === 'retreat') {
      return { title: '兵败', glyph: '败', line: '你已撤军，敌方按当前彩头赢得此局。' };
    }
    if (reason === 'totalPower') {
      return { title: '兵败', glyph: '败', line: '各据战场，敌方凭总战力胜出。' };
    }
    return { title: '兵败', glyph: '败', line: `敌方连下 ${locationWins.enemy} 处战场，我军暂失此局。` };
  }
  return { title: '平分秋色', glyph: '和', line: '三处战场难分高下，此局作和，军功不变。' };
}

export function ResultModal({
  open,
  result,
  state,
  profile,
  quote,
  reasoning,
  difficultyLabel,
  onRematch,
  onExit,
}: ResultModalProps) {
  if (!open) return null;
  const copy = resultCopy(result);
  const tone = result.winner;
  const delta =
    result.winner === 'player' ? result.cubes : result.winner === 'enemy' ? -result.cubes : 0;

  return createPortal(
    <div className="result-backdrop" role="presentation">
      <div
        className={`result-modal result-modal--${tone}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="result-title"
      >
        <div className="result-modal__glow" aria-hidden="true" />
        <div className="result-head">
          <div className={`result-seal${tone === 'draw' ? ' result-seal--draw' : ''}`} aria-hidden="true">
            {copy.glyph}
          </div>
          <p className="result-kicker">{result.reason === 'retreat' ? '不战而屈人之兵' : '六回合已毕'}</p>
          <h2 className="result-title" id="result-title">
            {copy.title}
          </h2>
          <p className="result-line">{copy.line}</p>
        </div>

        <div className="result-reward">
          <div className="result-reward__main">
            <span className="result-reward__label">本局军功</span>
            <strong className={`result-reward__delta${delta > 0 ? ' is-plus' : delta < 0 ? ' is-minus' : ''}`}>
              {delta > 0 ? `+${delta}` : delta < 0 ? `−${Math.abs(delta)}` : '±0'}
            </strong>
          </div>
          <div className="result-reward__meta">
            <span>彩头 ×{result.cubes || state.stakeMultiplier}</span>
            {result.stakesCapped ? <span>终局翻倍</span> : null}
            <span className="result-reward__total">
              功勋累计 <b className="num">{profile.merits}</b>
            </span>
          </div>
        </div>

        <div className="result-board" aria-label="战场结算">
          {result.locations.map((score) => {
            const def = getLocationDef(state.locations[score.index].defId);
            const winnerText =
              score.winner === 'player' ? '我方' : score.winner === 'enemy' ? '敌方' : '平';
            return (
              <div key={score.index} className={`result-loc result-loc--${score.winner}`}>
                <div className="result-loc__name">{locationFullName(def)}</div>
                <div className="result-loc__powers">
                  <span className="result-loc__side result-loc__side--enemy">敌</span>
                  <span className="result-loc__enemy">{score.enemyScorePower}</span>
                  <span className="result-loc__dash">:</span>
                  <span className="result-loc__player">{score.playerScorePower}</span>
                  <span className="result-loc__side result-loc__side--player">我</span>
                </div>
                <span className={`result-loc__badge result-loc__badge--${score.winner}`}>{winnerText}</span>
              </div>
            );
          })}
        </div>

        <div className="result-totals">
          <span>
            敌方总战力 <b className="num">{result.totals.enemy}</b>
          </span>
          <span className="result-totals__rule" aria-hidden="true" />
          <span>
            我方总战力 <b className="num">{result.totals.player}</b>
          </span>
        </div>

        {quote ? (
          <blockquote className="result-quote">
            <p>「{quote}」</p>
            <footer>
              <span>敌方军师{difficultyLabel ? ` · ${difficultyLabel}` : ''}</span>
              {reasoning ? <small>{reasoning}</small> : null}
            </footer>
          </blockquote>
        ) : null}

        <div className="result-actions">
          <button type="button" className="btn btn--primary btn--lg" onClick={onRematch}>
            再战一局
          </button>
          <button type="button" className="btn btn--ghost" onClick={() => onExit('prep')}>
            更换牌组
          </button>
          <button type="button" className="btn btn--ghost" onClick={() => onExit('home')}>
            返回大厅
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
