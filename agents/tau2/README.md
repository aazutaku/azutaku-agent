# azutaku Agent (tau2)

[tau2-bench](https://agentbeats.dev/agentbeater/tau2-bench) に出すエージェントです。航空会社などの窓口役として、決まりとツールの一覧を読み、毎回ツールの呼び出しを1つか、お客さんへの返事を1つ、JSON で返します。

An agent for [tau2-bench](https://agentbeats.dev/agentbeater/tau2-bench). It plays a customer service agent: it reads the policy and the tool list, and each turn answers with one tool call or one reply, as JSON.

## 動かし方 / Run

```bash
npm ci
ANTHROPIC_API_KEY=... node src/server.js --host 0.0.0.0 --port 9009
```

- `AGENT_MODEL`: 使うモデル / model to use (default `claude-haiku-5-5`)

## 版 / Versions

| 版 / Version | 変えたこと / Change |
| --- | --- |
| 0.1.0 | 最初の版。Claude に1回聞き、JSON の形が崩れたら1回だけ言い直してもらう / First version. Asks Claude once per turn and asks again once if the JSON is broken |
