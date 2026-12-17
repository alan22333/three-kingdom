import { useEffect, useState } from 'react';
import { testLLMConnection } from '../game/ai/llm';
import { LOCATION_LIST } from '../game/locations';
import type { LLMSettings } from '../game/ai/types';
import type { AppSettings } from '../storage';
import { Modal } from './Modal';

export function RulesModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="兵法要诀"
      subtitle="六回合 · 三处战场 · 十二员武将"
      wide
      actions={
        <button type="button" className="btn btn--primary" onClick={onClose}>
          知道了
        </button>
      }
    >
      <div className="rules">
        <section className="rule-block">
          <h3>胜负之法</h3>
          <p>
            对局共 <strong>6 个回合</strong>。终局时三处战场分别比较双方战力，较高者占领；占领
            <strong>两处及以上</strong>者获胜。若双方各占一处、第三处打平，则比较三处总战力，仍平则为和局。
          </p>
        </section>
        <section className="rule-block">
          <h3>回合与军令</h3>
          <p>
            起手 3 张牌，第 1 回合开始即抽 1 张，此后每回合开始各抽 1 张。第 N 回合拥有 N
            点<strong>军令</strong>（不累积），每回合可打出任意多张牌，只要总费用不超过军令。
          </p>
        </section>
        <section className="rule-block">
          <h3>翻牌与优先权</h3>
          <p>
            你打出的牌先暗置，点击「结束回合」后双方同时翻牌：按战场 1→2→3、每个战场内由拥有<strong>优先权</strong>的一方先翻，再按出牌顺序结算。「揭示」效果在翻面时立即生效，「持续」效果在翻面后持续生效。
          </p>
          <p>
            每回合开始时，全场总战力较高的一方获得优先权；相等则随机。优先权只决定同地点翻牌先后。
          </p>
        </section>
        <section className="rule-block">
          <h3>探明战场与落子</h3>
          <p>
            三处战场分别在第 1、2、3 回合开始时探明；未探明的战场不能落子。每方在每个战场最多
            <strong>4 张牌</strong>（虎牢关为每方 1 张）。点击手牌选中，再点击高亮的战场即可落子；也可直接拖拽手牌到战场。悬停战场上的牌可查看完整效果。
          </p>
        </section>
        <section className="rule-block">
          <h3>加注与撤军</h3>
          <p>
            每方每局可<strong>加注一次</strong>，使本局彩头翻倍（×1→×2→×4）。双方都曾加注且打完第 6
            回合，终局彩头再翻倍至 ×8。任一方撤军，对方立即按<strong>当前彩头</strong>赢得军功。彩头只影响军功，不影响胜负。
          </p>
        </section>
        <section className="rule-block">
          <h3>关键词</h3>
          <div className="rules-keywords">
            <span><b>揭示</b> 翻面时触发一次</span>
            <span><b>持续</b> 翻面后一直生效</span>
            <span><b>衍生</b> 战斗中生成、不入牌组</span>
            <span><b>不屈</b> 不受敌方减益影响（仍可被摧毁）</span>
          </div>
        </section>
        <section className="rule-block rule-block--locations">
          <h3>十二处战场</h3>
          <ul className="rules-location-list">
            {LOCATION_LIST.map((loc) => (
              <li key={loc.id}>
                <strong>{loc.region}·{loc.epithet}</strong>
                <span>{loc.text}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </Modal>
  );
}

export function SettingsModal({
  open,
  settings,
  onChange,
  onClose,
}: {
  open: boolean;
  settings: AppSettings;
  onChange: (next: AppSettings) => void;
  onClose: () => void;
}) {
  const [draft, setDraft] = useState<AppSettings>(settings);
  const [showKey, setShowKey] = useState(false);
  const [test, setTest] = useState<{ status: 'idle' | 'testing' | 'ok' | 'error'; message: string }>({
    status: 'idle',
    message: '',
  });

  useEffect(() => {
    if (!open) return;
    setDraft(settings);
    setShowKey(false);
    setTest({ status: 'idle', message: '' });
  }, [open, settings]);

  const updateLlm = (patch: Partial<LLMSettings>) => {
    setDraft((prev) => ({ ...prev, ai: { ...prev.ai, llm: { ...prev.ai.llm, ...patch } } }));
  };

  const handleTest = async () => {
    setTest({ status: 'testing', message: '正在叩问军师……' });
    const result = await testLLMConnection({ ...draft.ai.llm, enabled: true });
    setTest({ status: result.ok ? 'ok' : 'error', message: result.message });
  };

  const handleSave = () => {
    onChange(draft);
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="军师设置"
      subtitle="视听偏好与大模型军师接入"
      actions={
        <>
          <button type="button" className="btn btn--ghost" onClick={onClose}>
            取消
          </button>
          <button type="button" className="btn btn--primary" onClick={handleSave}>
            保存设置
          </button>
        </>
      }
    >
      <div className="settings">
        <section className="settings-block">
          <h3>视听</h3>
          <div className="settings-row">
            <div>
              <strong>对局音效</strong>
              <p>用 WebAudio 合成的鼓点、翻牌与锣声，无外部音频文件。</p>
            </div>
            <button
              type="button"
              className={`switch${draft.sound ? ' is-on' : ''}`}
              role="switch"
              aria-checked={draft.sound}
              aria-label="对局音效"
              onClick={() => setDraft((prev) => ({ ...prev, sound: !prev.sound }))}
            >
              <span>{draft.sound ? '开' : '静'}</span>
            </button>
          </div>
        </section>

        <section className="settings-block">
          <div className="settings-block__head">
            <h3>大模型军师</h3>
            <span className="settings-tag">OpenAI 兼容接口</span>
          </div>
          <p className="settings-note">
            在备战界面选择「大模型军师」后启用。请求发送至 <code>接口地址 + /chat/completions</code>；密钥仅保存在本机浏览器，不会上传到其他服务。若接口未开启跨域（CORS），或请求超时、返回非法行动，对局会自动回退到本地启发式军师。
          </p>
          <div className="settings-local">
            <span>
              本地 Ollama：接口地址填 <code>http://127.0.0.1:11434/v1</code>，模型如{' '}
              <code>qwen2.5:0.5b</code>（先执行 <code>ollama pull qwen2.5:0.5b</code>，密钥可留空）。
            </span>
            <button
              type="button"
              className="btn btn--ghost btn--sm"
              onClick={() =>
                updateLlm({ baseUrl: 'http://127.0.0.1:11434/v1', model: 'qwen2.5:0.5b', apiKey: '' })
              }
            >
              填入 Ollama 预设
            </button>
          </div>
          <div className="settings-grid">
            <label className="field settings-grid__full">
              <span className="field__label">接口地址</span>
              <input
                className="input"
                type="url"
                value={draft.ai.llm.baseUrl}
                onChange={(event) => updateLlm({ baseUrl: event.target.value })}
                placeholder="https://api.openai.com/v1"
                spellCheck={false}
              />
              <span className="field__hint">可填 OpenAI、DeepSeek、通义、Kimi 或本地 Ollama / vLLM 的兼容地址。</span>
            </label>
            <label className="field settings-grid__full">
              <span className="field__label">
                模型名称
                <span className="field__hint">如 gpt-4o-mini、deepseek-chat、qwen-plus</span>
              </span>
              <input
                className="input"
                type="text"
                value={draft.ai.llm.model}
                onChange={(event) => updateLlm({ model: event.target.value })}
                placeholder="gpt-4o-mini"
                spellCheck={false}
              />
            </label>
            <label className="field settings-grid__full">
              <span className="field__label">
                API 密钥
                <button type="button" className="settings-link" onClick={() => setShowKey((v) => !v)}>
                  {showKey ? '隐藏' : '显示'}
                </button>
              </span>
              <input
                className="input"
                type={showKey ? 'text' : 'password'}
                value={draft.ai.llm.apiKey}
                onChange={(event) => updateLlm({ apiKey: event.target.value })}
                placeholder="本地模型可留空"
                autoComplete="off"
                spellCheck={false}
              />
            </label>
            <label className="field">
              <span className="field__label">响应超时（毫秒）</span>
              <input
                className="input"
                type="number"
                min={1000}
                max={60000}
                step={1000}
                value={draft.ai.llm.timeoutMs}
                onChange={(event) =>
                  updateLlm({ timeoutMs: Math.max(1000, Math.min(60000, Number(event.target.value) || 12000)) })
                }
              />
            </label>
            <label className="field">
              <span className="field__label">温度</span>
              <input
                className="input"
                type="number"
                min={0}
                max={1.5}
                step={0.1}
                value={draft.ai.llm.temperature}
                onChange={(event) =>
                  updateLlm({ temperature: Math.max(0, Math.min(1.5, Number(event.target.value) || 0)) })
                }
              />
            </label>
          </div>
          <div className="settings-test">
            <button
              type="button"
              className="btn btn--ghost btn--sm"
              onClick={handleTest}
              disabled={test.status === 'testing'}
            >
              {test.status === 'testing' ? '推演中…' : '测试连接'}
            </button>
            <span className={`settings-test__result settings-test__result--${test.status}`} role="status">
              {test.message}
            </span>
          </div>
        </section>
      </div>
    </Modal>
  );
}
