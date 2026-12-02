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

  const { toSVG } = module;
  const { qryptBytes } = imports.advanced;
  const { decodeMatrix } = imports.decode;

  function render() {
    const input = element('payload').value.replace(/\s+/g, '');
    if (!/^(?:[0-9a-f]{2})+$/i.test(input)) {
      throw new Error('Enter complete hexadecimal byte pairs, such as 00 ff.');
    }
    const bytes = Uint8Array.from(input.match(/../g), pair => parseInt(pair, 16));
    const qr = qryptBytes(bytes);
    const decoded = decodeMatrix(qr.matrix());
    const result = decoded.bytes;
    showSvg(toSVG(qr));
    metrics(qr);
    element('output').textContent = result ? Array.from(result, byte => byte.toString(16).padStart(2, '0')).join(' ') : 'No byte sequence returned';
    const match = result && result.length === bytes.length && bytes.every((byte, index) => byte === result[index]);
    report(match ? 'Byte-for-byte round-trip verified' : 'Byte round-trip did not match', !match);
  }

  listen('generate', 'click', () => attempt(render));
  attempt(render);
  return () => controller.abort();
}
