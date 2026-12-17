// Hourly traffic summary in the logs: requests and bytes sent, by visitor type (search bots,
// AI crawlers, other bots, people) and by section of the site. Render does not show which crawlers
// use the bandwidth, so this does. Nothing about a visitor is stored beyond these counters.
const FAMILIES = [
  ['Googlebot', /googlebot|google-inspectiontool|googleother|adsbot-google|mediapartners-google/i],
  ['Bingbot', /bingbot|msnbot|bingpreview/i],
  ['Yandex', /yandex/i],
  ['Applebot', /applebot/i],
  ['DuckDuckBot', /duckduckbot/i],
  ['Baidu', /baiduspider/i],
  ['Seznam/Naver', /seznambot|yeti\//i],
  ['GPTBot/OpenAI', /gptbot|oai-searchbot|chatgpt-user/i],
  ['ClaudeBot', /claudebot|claude-searchbot|claude-user|anthropic/i],
  ['PerplexityBot', /perplexity/i],
  ['Meta', /facebookexternalhit|meta-externalagent|facebookbot/i],
  ['SEO tools', /ahrefsbot|semrushbot|mj12bot|dotbot|dataforseo|serpstat|blexbot|petalbot|bytespider/i],
  ['Uptime/health', /render\/health|uptime|pingdom|betteruptime|statuscake/i],
  ['Other bot', /bot|crawl|spider|slurp|fetch|python-requests|curl|wget|go-http|axios|node-fetch|headless/i],
];
const family = (ua) => { if (!ua) return 'No user agent'; for (const [n, r] of FAMILIES) if (r.test(ua)) return n; return 'Browser'; };
const section = (p) => {
  const seg = p.split('?')[0].split('/').filter(Boolean);
  const first = /^[a-z]{2}$/.test(seg[0] || '') && seg.length > 1 ? seg[1] : seg[0];
  return first ? '/' + first : '/';
};

let byFamily = new Map();
let bySection = new Map();
const bump = (m, k, bytes) => { const v = m.get(k) || { n: 0, b: 0 }; v.n++; v.b += bytes; m.set(k, v); };

export function trafficMiddleware(req, res, next) {
  // Bytes actually written to the connection for this response (after compression, headers included).
  const sock = req.socket; const start = sock ? sock.bytesWritten : 0;
  res.on('finish', () => {
    const bytes = sock ? Math.max(0, sock.bytesWritten - start) : Number(res.getHeader('content-length')) || 0;
    bump(byFamily, family(req.get('user-agent')), bytes);
    bump(bySection, section(req.path || req.url || '/'), bytes);
  });
  next();
}

const fmt = (m, top) => [...m].sort((a, b) => b[1].b - a[1].b || b[1].n - a[1].n).slice(0, top)
  .map(([k, v]) => `${k} ${v.n} req ${(v.b / 1048576).toFixed(1)} MB`).join(' | ');

export function flushTraffic(log = console.log) {
  if (!byFamily.size) return;
  log(`Traffic (last hour) by visitor: ${fmt(byFamily, 10)}`);
  log(`Traffic (last hour) by section: ${fmt(bySection, 8)}`);
  byFamily = new Map(); bySection = new Map();
}

export function startTrafficLog() {
  setInterval(() => flushTraffic(), 3600000).unref();
}
export const _test = { family, section };
