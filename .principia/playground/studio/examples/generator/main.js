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
  const { toStyledSVG } = imports.styled;
  const { decodeMatrix } = imports.decode;

  function render() {
    const payload = element('payload').value;
    const qr = qrypt(payload, {
      errorCorrectionLevel: element('level').value,
    });

    const svg = toStyledSVG(qr, {
      scale: 10,
      margin: 4,
      moduleShape: element('shape').value,
      finderStyle: element('finder').value,
      darkColor: element('dark').value,
      lightColor: element('light').value,
    });

    const decoded = decodeMatrix(qr.matrix());
    showSvg(svg);
    metrics(qr);
    const match = decoded.text === payload;
    const bytes = new TextEncoder().encode(payload).length;
    report(`${bytes} UTF-8 bytes · ${match ? 'Matrix round-trip verified' : 'Matrix mismatch'}`, !match);
  }

  for (const name of ['payload', 'level', 'shape', 'finder', 'dark', 'light']) {
    listen(name, 'input', () => attempt(render));
  }

  listen('reset', 'click', () => {
    element('payload').value = 'https://github.com/blcklab/qrypt';
    element('level').value = 'H';
    element('shape').value = 'rounded';
    element('finder').value = 'rounded';
    element('dark').value = '#173b49';
    element('light').value = '#ffffff';
    attempt(render);
  });

  attempt(render);
  return () => controller.abort();
}
