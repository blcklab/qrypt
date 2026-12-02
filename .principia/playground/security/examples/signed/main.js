export function run({ module, imports }) {

  const controller = new AbortController();
  const { signal } = controller;

  function element(name) {
    const node = document.getElementById(`qrypt-${name}`);

    if (!node) {
      throw new Error(`Missing Qrypt element: qrypt-${name}`);
    }

    return node;
  }

  function listen(name, event, callback) {
    element(name).addEventListener(event, callback, { signal });
  }

  function report(message, error = false) {
    const status = element('status');
    status.textContent = message;
    status.dataset.error = String(error);
  }

  function attempt(callback) {
    try {
      callback();
    } catch (error) {
      report(error instanceof Error ? error.message : String(error), true);
    }
  }

  function showSvg(svg) {
    // Data URLs are permitted by the sandbox; no network requests are needed.
    const image = document.createElement('img');
    image.alt = 'Generated QR code';
    image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
    element('preview').replaceChildren(image);
  }

  function metrics(qr) {
    element('version').textContent = `Version ${qr.version}`;
    element('size').textContent = `${qr.size} × ${qr.size} modules`;
    element('mask').textContent = `Mask ${qr.mask} · ${qr.errorCorrectionLevel}`;
  }

  const { qrypt, toSVG } = module;
  const { signQRPayload, verifyQRPayload } = imports.secure;
  const issuer = 'https://issuer.example';
  const audience = 'qrypt-demo';
  const purpose = 'checkin';
  const keyId = 'ephemeral-demo';
  let token;
  let keys;
  let busy = false;

  async function verify(value) {
    return verifyQRPayload(value, {
      issuer,
      audience,
      purpose,
      resolveTrustedKey: requested => {
        if (requested.issuer !== issuer || requested.keyId !== keyId) return null;
        return { issuer, keyId, publicKey: keys.publicKey, status: 'active' };
      },
    });
  }

  async function sign() {
    if (busy || signal.aborted) return;
    busy = true;
    element('sign').disabled = true;
    element('tamper').disabled = true;
    try {
      if (!globalThis.crypto?.subtle) throw new Error('Web Crypto is unavailable in this sandbox. Use a secure browser context.');
      keys ??= await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign', 'verify']);
      token = await signQRPayload({
      issuer,
      audience,
      purpose,
      keyId,
      privateKey: keys.privateKey,
      data: { ticket: element('ticket').value },
      expiresInSeconds: 300,
    });
      const result = await verify(token);
      if (signal.aborted) return;
      const qr = qrypt(token, { errorCorrectionLevel: 'M' });
      showSvg(toSVG(qr, { scale: 6, margin: 4 }));
      metrics(qr);
      element('output').textContent = JSON.stringify(result, null, 2);
      report(result.valid ? 'Signature verified · expires in five minutes' : `Verification failed: ${result.reason}`, !result.valid);
    } catch (error) {
      if (!signal.aborted) report(String(error), true);
    } finally {
      busy = false;
      if (!signal.aborted) {
        element('sign').disabled = false;
        element('tamper').disabled = !token;
      }
    }
  }

  listen('sign', 'click', sign);
  listen('tamper', 'click', async () => {
    if (!token || busy) return;
    try {
      const parts = token.split('.');
      const signature = parts[2];
      parts[2] = (signature[0] === 'A' ? 'B' : 'A') + signature.slice(1);
      const result = await verify(parts.join('.'));
      if (signal.aborted) return;
      element('output').textContent = JSON.stringify(result, null, 2);
      report(result.valid ? 'Unexpected verification success' : 'Tampered signature rejected', result.valid);
    } catch (error) {
      if (!signal.aborted) report(String(error), true);
    }
  });

  void sign();
  return () => controller.abort();
}
