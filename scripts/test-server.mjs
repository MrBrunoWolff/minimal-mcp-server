import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';

const client = new Client({ name: 'server-smoke', version: '1.0.0' });
const transport = new StdioClientTransport({
  command: process.execPath,
  args: [fileURLToPath(new URL('../dist/index.js', import.meta.url))],
});
try {
  await client.connect(transport);
  const { tools } = await client.listTools();
  for (const name of ['example', 'calculate']) {
    assert.ok(
      tools.some((tool) => tool.name === name),
      `Missing tool: ${name}`
    );
  }
  console.log('Node stdio handshake and tool discovery passed.');
} finally {
  await client.close();
}
