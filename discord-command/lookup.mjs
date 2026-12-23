const key = process.env.GRAND6_KEY;

/** Asks the Grand6 API. Works without a key for 60 requests an hour. */
export async function search(words) {
  const query = new URLSearchParams({ q: words, limit: '5' });
  const response = await fetch(`https://api.grand6.dev/v1/search?${query}`, { headers: key ? { 'X-API-Key': key } : {} });
  const body = await response.json();
  if (!response.ok) throw new Error(body.error.message);
  return body.data;
}

/** The message for Discord, at most 2,000 characters. */
export function format(words, results) {
  if (!results.length) return `Nothing found for "${words}".`;
  const lines = results.map((r) => `**${r.name}** (${(r.kind ?? r.type).replaceAll('_', ' ')})${r.summary ? `: ${r.summary}` : ''}`);
  return `${lines.join('\n').slice(0, 1800)}\n-# [Data by Grand6](<https://grand6.dev>)`;
}
