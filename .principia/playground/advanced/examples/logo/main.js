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

  const { qrypt } = module;
  const { toLogoSVG } = imports.logo;

  function render() {
    const size = 16;
    const rgb = element('ink').value.slice(1).match(/../g).map(value => parseInt(value, 16));
    const data = new Uint8ClampedArray(size * size * 4);

    // Original geometric Q monogram, generated as RGBA pixels.
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const ring = Math.max(Math.abs(x - 7), Math.abs(y - 7));
        const dark = (ring >= 4 && ring <= 6) || (x >= 8 && y >= 8 && Math.abs(x - y) <= 1);
        data.set(dark ? [...rgb, 255] : [255, 255, 255, 255], (y * size + x) * 4);
      }
    }

    const qr = qrypt(element('payload').value, { errorCorrectionLevel: 'H' });
    const svg = toLogoSVG(qr, { width: size, height: size, data }, { scale: 12, margin: 4 });
    showSvg(svg);
    metrics(qr);
    report('Protected logo placement complete. Verify using a physical scanner.');
  }

  listen('generate', 'click', () => attempt(render));
  attempt(render);
  return () => controller.abort();
}
