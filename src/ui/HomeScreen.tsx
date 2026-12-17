import type { ReactElement } from 'react';
import { HeroArt } from '../art/HeroArt';
import { playSound } from '../audio';
import { FACTION_INFO, FACTION_ORDER } from '../game/decks';
import type { PlayerProfile } from '../storage';
import '../styles/home.css';

export interface HomeScreenProps {
  profile: PlayerProfile;
  soundOn: boolean;
  onToggleSound: () => void;
  onPlay: () => void; // go to battle prep
  onDeckBuilder: () => void; // go to deck builder
  onOpenRules: () => void;
  onOpenSettings: () => void;
}

const CHINESE_DIGITS = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九'];

/** 0–99 转中文数字；更大的数字直接回落为阿拉伯数字，避免冗长 */
function toChineseNumber(value: number): string {
  const n = Math.max(0, Math.round(value));
  if (n < 10) return CHINESE_DIGITS[n];
  if (n < 20) return `十${n % 10 === 0 ? '' : CHINESE_DIGITS[n % 10]}`;
  if (n < 100) {
    const tens = Math.floor(n / 10);
    const ones = n % 10;
    return `${CHINESE_DIGITS[tens]}十${ones === 0 ? '' : CHINESE_DIGITS[ones]}`;
  }
  return String(n);
}

function formatRecord(profile: PlayerProfile): string {
  if (profile.wins === 0 && profile.losses === 0 && profile.draws === 0) return '初出茅庐';
  const parts: string[] = [];
  if (profile.wins > 0) parts.push(`${toChineseNumber(profile.wins)}胜`);
  if (profile.losses > 0) parts.push(`${toChineseNumber(profile.losses)}负`);
  if (profile.draws > 0) parts.push(`${toChineseNumber(profile.draws)}和`);
  return parts.length > 0 ? parts.join('') : '初出茅庐';
}

