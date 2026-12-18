// 考える中身。届いた文を会話に足し、Claude に1回聞いて、ツールの呼び出しを1つ返す
// ツールを実際に動かすのは相手 (tau2-bench) の側なので、こちらは選んで引数を決めるだけ
import Anthropic from '@anthropic-ai/sdk';

const MODEL = process.env.AGENT_MODEL || 'claude-haiku-5-5';
const MAX_TOKENS = 16000;

// 相手の課題は英語なので、指示も英語で書く
const SYSTEM = [
  'You are a customer service agent. Follow the policy and the tool instructions given in the messages.',
  'Every reply must be exactly one JSON object of the form {"name": "<tool name>", "arguments": {...}}.',
  'To talk to the customer, use {"name": "respond", "arguments": {"content": "<what you say>"}}.',
  'Do not write anything before or after the JSON.',
].join(' ');

const client = new Anthropic();

// 返事から最初の JSON オブジェクトを取り出す。取れなければ null
export function extractAction(text) {
  const s = text.trim().replace(/^```(?:json)?\s*|\s*```$/g, '');
  for (let i = s.indexOf('{'); i !== -1; i = s.indexOf('{', i + 1)) {
    // 閉じかっこの候補を後ろから順に試す
    for (let j = s.lastIndexOf('}'); j > i; j = s.lastIndexOf('}', j - 1)) {
      try {
        const obj = JSON.parse(s.slice(i, j + 1));
        if (obj && typeof obj.name === 'string') return { name: obj.name, arguments: obj.arguments ?? {} };
      } catch { /* 次の候補へ */ }
    }
  }
  return null;
}

// 1つの会話 (context) ごとに1つ作る。会話の履歴はここに持つ
export class Agent {
  messages = [];

  async ask() {
    const res = await client.messages.create({ model: MODEL, max_tokens: MAX_TOKENS, system: SYSTEM, messages: this.messages });
    const u = res.usage;
    console.log(`[usage] model=${MODEL} in=${u.input_tokens} out=${u.output_tokens} stop=${res.stop_reason}`);
    this.messages.push({ role: 'assistant', content: res.content });
    return res.content.filter((b) => b.type === 'text').map((b) => b.text).join('');
  }

  async reply(userText) {
    this.messages.push({ role: 'user', content: userText });
    let text = await this.ask();
    let action = extractAction(text);
    if (!action) {
      // 形が崩れたら、1回だけ言い直してもらう
      this.messages.push({ role: 'user', content: 'Reply with exactly one JSON object and nothing else.' });
      text = await this.ask();
      action = extractAction(text);
    }
    return action ?? { name: 'respond', arguments: { content: text.trim() } };
  }
}
