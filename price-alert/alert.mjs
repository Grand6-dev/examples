import { createHmac, timingSafeEqual } from 'node:crypto';

/** Checks the signature of a delivery (Standard Webhooks). */
export function isFromGrand6(headers, rawBody, secret, now = Date.now()) {
  const id = headers['webhook-id'];
  const timestamp = headers['webhook-timestamp'];
  if (!id || !(Math.abs(now / 1000 - Number(timestamp)) < 300)) return false;
  const key = Buffer.from(secret.replace('whsec_', ''), 'base64');
  const expected = Buffer.from(createHmac('sha256', key).update(`${id}.${timestamp}.${rawBody}`).digest('base64'));
  return (headers['webhook-signature'] ?? '').split(' ').some((part) => {
    const given = Buffer.from(part.replace(/^v1,/, ''));
    return given.length === expected.length && timingSafeEqual(given, expected);
  });
}

/** The entries of a delivery whose price changed. */
export function priceChanges(delivery) {
  return (delivery.data ?? []).filter((change) => change.item_type === 'entity' && change.op === 'update' && change.fields?.includes('attrs.price'));
}

/** The delivery holds only the names of the changed fields, so the new price is read from the API. */
export async function line(change, send = fetch, key = undefined) {
  const response = await send(`https://api.grand6.dev/v1/entities/${encodeURIComponent(change.item_id)}`, { headers: key ? { 'x-api-key': key } : {} });
  const body = await response.json();
  if (!response.ok) throw new Error(body.error.message);
  const { name, attrs } = body.data;
  return typeof attrs.price === 'number' ? `${name} now costs $${attrs.price.toLocaleString('en-US')}` : `${name} has no price now`;
}