export function HomeScreen({
  profile,
  soundOn,
  onToggleSound,
  onPlay,
  onDeckBuilder,
  onOpenRules,
  onOpenSettings,
}: HomeScreenProps): ReactElement {
  const recordLabel = formatRecord(profile);
  const meritText = profile.merits < 0 ? `−${Math.abs(profile.merits)}` : String(profile.merits);

  const handlePlay = () => {
    playSound('click');
    onPlay();
  };
  const handleDeckBuilder = () => {
    playSound('click');
    onDeckBuilder();
  };
  const handleOpenRules = () => {
    playSound('click');
    onOpenRules();
  };
  const handleOpenSettings = () => {
    playSound('click');
    onOpenSettings();
  };

  return (
    <main className="home">
      <div className="home__art-wrap" aria-hidden="true">
        <HeroArt className="home__art" />
      </div>
      <div className="home__veil" aria-hidden="true" />

      <header className="home__top">
        <div className="home__brand">
          <span className="seal seal--sm home__brand-seal" aria-hidden="true">
            汉
          </span>
          <span className="home__brand-div" aria-hidden="true" />
          <span className="home__brand-text">
            <span className="home__brand-name">建安风云</span>
            <span className="home__brand-sub">单机卡牌对决 · 四势争衡</span>
          </span>
        </div>

        <nav className="home__nav" aria-label="大厅功能">
          <button
            type="button"
            className="icon-btn home__sound"
            onClick={onToggleSound}
            aria-pressed={soundOn}
            aria-label={soundOn ? '关闭音效' : '开启音效'}
            title={soundOn ? '音效：开（点击静音）' : '音效：关（点击开启）'}
          >
            <span className="home__sound-glyph" aria-hidden="true">
              {soundOn ? '声' : '静'}
            </span>
          </button>
          <span className="home__nav-div" aria-hidden="true" />
          <button type="button" className="text-link home__link" onClick={handleOpenRules}>
            兵法要诀
          </button>
          <button type="button" className="text-link home__link" onClick={handleOpenSettings}>
            军师设置
          </button>
        </nav>
      </header>

      <div className="home__main">
        <div className="home__copy">
          <p className="home__kicker">
            <span className="home__kicker-rule" aria-hidden="true" />
            <span>
              SNAP 规则<span className="home__kicker-dot" aria-hidden="true">·</span>三国乱世
              <span className="home__kicker-dot" aria-hidden="true">·</span>单机卡牌对决
            </span>
          </p>

          <div className="home__title-row">
            <h1 className="home__title" aria-label="三国：裂土">
              <span>三国</span>
              <span className="home__title-colon" aria-hidden="true">
                ：
              </span>
              <span>裂土</span>
            </h1>
            <span className="home__title-seal" aria-hidden="true">
              <span>逐</span>
              <span>鹿</span>
            </span>
          </div>

          <p className="home__tagline">
            六回合<span className="home__tagline-dot" aria-hidden="true">
              ·
            </span>
            三处战场<span className="home__tagline-dot" aria-hidden="true">
              ·
            </span>
            十二员武将
          </p>

          <p className="home__desc">
            汉室倾颓，群雄并起。择一势，点十二将，于三处战场调兵遣将；
            <br />
            六回合之内，以奇谋裂土封疆。
          </p>

          <div className="home__actions">
            <button type="button" className="btn btn--primary btn--hero home__cta" onClick={handlePlay}>
              <span className="home__cta-text">
                <span className="home__cta-label">逐鹿天下</span>
                <span className="home__cta-hint">开始对局 · 单机 PVE</span>
              </span>
              <span className="home__cta-arrow" aria-hidden="true">
                →
              </span>
            </button>
            <button type="button" className="btn home__secondary" onClick={handleDeckBuilder}>
              <span className="home__secondary-text">
                <span className="home__secondary-label">编组武将</span>
                <span className="home__secondary-hint">自拟十二将</span>
              </span>
              <span className="home__secondary-arrow" aria-hidden="true">
                ›
              </span>
            </button>
          </div>
        </div>
      </div>

      <footer className="home__bottom">
        <div className="home__bottom-left">
          <div className="home__profile" role="group" aria-label="个人战绩">
            <span className="home__profile-seal" aria-hidden="true">
              录
            </span>
            <div className="home__stat home__stat--merit">
              <span className="home__stat-label">功勋</span>
              <span className="home__stat-value home__stat-value--merit">
                <span className="num">{meritText}</span>
                <span className="home__stat-unit">点</span>
              </span>
            </div>
            <span className="home__stat-div" aria-hidden="true" />
            <div className="home__stat">
              <span className="home__stat-label">战绩</span>
              <span className="home__stat-value home__stat-value--record">{recordLabel}</span>
            </div>
            <span className="home__stat-div" aria-hidden="true" />
            <div className="home__stat">
              <span className="home__stat-label">连胜</span>
              {profile.streak > 0 ? (
                <span className="home__stat-value home__stat-value--streak">
                  <span className="num">{profile.streak}</span> 连胜
                </span>
              ) : profile.bestStreak > 0 ? (
                <span className="home__stat-value home__stat-value--streak">
                  最佳 <span className="num">{profile.bestStreak}</span> 连胜
                </span>
              ) : (
                <span className="home__stat-value home__stat-value--streak is-quiet">待开胜局</span>
              )}
            </div>
          </div>
          <p className="home__footnote">建安十三年 · 十二员武将 · 四势力争衡</p>
        </div>

        <div className="home__factions" role="group" aria-label="魏、蜀、吴、群四势力">
          <span className="home__factions-label">
            <span className="home__factions-rule" aria-hidden="true" />
            四势争衡
          </span>
          <ul className="home__factions-list">
            {FACTION_ORDER.map((faction) => (
              <li key={faction}>
                <span
                  className={`home__faction home__faction--${faction}`}
                  title={`${FACTION_INFO[faction].name} · ${FACTION_INFO[faction].motto}`}
                >
                  {FACTION_INFO[faction].seal}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </footer>
    </main>
  );
}

export default HomeScreen;
