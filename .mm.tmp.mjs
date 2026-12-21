import { chromium } from '@playwright/test';
import { readFileSync, writeFileSync } from 'node:fs';
const S = '/private/tmp/claude-501/s/257980356889/scratchpad';
const md = readFileSync('README.md', 'utf8');
const blocks = [...md.matchAll(/```mermaid\n([\s\S]*?)```/g)].map(m => m[1]);
const theme = process.argv[2] || 'default';
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1000, height: 800 } });
await p.setContent(`<html><body style="background:${theme==='dark'?'#0d1117':'#fff'};margin:0"><div id=o></div></body></html>`);
await p.addScriptTag({ path: S + '/mm/node_modules/mermaid/dist/mermaid.min.js' });
const results = await p.evaluate(async ({ blocks, theme }) => {
  mermaid.initialize({ startOnLoad: false, theme, securityLevel: 'strict' });
  const out = [];
  for (let i = 0; i < blocks.length; i++) {
    try {
      const { svg } = await mermaid.render('d' + i, blocks[i]);
      out.push({ i, ok: !svg.includes('Syntax error'), head: blocks[i].split('\n')[0], svg });
    } catch (e) { out.push({ i, ok: false, head: blocks[i].split('\n')[0], err: String(e.message || e).slice(0, 300) }); }
  }
  return out;
}, { blocks, theme });
for (const r of results) {
  console.log(r.i, r.ok ? 'OK ' : 'ERR', r.head, r.err || '');
  if (r.svg) writeFileSync(`${S}/mmout/${theme}-${String(r.i).padStart(2,'0')}.svg`, r.svg);
}
await b.close();
