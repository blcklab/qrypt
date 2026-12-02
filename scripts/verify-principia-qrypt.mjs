import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { createServer } from 'node:http';
import { resolve, relative, sep } from 'node:path';
import { pathToFileURL } from 'node:url';

const manifest = JSON.parse(await readFile('.principia/playground.json', 'utf8'));
const fixtures = [];
const expectedVersion = '0.1.0';
const allowedTags = 'div section article header footer main nav aside button input textarea select option label fieldset legend pre code span p br strong em small mark h1 h2 h3 h4 h5 h6 ul ol li table caption colgroup col thead tbody tfoot tr th td details summary progress meter canvas'.split(' ');
const allowedAttributes = 'id class title role aria-label aria-hidden aria-live aria-controls aria-expanded aria-pressed aria-selected type name value placeholder disabled readonly checked selected multiple required min max step rows cols for open width height colspan rowspan scope'.split(' ');

for (const plugin of manifest.plugins) {
  for (const asset of [plugin.asset, ...plugin.imports.map(entry => entry.asset)]) {
    assert.equal(asset.version, expectedVersion);
    assert.equal(asset.package, '@blcklab/qrypt');
    assert.match(asset.path, /^dist\/[a-z]+\.js$/);
  }

  for (const example of plugin.examples) {
    const folder = `${plugin.examplesRoot}/${example.id}`;
    const html = await readFile(`${folder}/index.html`, 'utf8');
    const css = await readFile(`${folder}/style.css`, 'utf8');
    const source = await readFile(`${folder}/main.js`, 'utf8');
    const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
    assert.equal(new Set(ids).size, ids.length);
    assert.ok(ids.every(id => id.startsWith('qrypt-')));
    for (const [, name] of source.matchAll(/\b(?:element|listen)\('([^']+)'/g)) {
      assert.ok(ids.includes(`qrypt-${name}`), `${example.id}: missing ${name}`);
    }
    for (const [, tag] of html.matchAll(/<([a-z][a-z0-9]*)\b/gi)) {
      assert.ok(allowedTags.includes(tag), `${example.id}: forbidden tag ${tag}`);
    }
    assert.ok(!/@import\b|url\s*\(|expression\s*\(|(?:https?:)?\/\/|(?:javascript|data)\s*:|behavior\s*:|-moz-binding/i.test(css));
    const check = spawnSync(process.execPath, ['--input-type=module', '--check'], {
      input: source,
      encoding: 'utf8',
    });
    assert.equal(check.status, 0, check.stderr);
    fixtures.push({ id: example.id, html, css, source, ids, asset: plugin.asset, imports: plugin.imports });
    console.log(`PASS ${example.id}: static DOM and syntax contract`);
  }
}

const [packageDirectory, principiaDirectory] = process.argv.slice(2);
if (!packageDirectory) {
  console.log('Static checks only. Supply an installed Qrypt package directory to test the release.');
  process.exit(0);
}

const packageRoot = resolve(packageDirectory);
const metadata = JSON.parse(await readFile(resolve(packageRoot, 'package.json'), 'utf8'));
assert.equal(metadata.name, '@blcklab/qrypt');
assert.equal(metadata.version, expectedVersion);
assert.equal(Object.keys(metadata.dependencies ?? {}).length, 0);
const load = name => import(pathToFileURL(resolve(packageRoot, `dist/${name}.js`)).href);
const { qrypt, toSVG } = await load('index');
const { toStyledSVG } = await load('styled');
const { toPNG, toPNGDataURL } = await load('png');
const { toPixels } = await load('render');
const { decodeMatrix, decodePixels } = await load('decode');
const { wifi, vcard, email, sms, geo } = await load('payloads');
const { qryptBytes } = await load('advanced');
const { toLogoSVG } = await load('logo');
const { signQRPayload, verifyQRPayload } = await load('secure');
const message = 'https://github.com/blcklab/qrypt';
const qr = qrypt(message, { errorCorrectionLevel: 'H' });
assert.equal(decodeMatrix(qr.matrix()).text, message);
assert.equal(decodePixels(toPixels(qr, { scale: 10, margin: 4 }))?.text, message);
assert.match(toSVG(qr), /<svg\b/);
assert.match(toStyledSVG(qr, { moduleShape: 'rounded', finderStyle: 'rounded', darkColor: '#173b49', lightColor: '#ffffff' }), /<svg\b/);
assert.match(toStyledSVG(qr, { gradient: { from: '#142b42', to: '#27675e', direction: 'vertical' }, lightColor: '#ffffff' }), /<svg\b/);
assert.deepEqual(Array.from(toPNG(qr).slice(0, 8)), [137, 80, 78, 71, 13, 10, 26, 10]);
assert.match(toPNGDataURL(qr), /^data:image\/png;base64,/);
for (const payload of [
  wifi({ ssid: 'Guest Lab', security: 'WPA2', password: 'example-password' }),
  vcard({ fullName: 'Ada Rivera', email: 'ada@example.com' }),
  email({ to: 'hello@example.com', subject: 'Hello', body: 'Demo' }),
  sms({ to: '+15551234567', body: 'Hello' }),
  geo({ latitude: 14.679, longitude: 120.542 }),
]) assert.equal(decodeMatrix(qrypt(payload).matrix()).text, payload);
const bytes = new Uint8Array([0, 1, 2, 127, 128, 255]);
assert.deepEqual(Array.from(decodeMatrix(qryptBytes(bytes).matrix()).bytes), Array.from(bytes));
assert.match(toLogoSVG(qr, { width: 1, height: 1, data: new Uint8ClampedArray([0, 0, 0, 255]) }, { scale: 12, margin: 4 }), /<svg\b/);
const keys = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign', 'verify']);
const identity = { issuer: 'https://issuer.example', audience: 'qrypt-demo', purpose: 'checkin' };
const token = await signQRPayload({ ...identity, keyId: 'ephemeral-demo', privateKey: keys.privateKey, data: { ticket: 'DEMO' }, expiresInSeconds: 300 });
const verifyOptions = { ...identity, resolveTrustedKey: ({ issuer, keyId }) => issuer === identity.issuer && keyId === 'ephemeral-demo' ? { issuer, keyId, publicKey: keys.publicKey, status: 'active' } : null };
assert.equal((await verifyQRPayload(token, verifyOptions)).valid, true);
const parts = token.split('.');
parts[2] = (parts[2][0] === 'A' ? 'B' : 'A') + parts[2].slice(1);
assert.equal((await verifyQRPayload(parts.join('.'), verifyOptions)).valid, false);
console.log('PASS installed package: generation, styling, decoding, PNG, payloads, binary, logo, and signature verification');

if (!principiaDirectory) {
  console.log('Supply a Principia checkout with DOMPurify and Playwright Chromium installed for sandbox browser acceptance.');
  process.exit(0);
}

// Serve only the pinned package's ESM files. The opaque iframe cannot fetch
// anything, and its script permission is limited to the local package path.
const { chromium } = await import(pathToFileURL(resolve(principiaDirectory, 'node_modules/playwright/index.mjs')).href);
const sanitizer = resolve(principiaDirectory, 'node_modules/dompurify/dist/purify.js');
const server = createServer(async (request, response) => {
  try {
    const pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
    response.setHeader('Access-Control-Allow-Origin', '*');
    if (pathname === '/') {
      response.setHeader('Content-Type', 'text/html');
      response.end('<!doctype html><html><body></body></html>');
      return;
    }
    if (!pathname.startsWith('/package/dist/')) return response.writeHead(404).end();
    const base = resolve(packageRoot, 'dist');
    const target = resolve(base, pathname.slice('/package/dist/'.length));
    const location = relative(base, target);
    if (location === '..' || location.startsWith(`..${sep}`) || !target.endsWith('.js')) return response.writeHead(403).end();
    response.setHeader('Content-Type', 'text/javascript');
    response.end(await readFile(target));
  } catch {
    response.writeHead(404).end();
  }
});
await new Promise((ready, reject) => {
  server.once('error', reject);
  server.listen(0, '127.0.0.1', ready);
});
const origin = `http://127.0.0.1:${server.address().port}`;
let browser;
try {
  browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1100, height: 900 } });
  for (const fixture of fixtures) {
    await page.goto(origin);
    await page.addScriptTag({ path: sanitizer });
    await page.evaluate(({ fixture, origin, allowedTags, allowedAttributes }) => {
      const html = DOMPurify.sanitize(fixture.html, {
        ALLOWED_TAGS: allowedTags,
        ALLOWED_ATTR: allowedAttributes,
        ALLOW_ARIA_ATTR: true,
        ALLOW_DATA_ATTR: true,
      });
      const probe = document.createElement('div');
      probe.innerHTML = html;
      for (const id of fixture.ids) {
        if (!probe.querySelector(`#${CSS.escape(id)}`)) throw new Error(`Sanitizer removed ${id}`);
      }
      const iframe = document.createElement('iframe');
      iframe.setAttribute('sandbox', 'allow-scripts');
      iframe.style.cssText = 'width:100%;height:850px;border:0';
      const url = asset => `${origin}/package/${asset.path}`;
      const runner = `
        try {
          const module = await import(${JSON.stringify(url(fixture.asset))});
          const entries = ${JSON.stringify(fixture.imports.map(entry => [entry.id, url(entry.asset)]))};
          const imports = Object.fromEntries(await Promise.all(entries.map(async ([id, url]) => [id, await import(url)])));
          const blobUrl = URL.createObjectURL(new Blob([${JSON.stringify(fixture.source)}], { type: 'text/javascript' }));
          const { run } = await import(blobUrl);
          URL.revokeObjectURL(blobUrl);
          const cleanup = await run({ module, imports, inputs: {} });
          window.addEventListener('pagehide', () => cleanup?.(), { once: true });
          document.body.dataset.result = 'passed';
        } catch (error) {
          document.body.dataset.result = 'failed';
          document.body.dataset.error = error.message;
        }
      `;
      iframe.srcdoc = `<!doctype html><html><head><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline' blob: ${origin}/package/; style-src 'unsafe-inline'; connect-src 'none'; img-src data: blob:; worker-src 'none'"><style>${fixture.css}</style></head><body>${html}<script type="module">${runner}</script></body></html>`;
      document.body.append(iframe);
    }, { fixture, origin, allowedTags, allowedAttributes });
    const frame = page.frameLocator('iframe');
    const body = frame.locator('body[data-result]');
    await body.waitFor({ timeout: 30000 });
    assert.equal(await body.getAttribute('data-result'), 'passed', await body.getAttribute('data-error'));
    const status = frame.locator('#qrypt-status');
    if (fixture.id === 'signed') {
      await frame.locator('#qrypt-sign:not([disabled])').waitFor();
      if ((await status.textContent()).includes('Web Crypto is unavailable')) {
        console.log('SKIP signed browser rendering: sandbox Web Crypto unavailable; Node signature API passed');
        continue;
      }
    }
    assert.notEqual(await status.getAttribute('data-error'), 'true', `${fixture.id}: ${await status.textContent()}`);
    const preview = frame.locator('#qrypt-preview');
    await preview.locator('img,canvas').waitFor();
    const rendered = await preview.locator('img,canvas').evaluate(async node => {
      if (node.tagName === 'CANVAS') return node.width > 0;
      await node.decode();
      return node.naturalWidth > 0;
    });
    assert.ok(rendered, `${fixture.id}: preview failed`);
    if (fixture.id === 'signed') {
      await frame.locator('#qrypt-tamper').click();
      await frame.getByText('Tampered signature rejected', { exact: true }).waitFor();
    }
    console.log(`PASS sandbox browser: ${fixture.id}`);
  }
} finally {
  await browser?.close();
  await new Promise(ready => server.close(ready));
}
