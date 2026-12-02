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

  function render() {
    const qr = qrypt(element('payload').value, {
      errorCorrectionLevel: 'H',
    });
    const svg = toStyledSVG(qr, {
      scale: 10,
      margin: 4,
      moduleShape: element('shape').value,
      finderStyle: 'rounded',
      gradient: {
        from: element('from').value,
        to: element('to').value,
        direction: 'vertical',
      },
      lightColor: '#ffffff',
    });

    showSvg(svg);
    metrics(qr);
    report('Styled SVG generated. Test the final design with a real camera.');
  }

  for (const name of ['payload', 'shape', 'from', 'to']) {
    listen(name, 'input', () => attempt(render));
  }

  attempt(render);
  return () => controller.abort();
}
