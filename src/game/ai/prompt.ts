import type { Difficulty } from '../types';
import { buildAIView } from './view';
import type { AIView } from './types';

export interface ChatMessage {
  role: 'system' | 'user';
  content: string;
}

export const GAME_RULES_BRIEF = [
  '这是单机卡牌对战《三国：裂土》，规则来自 Snap：',
  '1. 共 6 个回合，第 N 回合有 N 点军令（能量），不可累积；每回合可打出任意多张牌，只要总费用不超过军令。',
  '2. 有 3 处战场。第 1 回合只开放第 1 处，第 2、3 回合再依次开放第 2、3 处；未开放的地点不能出牌。每方在每个地点最多 4 张牌（虎牢关为每方 1 张）。',
  '3. 你本回合打出的牌先暗置，回合结束时与玩家同时翻牌。每处按「地点 1→2→3、每个地点优先权一方先翻、再按出牌顺序」结算；卡牌翻面时触发「揭示」效果，之后「持续」效果生效。',
  '4. 回合 6 结束后按有效总战力判定每个地点归属；较高者占领；占领 2 处及以上者获胜。若各占 1 处且第三处打平，比较三处总战力，仍平则平局。',
  '5. 每方每局可加注一次，使本局彩头翻倍（×1→×2→×4）；双方都加注且打完第 6 回合，终局彩头再翻倍至 ×8。任一方撤军则对方按当前彩头获胜。',
  '6. 你的输入只包含公开场面与你自己的手牌；不要假设能看到玩家手牌。',
].join('\n');

export const OUTPUT_CONTRACT = [
  '只输出一个 JSON 对象，不要输出 Markdown、思考过程或额外解释，总长度不超过 200 字。格式：',
  '{"plays":[{"cardUid":"手牌中的uid","location":0}],"snap":false,"retreat":false,"quote":"不超过30字的军师评语","reasoning":"不超过80字的简短理由"}',
  '要求：plays 必须严格从 legalMoves 中选取（cardUid + location）；按顺序执行，总费用不得超过 energy；若 legalMoves 为空，plays 写 []。不要编造 uid。',
  'quote 与 reasoning 各不超过 40 字，必须是你自己的战术判断，不要复述规则原文；quote 要像三国军师的口吻；不确定时 snap=false、retreat=false。',
].join('\n');

const DIFFICULTY_PERSONA: Record<Difficulty, string> = {
  easy: '你是一位初出茅庐的年轻参军，判断偶有失误，不擅加注，但必须遵守规则并尽量出牌。',
  normal: '你是一位沉稳的老将，重视占住两处战场、费用曲线与地点效果，会在明显优势时加注。',
  hard: '你是一位算无遗策的军师，善于利用武将联动、地点效果、先后手与终局彩头，优势时敢于加注、劣势时懂得保存实力。',
};

export function formatLegalMoves(view: AIView): string {
  if (view.legalMoves.length === 0) return '本回合没有任何合法出牌：plays 必须写 []。';
  const items = view.legalMoves
    .map(
      (move, index) =>
        `${index + 1}. cardUid="${move.cardUid}" location=${move.location}（${move.cardName}→${move.locationName}，费${move.cost}）`,
    )
    .join('；');
  return `本回合合法行动（cardUid 与 location 必须原样复制，按顺序执行且总费用不超过 ${view.energy}）：${items}`;
}

export function buildLLMMessages(
  state: Parameters<typeof buildAIView>[0],
  difficulty: Difficulty,
): ChatMessage[] {
  const view = buildAIView(state, difficulty, 'enemy');
  const system = [
    '你正在《三国：裂土》中担任电脑一方的军师。',
    GAME_RULES_BRIEF,
    OUTPUT_CONTRACT,
    DIFFICULTY_PERSONA[difficulty],
  ].join('\n\n');
  const user = [
    '请根据以下本回合决策视图做出最优决策，直接返回 JSON：',
    JSON.stringify(view),
    formatLegalMoves(view),
    '位置索引 0/1/2 对应 locations 中的 index；若想在同一回合打出多张牌，请按出牌顺序依次列出，总费用不得超过 energy。',
  ].join('\n');
  return [
    { role: 'system', content: system },
    { role: 'user', content: user },
  ];
}
