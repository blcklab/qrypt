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
  const { toPixels } = imports.render;
  const { decodePixels, decodeMatrix } = imports.decode;
  let revision = 0;

  function showDecoded(result) {
    element('output').textContent = result?.text ?? 'No QR code detected';
    report(result ? `Decoded · corrected errors: ${result.correctedErrors}` : 'No symbol found', !result);
  }

  function sample() {
    revision++;
    const qr = qrypt(element('payload').value);
    const matrixResult = decodeMatrix(qr.matrix());
    const imageResult = decodePixels(toPixels(qr, { scale: 10, margin: 4 }));
    showSvg(toSVG(qr));
    metrics(qr);
    showDecoded(imageResult);
    if (imageResult && imageResult.text !== matrixResult.text) {
      report('Matrix and image results differ', true);
    }
  }

  listen('sample', 'click', () => attempt(sample));
  listen('file', 'change', async () => {
    const file = element('file').files?.[0];
    if (!file) return;
    const current = ++revision;
    let bitmap;
    try {
      if (file.size > 10 * 1024 * 1024) throw new Error('Choose an image below 10 MiB.');
      if (!globalThis.createImageBitmap) throw new Error('Local image decoding is unavailable in this browser.');
      bitmap = await createImageBitmap(file);
      if (signal.aborted || current !== revision) return;
      const scale = Math.min(1, 1200 / Math.max(bitmap.width, bitmap.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      const context = canvas.getContext('2d', { willReadFrequently: true });
      context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      const pixels = context.getImageData(0, 0, canvas.width, canvas.height);
      element('preview').replaceChildren(canvas);
      element('version').textContent = 'Local image';
      element('size').textContent = `${canvas.width} × ${canvas.height} px`;
      element('mask').textContent = 'Pixel decoder';
      showDecoded(decodePixels({ width: pixels.width, height: pixels.height, data: pixels.data }));
    } catch (error) {
      if (!signal.aborted && current === revision) report(String(error), true);
    } finally {
      bitmap?.close();
    }
  });

  attempt(sample);
  return () => controller.abort();
}
