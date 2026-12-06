# Qrypt

<p align="center">
  <img
    src="https://cdn.jsdelivr.net/gh/blcklab/qrypt@master/docs/logo.png"
    alt="Qrypt logo"
    width="110"
  />
</p>

<p align="left">
  <img src="https://img.shields.io/npm/v/@blcklab/qrypt?style=flat-square" alt="npm version" />
  <img src="https://img.shields.io/npm/dm/@blcklab/qrypt?style=flat-square" alt="downloads" />
  <img src="https://github.com/blcklab/qrypt/actions/workflows/test.yml/badge.svg?style=flat-square" alt="tests" />
  <img src="https://img.shields.io/github/license/blcklab/qrypt?style=flat-square" alt="license" />
</p>

Qrypt creates and reads QR codes in JavaScript and TypeScript. Generate SVGs, export PNGs, or add your own colors and logo. It works in browsers and Node.js with zero runtime dependencies.

## Installation

```bash
npm install @blcklab/qrypt
```

## Quick start

```ts
import { qrypt, toSVG } from '@blcklab/qrypt'

const svg = toSVG(qrypt('https://example.com'))
```

Save `svg` as a file or display it in your app.

## Documentation

- [Getting started](docs/GETTING-STARTED.md)
- [Export SVG, PNG, or pixels](docs/EXPORTING.md)
- [Style a QR code and add a logo](docs/STYLING-AND-LOGOS.md)
- [Make Wi-Fi, contact, or event QR codes](docs/PAYLOADS.md)
- [Decode a QR code](docs/DECODING.md)
- [Sign and verify a payload](docs/SECURE-QR.md)

[All guides](docs/README.md) · [API reference](docs/API.md) · [Changelog](CHANGELOG.md)

## License

[MIT](LICENSE)
