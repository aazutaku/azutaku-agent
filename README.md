# azutaku Agent

ブログ [AI Agent Lab by azutaku](https://azutaku.dev/) で、少しずつ作って大会に出しているエージェントです。[AgentBeats](https://agentbeats.dev/) のベンチマークに出しています。

The agents I build step by step for the [AI Agent Lab by azutaku](https://azutaku.dev/en/) blog, and enter on [AgentBeats](https://agentbeats.dev/).

## エージェント / Agents

| フォルダ / Folder | 出る先 / Benchmark | イメージ / Image |
| --- | --- | --- |
| [agents/tau2](agents/tau2) | tau2-bench | `ghcr.io/aazutaku/azutaku-agent/tau2` |

## 決まり / Rules

- エージェントごとにフォルダを分ける。共通にしたいコードが出てきたら、そのときに `shared/` を作る
- `main` に push すると、変わったエージェントのイメージ (`latest`) を作り直す。`<フォルダ名>-v0.1.0` のタグで版を作る
- API キーはリポジトリに入れない。動かすときに環境変数 `ANTHROPIC_API_KEY` で渡す

One folder per agent. Pushing to `main` rebuilds the `latest` image of the agents that changed, and a tag like `tau2-v0.1.0` builds a version. API keys are never stored here; pass `ANTHROPIC_API_KEY` at run time.
