import { StrictMode, useCallback, useRef, useState } from 'react';
import type { ReactElement } from 'react';
import { createRoot } from 'react-dom/client';
import '../styles/base.css';
import '../styles/cards.css';
import { setSoundEnabled } from '../audio';
import { CARD_MAP } from '../game/cards';
import { FACTION_ORDER, PRESET_DECKS } from '../game/decks';
import type { DeckFaction, DeckPreset } from '../game/decks';
import type { Difficulty, Faction } from '../game/types';
import type { AISettings, PlayerProfile } from '../storage';
import { DeckBuilder } from './DeckBuilder';
import type { DeckDraftInput } from './DeckBuilder';
import { HomeScreen } from './HomeScreen';
import { PrepScreen } from './PrepScreen';

type Screen = 'home' | 'prep' | 'deck';

interface PreviewLogEntry {
  action: string;
  payload?: unknown;
}

declare global {
  interface Window {
    __previewLog?: PreviewLogEntry[];
  }
}

const SCREEN_TITLES: Record<Screen, string> = {
  home: '大厅',
  prep: '点将台',
  deck: '编组武将',
};

const MOCK_PROFILE: PlayerProfile = {
  merits: 42,
  wins: 7,
  losses: 3,
  draws: 1,
  streak: 2,
  bestStreak: 5,
  games: 11,
};

const EMPTY_PROFILE: PlayerProfile = {
  merits: 0,
  wins: 0,
  losses: 0,
  draws: 0,
  streak: 0,
  bestStreak: 0,
  games: 0,
};

const DEMO_CUSTOM_DECK: DeckPreset = {
  id: 'custom_jingxiang',
  name: '荆襄奇谋',
  faction: 'mixed',
  tagline: '奇正相生，不拘一格',
  description: '取魏蜀吴群十二员混编，攻守随心，奇正相生。',
  cards: ['mizhu', 'huangyueying', 'diaochan', 'guojia', 'caocao', 'zhangfei', 'zhaoyun', 'luxun', 'guanyu', 'simayi', 'zhugeliang', 'zhouyu'],
  preset: false,
};

const BASE_DECKS: DeckPreset[] = [...PRESET_DECKS, DEMO_CUSTOM_DECK];

function parseScreen(raw: string | null): Screen {
  return raw === 'prep' || raw === 'deck' ? raw : 'home';
}

function factionOfCards(cards: string[]): DeckFaction {
  const counts: Record<Faction, number> = { wei: 0, shu: 0, wu: 0, qun: 0 };
  for (const id of cards) {
    const def = CARD_MAP[id];
    if (def && !def.token) counts[def.faction] += 1;
  }
  const top = FACTION_ORDER.reduce<Faction>((best, faction) => (counts[faction] > counts[best] ? faction : best), FACTION_ORDER[0]);
  return counts[top] >= 9 ? top : 'mixed';
}

