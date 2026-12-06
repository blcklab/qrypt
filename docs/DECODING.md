# Decode QR codes

Use `decodeMatrix()` for a QR pattern and `decodePixels()` for an image you've decoded into pixels.

## Read a matrix

```ts
import { qrypt } from '@blcklab/qrypt'
import { decodeMatrix } from '@blcklab/qrypt/decode'

const result = decodeMatrix(qrypt('Hello from Qrypt').matrix())
console.log(result.text)
```

Pass a square boolean matrix with the quiet zone removed. Invalid QR data throws an error.

## Read an image

```ts
import { qrypt } from '@blcklab/qrypt'
import { decodePixels } from '@blcklab/qrypt/decode'
import { toPixels } from '@blcklab/qrypt/render'

const pixels = toPixels(qrypt('Scan me'))
const result = decodePixels(pixels)
console.log(result?.text ?? 'No QR code found')
```

For a photo in the browser, use Canvas `getImageData()` to get the pixels. You can also pass `{ width, height, data, format }` from another image decoder. Use packed `rgba` (the default), `rgb`, or `gray` pixels with a byte count that matches the dimensions and format. To scan from a camera, capture a frame in your app first.

`decodePixels()` returns one QR code and its approximate corners, or `null` if it can't decode one. Invalid input throws. Both decoders return segment details. When the QR contains only byte segments, use `result.bytes` to read the original bytes.

[Export raw pixels](EXPORTING.md) · [Advanced QR formats](ADVANCED.md) · [Troubleshooting](TROUBLESHOOTING.md)
