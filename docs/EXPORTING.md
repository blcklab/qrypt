# Export SVG, PNG, and pixels

Use SVG for scalable images, PNG for a bitmap, or raw pixels for a Canvas or image library.

## SVG

```ts
import { qrypt, toSVG } from '@blcklab/qrypt'

const svg = toSVG(qrypt('https://example.com'), { scale: 10 })
```

## PNG and data URLs

```ts
import { qrypt } from '@blcklab/qrypt'
import { toPNG, toPNGDataURL } from '@blcklab/qrypt/png'

const qr = qrypt('https://example.com')
const png = toPNG(qr) // Uint8Array
const dataUrl = toPNGDataURL(qr)
```

In Node.js, pass `png` to `writeFile('my-code.png', png)`. In a browser, you can use `dataUrl` as an image source.

## Raw pixels

```ts
import { qrypt } from '@blcklab/qrypt'
import { toPixels } from '@blcklab/qrypt/render'

const { width, height, data } = toPixels(qrypt('https://example.com'))
```

`data` is a row-major `Uint8ClampedArray` with four channels per pixel in RGBA order.

## Render options

| Option | Default | Meaning |
| --- | --- | --- |
| `scale` | `8` | Pixels per module, as a positive integer |
| `margin` | `4` | Width of the quiet zone in modules, as a nonnegative integer |
| `darkColor` | `#000000` | Foreground color in six-digit hex |
| `lightColor` | `#FFFFFF` | Background color in six-digit hex |
| `darkAlpha` | `255` | Foreground opacity from 0 to 255 for plain PNG and pixels |
| `lightAlpha` | `255` | Background opacity from 0 to 255 for plain PNG and pixels |

Each side is `(qr.size + 2 * margin) * scale` pixels. For a transparent PNG, set `lightAlpha: 0` and test the code against the background it will appear on.

[Styling and logos](STYLING-AND-LOGOS.md) · [Troubleshooting](TROUBLESHOOTING.md)