function PreviewApp(): ReactElement {
  const params = useRef(new URLSearchParams(window.location.search)).current;
  const [screen, setScreen] = useState<Screen>(() => parseScreen(params.get('screen')));
  const [soundOn, setSoundOn] = useState(true);
  const [profile] = useState<PlayerProfile>(() => (params.get('profile') === 'empty' ? EMPTY_PROFILE : MOCK_PROFILE));
  const [decks, setDecks] = useState<DeckPreset[]>(() => [...BASE_DECKS]);
  const [activeDeckId, setActiveDeckId] = useState<string>(() => {
    const wanted = params.get('active');
    return wanted && BASE_DECKS.some((deck) => deck.id === wanted) ? wanted : 'shu_beifa';
  });
  const [aiSettings, setAiSettings] = useState<AISettings>(() => ({
    difficulty: 'normal',
    mode: 'local',
    llm:
      params.get('llm') === 'empty'
        ? { enabled: true, baseUrl: '', apiKey: '', model: '', timeoutMs: 12000, temperature: 0.4 }
        : { enabled: true, baseUrl: 'https://api.openai.com/v1', apiKey: '', model: 'gpt-4o-mini', timeoutMs: 12000, temperature: 0.4 },
  }));

  const [notice, setNotice] = useState<{ id: number; text: string } | null>(null);
  const noticeSeq = useRef(0);
  const noticeTimer = useRef<number | null>(null);

  const log = useCallback((action: string, payload?: unknown) => {
    const entry: PreviewLogEntry = payload === undefined ? { action } : { action, payload };
    window.__previewLog = window.__previewLog ?? [];
    window.__previewLog.push(entry);
    console.info('[screens-preview]', action, payload ?? '');
  }, []);

  const showNotice = useCallback((text: string) => {
    if (noticeTimer.current !== null) window.clearTimeout(noticeTimer.current);
    noticeSeq.current += 1;
    setNotice({ id: noticeSeq.current, text });
    noticeTimer.current = window.setTimeout(() => {
      setNotice(null);
      noticeTimer.current = null;
    }, 2200);
  }, []);

  const go = useCallback((next: Screen) => {
    setScreen(next);
    log('navigate', { screen: next });
    const url = new URL(window.location.href);
    url.searchParams.set('screen', next);
    window.history.replaceState(null, '', url);
    document.title = `${SCREEN_TITLES[next]} · 三国：裂土 界面预览`;
  }, [log]);

  const activeDeck = decks.find((deck) => deck.id === activeDeckId) ?? decks[0];

  if (screen === 'prep') {
    return (
      <>
        <PrepScreen
          decks={decks}
          activeDeckId={activeDeck.id}
          onSelectDeck={(id) => {
            log('onSelectDeck', id);
            setActiveDeckId(id);
          }}
          aiSettings={aiSettings}
          onChangeDifficulty={(difficulty: Difficulty) => {
            log('onChangeDifficulty', difficulty);
            setAiSettings((prev) => ({ ...prev, difficulty }));
          }}
          onChangeMode={(mode: 'local' | 'llm') => {
            log('onChangeMode', mode);
            setAiSettings((prev) => ({ ...prev, mode }));
          }}
          onOpenSettings={() => {
            log('onOpenSettings');
            showNotice('打开「军师设置」弹窗（正式环境由 App 渲染）');
          }}
          onDeckBuilder={() => {
            log('onDeckBuilder');
            go('deck');
          }}
          onStart={() => {
            log('onStart', { deck: activeDeck.name, difficulty: aiSettings.difficulty, mode: aiSettings.mode });
            showNotice(`出征：${activeDeck.name} · ${aiSettings.difficulty === 'easy' ? '新兵' : aiSettings.difficulty === 'hard' ? '军神' : '宿将'}`);
          }}
          onBack={() => {
            log('onBack');
            go('home');
          }}
        />
        <PreviewNotice notice={notice} />
      </>
    );
  }

  if (screen === 'deck') {
    return (
      <>
        <DeckBuilder
          decks={decks}
          activeDeckId={activeDeck.id}
          onSave={(input: DeckDraftInput) => {
            log('onSave', input);
            const existingIndex = input.id
              ? decks.findIndex((deck) => deck.id === input.id && deck.preset === false)
              : -1;
            const nextId = existingIndex >= 0 ? decks[existingIndex].id : `custom_${Date.now().toString(36)}`;
            const nextDeck: DeckPreset =
              existingIndex >= 0
                ? { ...decks[existingIndex], name: input.name, cards: [...input.cards] }
                : {
                    id: nextId,
                    name: input.name,
                    faction: factionOfCards(input.cards),
                    tagline: '自拟牌阵 · 独出机杼',
                    description: '自拟十二将，独出机杼。',
                    cards: [...input.cards],
                    preset: false,
                  };
            setDecks((prev) =>
              existingIndex >= 0 ? prev.map((deck) => (deck.id === nextId ? nextDeck : deck)) : [...prev, nextDeck],
            );
            setActiveDeckId(nextId);
          }}
          onBack={() => {
            log('onBack');
            go('prep');
          }}
        />
        <PreviewNotice notice={notice} />
      </>
    );
  }

  return (
    <>
      <HomeScreen
        profile={profile}
        soundOn={soundOn}
        onToggleSound={() => {
          const next = !soundOn;
          setSoundOn(next);
          setSoundEnabled(next);
          log('onToggleSound', next);
        }}
        onPlay={() => {
          log('onPlay');
          go('prep');
        }}
        onDeckBuilder={() => {
          log('onDeckBuilder');
          go('deck');
        }}
        onOpenRules={() => {
          log('onOpenRules');
          showNotice('打开「兵法要诀」弹窗（正式环境由 App 渲染）');
        }}
        onOpenSettings={() => {
          log('onOpenSettings');
          showNotice('打开「军师设置」弹窗（正式环境由 App 渲染）');
        }}
      />
      <PreviewNotice notice={notice} />
    </>
  );
}

function PreviewNotice({ notice }: { notice: { id: number; text: string } | null }): ReactElement | null {
  if (!notice) return null;
  return (
    <div
      key={notice.id}
      role="status"
      style={{
        position: 'fixed',
        left: '50%',
        bottom: '1.5rem',
        zIndex: 80,
        transform: 'translateX(-50%)',
        padding: '0.6rem 1rem',
        border: '1px solid rgba(223, 191, 125, 0.6)',
        borderRadius: 3,
        background: 'linear-gradient(180deg, #241811, #110d0a)',
        color: '#efe6d2',
        fontFamily: 'var(--font-serif)',
        fontSize: '0.86rem',
        fontWeight: 600,
        letterSpacing: '0.06em',
        whiteSpace: 'nowrap',
        boxShadow: '0 18px 40px rgba(0, 0, 0, 0.55)',
      }}
    >
      {notice.text}
    </div>
  );
}

const rootElement = document.getElementById('root');
if (rootElement) {
  document.title = `${SCREEN_TITLES[parseScreen(new URLSearchParams(window.location.search).get('screen'))]} · 三国：裂土 界面预览`;
  createRoot(rootElement).render(
    <StrictMode>
      <PreviewApp />
    </StrictMode>,
  );
}
