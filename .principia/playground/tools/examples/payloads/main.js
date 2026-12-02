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
  const { wifi, vcard, email, sms, geo } = imports.payloads;
  const presets = {
    wifi: ['Guest Lab', 'example-password'],
    contact: ['Ada Rivera', 'ada@example.com'],
    email: ['hello@example.com', 'Hello from Qrypt'],
    sms: ['+15551234567', 'Hello from Qrypt'],
    geo: ['14.679', '120.542'],
  };

  function render() {
    const kind = element('kind').value;
    const first = element('first').value;
    const second = element('second').value;
    const builders = {
      wifi: () => wifi({ ssid: first, security: 'WPA2', password: second }),
      contact: () => vcard({ fullName: first, email: second }),
      email: () => email({ to: first, subject: second, body: 'Sent from Qrypt' }),
      sms: () => sms({ to: first, body: second }),
      geo: () => geo({ latitude: Number(first), longitude: Number(second) }),
    };
    const payload = builders[kind]();
    const qr = qrypt(payload);

    showSvg(toSVG(qr, { scale: 10, margin: 4 }));
    metrics(qr);
    element('output').textContent = payload;
    report('Payload generated. Anyone scanning it can read its contents.');
  }

  listen('kind', 'change', () => {
    const [first, second] = presets[element('kind').value];
    element('first').value = first;
    element('second').value = second;
    attempt(render);
  });
  listen('generate', 'click', () => attempt(render));
  attempt(render);
  return () => controller.abort();
}
