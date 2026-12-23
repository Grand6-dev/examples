// Receives Grand6 webhooks and tells you when a price changes. Webhooks need the Pro or Business plan.
import { createServer } from 'node:http';
import { isFromGrand6, line, priceChanges } from './alert.mjs';

const { GRAND6_WEBHOOK_SECRET: secret, GRAND6_KEY: key, DISCORD_WEBHOOK_URL: discord, PORT = 8787 } = process.env;
if (!secret) {
  console.error('Set GRAND6_WEBHOOK_SECRET to the secret of your webhook (it starts with whsec_).');
  process.exit(1);
}

async function tell(delivery) {
  for (const change of priceChanges(delivery)) {
    const text = await line(change, fetch, key);
    console.log(text);
    if (discord) await fetch(discord, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ content: text, allowed_mentions: { parse: [] } }) });
  }
}

createServer((request, response) => {
  const chunks = [];
  let size = 0;
  request.on('data', (chunk) => {
    size += chunk.length;
    if (size > 1_000_000) request.destroy();
    else chunks.push(chunk);
  });
  request.on('end', () => {
    const body = Buffer.concat(chunks).toString('utf8');
    if (request.method !== 'POST' || !isFromGrand6(request.headers, body, secret)) return response.writeHead(401).end();
    // Answer at once, the API waits 10 seconds at most.
    response.writeHead(204).end();
    Promise.resolve().then(() => tell(JSON.parse(body))).catch((error) => console.error(error.message));
  });
}).listen(PORT, () => console.log(`Listening on port ${PORT}.`));
