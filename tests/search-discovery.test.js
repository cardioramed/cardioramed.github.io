const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const robots = fs.readFileSync(path.join(root, 'robots.txt'), 'utf8');
const sitemap = fs.readFileSync(path.join(root, 'sitemap.xml'), 'utf8');
const origin = 'https://www.cardioramed.com/';

for (const agent of ['OAI-SearchBot', 'GPTBot', '*']) {
  const group = robots.split(/\r?\n\r?\n/).find((entry) => entry.includes(`User-agent: ${agent}\n`));
  assert.ok(group, `${agent} must have its own robots.txt group`);
  assert.match(group, /^Allow:\s*\/\s*$/m, `${agent} can crawl the site`);
  assert.doesNotMatch(group, /^Disallow:\s*\/\s*$/m);
}
assert.match(robots, /^Sitemap: https:\/\/www\.cardioramed\.com\/sitemap\.xml$/m);
assert.match(sitemap, /<urlset xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9">/);
assert.deepEqual([...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1]), [origin]);

assert.match(html, /<link rel="canonical" href="https:\/\/www\.cardioramed\.com\/">/);
assert.match(html, /<meta name="description" content="[^"]+">/);
assert.match(html, /<meta property="og:url" content="https:\/\/www\.cardioramed\.com\/">/);
assert.match(html, /<meta name="twitter:card" content="summary">/);
assert.doesNotMatch(html, /<meta\s+[^>]*(?:name|http-equiv)=["'](?:robots|googlebot|x-robots-tag)["'][^>]*content=["'][^"']*(?:noindex|nofollow)/i);
const structuredData = html.match(/<script type="application\/ld\+json">\s*([\s\S]*?)\s*<\/script>/);
assert.ok(structuredData, 'structured data is in the initial HTML');
const graph = JSON.parse(structuredData[1])['@graph'];
assert.ok(graph.some((item) => item['@type'] === 'Organization' && item.url === origin));
assert.ok(graph.some((item) => item['@type'] === 'WebSite' && item.url === origin));

const overview = html.match(/<section id="view-overview" class="view-panel active[\s\S]*?(?=<!--\s*HUMANX\s*-->)/i);
assert.ok(overview, 'the public overview is in the initial HTML');
assert.match(overview[0], /Learn Smarter\./);
assert.match(overview[0], /clinical cases, AI tutoring/);
assert.match(overview[0], /Medical Q-Bank/);
assert.doesNotMatch(html, /GLOBAL UNIVERSITIES|Your Country\. Your University\. Your Medical Journey\.|EXPLORE UNIVERSITIES/);
assert.doesNotMatch(html, /\/universities\//);
assert.equal(fs.existsSync(path.join(root, 'universities')), false, 'the university site is removed');
console.log('Search discovery checks passed.');
