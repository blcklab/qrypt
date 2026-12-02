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
  const { toPNG, toPNGDataURL } = imports.png;
  const { toPixels } = imports.render;

  function render() {
    const qr = qrypt(element('payload').value);
    const options = { scale: Number(element('scale').value), margin: 4 };
    const format = element('format').value;
    let output;

    if (format === 'svg') {
      output = toSVG(qr, options);
      showSvg(output);
      report(`${new TextEncoder().encode(output).length} SVG bytes`);
    } else if (format === 'png') {
      const bytes = toPNG(qr, options);
      output = toPNGDataURL(qr, options);
      const image = document.createElement('img');
      image.alt = 'PNG QR code';
      image.src = output;
      element('preview').replaceChildren(image);
      report(`${bytes.length} PNG bytes`);
    } else {
      const pixels = toPixels(qr, options);
      const canvas = document.createElement('canvas');
      canvas.width = pixels.width;
      canvas.height = pixels.height;
      canvas.getContext('2d').putImageData(new ImageData(pixels.data, pixels.width, pixels.height), 0, 0);
      element('preview').replaceChildren(canvas);
      output = JSON.stringify({ width: pixels.width, height: pixels.height, firstBytes: Array.from(pixels.data.slice(0, 64)) }, null, 2);
      report(`${pixels.width} × ${pixels.height} · ${pixels.data.length} RGBA bytes`);
    }

    element('output').value = output;
    metrics(qr);
  }

  for (const name of ['format', 'scale']) {
    listen(name, 'input', () => attempt(render));
  }
  listen('generate', 'click', () => attempt(render));
  attempt(render);
  return () => controller.abort();
}
