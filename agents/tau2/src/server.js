// A2A の窓口。名刺 (agent card) を出し、届いたメッセージを Agent に渡して、答えを返す
// 使い方: node src/server.js --host 0.0.0.0 --port 9009 --card-url http://agent:9009/
import crypto from 'node:crypto';
import { parseArgs } from 'node:util';
import express from 'express';
import { AGENT_CARD_PATH } from '@a2a-js/sdk';
import { DefaultRequestHandler, InMemoryTaskStore } from '@a2a-js/sdk/server';
import { A2AExpressApp } from '@a2a-js/sdk/server/express';
import { Agent } from './agent.js';

const { values: opt } = parseArgs({
  options: {
    host: { type: 'string', default: '127.0.0.1' },
    port: { type: 'string', default: '9009' },
    'card-url': { type: 'string' },
  },
});
const url = opt['card-url'] || `http://${opt.host}:${opt.port}/`;

const card = {
  name: 'azutaku Agent (tau2)',
  description: 'A small agent built step by step for the AI Agent Lab blog (azutaku.dev).',
  protocolVersion: '0.3.0',
  version: '0.1.0',
  url,
  preferredTransport: 'JSONRPC',
  skills: [{
    id: 'tool-use',
    name: 'Tool use',
    description: 'Reads the policy and the tool list, then answers with one tool call or one reply as JSON.',
    tags: ['tool-use', 'customer-service'],
  }],
  capabilities: { streaming: false, pushNotifications: false },
  defaultInputModes: ['text'],
  defaultOutputModes: ['text'],
};

const agents = new Map(); // contextId ごとの Agent
const now = () => new Date().toISOString();

class Executor {
  async execute(ctx, bus) {
    const { taskId, contextId, userMessage, task } = ctx;
    if (!task) bus.publish({ kind: 'task', id: taskId, contextId, status: { state: 'submitted', timestamp: now() }, history: [userMessage] });

    const text = userMessage.parts.filter((p) => p.kind === 'text').map((p) => p.text).join('\n');
    if (!agents.has(contextId)) agents.set(contextId, new Agent());
    try {
      const action = await agents.get(contextId).reply(text);
      bus.publish({
        kind: 'artifact-update', taskId, contextId,
        artifact: { artifactId: crypto.randomUUID(), name: 'action', parts: [{ kind: 'text', text: JSON.stringify(action) }] },
      });
      bus.publish({ kind: 'status-update', taskId, contextId, status: { state: 'completed', timestamp: now() }, final: true });
    } catch (e) {
      console.error('[error]', e.message);
      bus.publish({
        kind: 'status-update', taskId, contextId, final: true,
        status: { state: 'failed', timestamp: now(), message: { kind: 'message', role: 'agent', messageId: crypto.randomUUID(), parts: [{ kind: 'text', text: `Agent error: ${e.message}` }] } },
      });
    }
    bus.finished();
  }

  cancelTask = async () => {};
}

const handler = new DefaultRequestHandler(card, new InMemoryTaskStore(), new Executor());
const app = new A2AExpressApp(handler).setupRoutes(express(), '');
app.listen(Number(opt.port), opt.host, () => console.log(`listening on ${opt.host}:${opt.port} (card: ${url}${AGENT_CARD_PATH})`));
