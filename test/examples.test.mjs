import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHmac } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { format, search } from '../discord-command/lookup.mjs';
import { isFromGrand6, line, priceChanges } from '../price-alert/alert.mjs';

const file = (path) => new URL(`../${path}`, import.meta.url);

/** The free limit counts per address, and the machines of the CI share theirs. Then the test is skipped. */
async function live(t, path) {
  const response = await fetch(`https://api.grand6.dev${path}`);
  if (response.status === 429) return t.skip('the free limit is used up');
  assert.equal(response.status, 200, path);
  return response.json();
}

for (const page of ['map-embed/index.html', 'safe-finder/index.html']) {
  test(`${page} has code that can be read and shows the credit`, async () => {
    const html = await readFile(file(page), 'utf8');
    const [, code] = html.match(/<script type="module">([\s\S]*?)<\/script>/);
    const result = spawnSync(process.execPath, ['--input-type=module', '--check'], { input: code, encoding: 'utf8' });
    assert.equal(result.status, 0, result.stderr);
    assert.ok(html.includes('https://grand6.dev'));
  });
}

test('the map example gets points', async (t) => {
  const html = await readFile(file('map-embed/index.html'), 'utf8');
  const [, path] = html.match(/https:\/\/api\.grand6\.dev(\/v1\/map[^']*)/);
  const points = await live(t, path);
  if (!points) return;
  assert.ok(points.features.length > 0);
  assert.equal(points.features[0].geometry.type, 'Point');
});

test('the safe finder gets codes', async (t) => {
  const body = await live(t, '/v1/safes?q=laundry&limit=20&fields=name,attrs.code,attrs.where');
  if (body) assert.ok(body.data.some((safe) => safe.name && safe.attrs.code));
});

test('the bot finds something and writes a message that Discord takes', async (t) => {
  const results = await search('coupe').catch((error) => (/limit/i.test(error.message) ? null : Promise.reject(error)));
  if (!results) return t.skip('the free limit is used up');
  assert.match(format('coupe', results), /^\*\*.+\*\* \(/);
  assert.ok(format('x', Array(5).fill({ name: 'n'.repeat(900), kind: 'easter_egg', summary: null })).length <= 2000);
  assert.equal(format('zzz', []), 'Nothing found for "zzz".');
});

test('the bot says what is missing when it has no token', () => {
  const { DISCORD_TOKEN, ...env } = process.env;
  const result = spawnSync(process.execPath, [fileURLToPath(file('discord-command/bot.mjs'))], { env, encoding: 'utf8' });
  assert.equal(result.status, 1);
  assert.match(result.stderr, /DISCORD_TOKEN/);
});

test('the price alert takes only signed deliveries and price changes', async () => {
  const secret = `whsec_${Buffer.from('test secret').toString('base64')}`;
  const body = JSON.stringify({ data: [{ item_type: 'entity', op: 'update', item_id: 'wpn_x', fields: ['attrs.price'] }, { item_type: 'entity', op: 'update', item_id: 'wpn_y', fields: ['name'] }] });
  const timestamp = String(Math.floor(Date.now() / 1000));
  const signature = createHmac('sha256', 'test secret').update(`msg_1.${timestamp}.${body}`).digest('base64');
  const headers = { 'webhook-id': 'msg_1', 'webhook-timestamp': timestamp, 'webhook-signature': `v1,${signature}` };
  assert.ok(isFromGrand6(headers, body, secret));
  assert.ok(!isFromGrand6(headers, `${body} `, secret));
  const [change, ...rest] = priceChanges(JSON.parse(body));
  assert.equal(rest.length, 0);
  const send = async () => Response.json({ data: { name: 'ADB FRA', attrs: { price: 2900 } } });
  assert.equal(await line(change, send), 'ADB FRA now costs $2,900');
});
