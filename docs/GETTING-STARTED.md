# Getting started

Install Qrypt with npm. For Node.js, use version 22.12 or newer.

```bash
npm install @blcklab/qrypt
```

Qrypt supports ES modules, CommonJS, and TypeScript.

## Save an SVG in Node.js

```ts
import { writeFile } from 'node:fs/promises'
import { qrypt, toSVG } from '@blcklab/qrypt'

const qr = qrypt('https://example.com')
await writeFile('my-code.svg', toSVG(qr), 'utf8')
```

`qrypt()` makes the QR pattern. `toSVG()` turns it into an image and adds the white border, called the quiet zone.

## Display an SVG in the browser

Create a Blob with the MIME type `image/svg+xml` and set an image element's `src` to its object URL. Call `URL.revokeObjectURL()` once the URL is no longer needed.

[Generate QR codes](GENERATING.md) · [Export a PNG](EXPORTING.md) · [Style a QR code](STYLING-AND-LOGOS.md)
