// Hourly traffic summary: classifies crawlers and counts bytes sent.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import compression from 'compression';
import { trafficMiddleware, flushTraffic, _test } from '../src/traffic.js';

test('classifies common crawlers and browsers', () => {
  assert.equal(_test.family('Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)'), 'Googlebot');
  assert.equal(_test.family('Mozilla/5.0 (compatible; bingbot/2.0)'), 'Bingbot');
  assert.equal(_test.family('Mozilla/5.0 (compatible; AhrefsBot/7.0)'), 'SEO tools');
  assert.equal(_test.family('Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/131 Safari/537.36'), 'Browser');
  assert.equal(_test.family(''), 'No user agent');
  assert.equal(_test.section('/hi/festivals/diwali/delhi'), '/festivals');
  assert.equal(_test.section('/choghadiya/delhi?x=1'), '/choghadiya');
  assert.equal(_test.section('/'), '/');
});

test('counts requests and compressed bytes per hour', async () => {
  const app = express();
  app.use(trafficMiddleware); app.use(compression());
  app.get('/festivals/x', (req, res) => res.send('a'.repeat(50000)));
  const s = app.listen(0); await new Promise((r) => s.on('listening', r));
  const url = `http://localhost:${s.address().port}/festivals/x`;
  await fetch(url, { headers: { 'user-agent': 'Googlebot/2.1' } }).then((r) => r.text());
  await fetch(url, { headers: { 'user-agent': 'Googlebot/2.1' } }).then((r) => r.text());
  await new Promise((r) => setTimeout(r, 50));
  const lines = []; flushTraffic((l) => lines.push(l));
  s.close();
  assert.match(lines[0], /Googlebot 2 req/);
  assert.match(lines[1], /\/festivals 2 req/);
  const mb = Number(/Googlebot 2 req ([\d.]+) MB/.exec(lines[0])[1]);
  assert.ok(mb < 0.05, 'compressed bytes, not the raw 100 KB');
  const again = []; flushTraffic((l) => again.push(l));
  assert.equal(again.length, 0, 'counters reset after each flush');
});
