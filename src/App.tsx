import { useCallback, useEffect, useMemo, useState } from 'react';
import './styles/index.css';
import { setSoundEnabled } from './audio';
import { CARD_MAP, getCardDef } from './game/cards';
import { DEFAULT_DECK_ID, PRESET_DECKS, type DeckFaction } from './game/decks';
import type { Difficulty, GameResult } from './game/types';
import type { CustomDeck, PlayerProfile, AppSettings } from './storage';
import {
  getAllDecks,
  loadActiveDeckId,
  loadCustomDecks,
  loadProfile,
  loadSettings,
  saveActiveDeckId,
  saveCustomDecks,
  saveProfile,
  saveSettings,
  updateProfile,
} from './storage';
import { BattleScreen, type BattleConfig } from './ui/BattleScreen';
import { DeckBuilder } from './ui/DeckBuilder';
import { HomeScreen } from './ui/HomeScreen';
import { RulesModal, SettingsModal } from './ui/Modals';
import { PrepScreen } from './ui/PrepScreen';

type Screen = 'home' | 'prep' | 'deck' | 'battle';
type ModalKind = 'rules' | 'settings' | null;
type DeckDraftInput = Parameters<Parameters<typeof DeckBuilder>[0]['onSave']>[0];

function deriveFaction(cards: string[]): DeckFaction {
  const factions = new Set(cards.map((id) => getCardDef(id).faction));
  if (factions.size === 1) return Array.from(factions)[0] as DeckFaction;
  return 'mixed';
}

export function App() {
  const [screen, setScreen] = useState<Screen>('home');
  const [deckReturn, setDeckReturn] = useState<Screen>('prep');
  const [modal, setModal] = useState<ModalKind>(null);
  const [profile, setProfile] = useState<PlayerProfile>(() => loadProfile());
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());
  const [customDecks, setCustomDecks] = useState<CustomDeck[]>(() => loadCustomDecks());
  const [activeDeckId, setActiveDeckId] = useState<string>(() => loadActiveDeckId());
  const [battleConfig, setBattleConfig] = useState<BattleConfig | null>(null);
  const [battleSession, setBattleSession] = useState(0);

  const decks = useMemo(() => getAllDecks(customDecks), [customDecks]);

  useEffect(() => {
    saveProfile(profile);
  }, [profile]);

  useEffect(() => {
    saveSettings(settings);
    setSoundEnabled(settings.sound);
  }, [settings]);

  useEffect(() => {
    saveCustomDecks(customDecks);
  }, [customDecks]);

  useEffect(() => {
    saveActiveDeckId(activeDeckId);
  }, [activeDeckId]);

  useEffect(() => {
    if (!decks.some((deck) => deck.id === activeDeckId)) setActiveDeckId(DEFAULT_DECK_ID);
  }, [decks, activeDeckId]);

  const handleToggleSound = () => setSettings((prev) => ({ ...prev, sound: !prev.sound }));

  const handleChangeDifficulty = (difficulty: Difficulty) =>
    setSettings((prev) => ({ ...prev, ai: { ...prev.ai, difficulty } }));

  const handleChangeMode = (mode: 'local' | 'llm') =>
    setSettings((prev) => ({ ...prev, ai: { ...prev.ai, mode } }));

  const openDeckBuilder = (from: Screen) => {
    setDeckReturn(from === 'home' ? 'home' : 'prep');
    setScreen('deck');
  };

  const handleSaveDeck = (input: DeckDraftInput) => {
    const cards: string[] = Array.from(new Set(input.cards)).filter((id) => {
      const def = CARD_MAP[id];
      return Boolean(def) && !def.token;
    });
    const name = input.name.trim().slice(0, 16) || '未命名牌组';
    const existing = input.id
      ? customDecks.find((deck) => deck.id === input.id)
      : customDecks.find((deck) => deck.name === name);
    const id = existing ? existing.id : `custom-${Date.now().toString(36)}-${Math.floor(Math.random() * 1000)}`;
    const deck: CustomDeck = {
      id,
      name,
      faction: deriveFaction(cards),
      tagline: '自拟 · 主公亲编',
      description: '主公亲自编成的十二员武将，自出机杼。',
      cards: cards.slice(0, 12),
    };
    setCustomDecks((prev) =>
      existing ? prev.map((item) => (item.id === id ? deck : item)) : [...prev, deck],
    );
    setActiveDeckId(id);
  };

  const handleStartBattle = () => {
    const selected = decks.find((deck) => deck.id === activeDeckId) ?? decks[0];
    if (!selected) return;
    const pool = PRESET_DECKS.filter((deck) => deck.id !== selected.id);
    const enemyDeck = pool[Math.floor(Math.random() * pool.length)] ?? PRESET_DECKS[0];
    setBattleConfig({
      playerDeck: selected.cards,
      enemyDeck: enemyDeck.cards,
      playerDeckName: selected.name,
      enemyDeckName: enemyDeck.name,
      difficulty: settings.ai.difficulty,
      aiMode: settings.ai.mode,
    });
    setBattleSession((session) => session + 1);
    setScreen('battle');
  };

  const handleBattleResult = useCallback((result: GameResult) => {
    setProfile((prev) => updateProfile(prev, result));
  }, []);

  return (
    <div className="app">
      {screen === 'home' ? (
        <HomeScreen
          profile={profile}
          soundOn={settings.sound}
          onToggleSound={handleToggleSound}
          onPlay={() => setScreen('prep')}
          onDeckBuilder={() => openDeckBuilder('home')}
          onOpenRules={() => setModal('rules')}
          onOpenSettings={() => setModal('settings')}
        />
      ) : null}

      {screen === 'prep' ? (
        <PrepScreen
          decks={decks}
          activeDeckId={activeDeckId}
          onSelectDeck={setActiveDeckId}
          aiSettings={settings.ai}
          onChangeDifficulty={handleChangeDifficulty}
          onChangeMode={handleChangeMode}
          onOpenSettings={() => setModal('settings')}
          onDeckBuilder={() => openDeckBuilder('prep')}
          onStart={handleStartBattle}
          onBack={() => setScreen('home')}
        />
      ) : null}

      {screen === 'deck' ? (
        <DeckBuilder
          decks={decks}
          activeDeckId={activeDeckId}
          onSave={handleSaveDeck}
          onBack={() => setScreen(deckReturn)}
        />
      ) : null}

      {screen === 'battle' && battleConfig ? (
        <BattleScreen
          key={battleSession}
          config={battleConfig}
          llm={settings.ai.llm}
          profile={profile}
          onResult={handleBattleResult}
          onExit={(target) => setScreen(target)}
          onOpenRules={() => setModal('rules')}
          onOpenSettings={() => setModal('settings')}
        />
      ) : null}

      <RulesModal open={modal === 'rules'} onClose={() => setModal(null)} />
      <SettingsModal
        open={modal === 'settings'}
        settings={settings}
        onChange={setSettings}
        onClose={() => setModal(null)}
      />
    </div>
  );
}
