# API reference

| Import path | Functions |
| --- | --- |
| `@blcklab/qrypt` | `qrypt`, `toSVG` |
| `@blcklab/qrypt/png` | `toPNG`, `toPNGDataURL` |
| `@blcklab/qrypt/render` | `toPixels` |
| `@blcklab/qrypt/styled` | `toStyledSVG`, `toStyledPNG`, `toStyledPixels` |
| `@blcklab/qrypt/logo` | `toLogoSVG`, `toLogoPNG`, `toLogoPixels` |
| `@blcklab/qrypt/payloads` | `wifi`, `vcard`, `email`, `sms`, `telephone`, `geo`, `calendarEvent` |
| `@blcklab/qrypt/decode` | `decodeMatrix`, `decodePixels`, `assembleStructuredAppend` |
| `@blcklab/qrypt/advanced` | `qryptBytes`, `qryptKanji`, `qryptGS1`, `qryptStructuredAppend` |
| `@blcklab/qrypt/secure` | `signQRPayload`, `verifyQRPayload`, `secureRedemptionKey` |

## Generate a QR code

`qrypt(input, options?)` takes a string and returns a `QryptResult` with `version`, `size`, `mask`, `errorCorrectionLevel`, and `matrix()`. The matrix is a fresh `boolean[][]`.

| Option | Values | Default |
| --- | --- | --- |
| `errorCorrectionLevel` | `'L'`, `'M'`, `'Q'`, `'H'` | `'M'` |
| `version` | Integer from 1 to 40, or `'auto'` | `'auto'` |

See [generation options and capacity](GENERATING.md) or [advanced inputs](ADVANCED.md).

## Render an image

Render functions take `(qr, options?)`. Logo renderers take `(qr, logo, options?)` and accept a logo with `width`, `height`, and RGBA `data`.

| Output | Return type |
| --- | --- |
| SVG | `string` |
| PNG | `Uint8Array` |
| PNG data URL | `string` |
| Raw pixels | `{ width, height, data }`, with RGBA data as a `Uint8ClampedArray` |

See [render options and defaults](EXPORTING.md#render-options). Styled renderers also take `moduleShape`, `finderStyle`, and `gradient`. Logo renderers add `logoSize` and `logoPadding`, both measured in modules. See [styling and logos](STYLING-AND-LOGOS.md).

## Decode a QR code

- `decodeMatrix(matrix)` returns a `DecodedQR` with text, segments, QR metadata, corrected error count, and raw bytes when available.
- `decodePixels(image, options?)` returns the same fields plus approximate `corners`, or `null` when it can't decode a symbol. The optional `maxCandidates` and `maxFinders` limit the image search.
- `assembleStructuredAppend(results)` combines decoded parts into a `Uint8Array`.

See [decoding examples](DECODING.md) and [structured append](ADVANCED.md#split-data-across-qr-codes).

## Sign and verify

- `signQRPayload(options)` returns a promise for an ES256 JWS token.
- `verifyQRPayload(token, options)` returns a promise for `{ valid: true, claims, keyId }` or `{ valid: false, reason }`. Pass the expected `issuer`, `audience`, and `purpose` with exactly one key resolver. Use `resolveTrustedKey` for key status and time limits. `resolvePublicKey` is also supported.
- `secureRedemptionKey(claims)` returns a string you can use as a unique key for one-time redemption. The optional `redeem` callback receives the same key.

See [signing and verification examples](SECURE-QR.md).

## Errors

Qrypt throws a `TypeError` for invalid input types or unknown options, and a `RangeError` for values outside supported limits or data that exceeds capacity. See [troubleshooting](TROUBLESHOOTING.md).
