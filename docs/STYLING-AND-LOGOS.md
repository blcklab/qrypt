# Styling and logos

## Colors, shapes, and gradients

```ts
import { qrypt } from '@blcklab/qrypt'
import { toStyledSVG } from '@blcklab/qrypt/styled'

const qr = qrypt('https://example.com')
const svg = toStyledSVG(qr, {
  moduleShape: 'rounded',
  finderStyle: 'rounded',
  gradient: { from: '#111827', to: '#334155', direction: 'vertical' },
  lightColor: '#FFFFFF',
})
```

Data modules can be `square`, `rounded`, or `dot`. The three large corner markers can be `square` or `rounded`. Choose either `darkColor` for a solid foreground or `gradient` for two colors. The foreground must be darker than the background with at least 4.5:1 contrast.

## Add a logo

```ts
import { qrypt } from '@blcklab/qrypt'
import { toLogoPNG } from '@blcklab/qrypt/logo'

const qr = qrypt('https://example.com', { errorCorrectionLevel: 'H' })
const logo = { width: 1, height: 1, data: new Uint8ClampedArray([0, 0, 0, 255]) }
const png = toLogoPNG(qr, logo)
```

Replace the example pixel with the `width`, `height`, and RGBA `data` from your decoded image. Logo rendering requires correction level `Q` or `H`. Qrypt looks for space near the center that avoids protected QR patterns. If placement fails, try a smaller `logoSize` or a larger QR version.

Keep the four-module quiet zone, use a light background, and scan the final design on the devices and surfaces it will appear on.

[Export formats](EXPORTING.md) · [API reference](API.md) · [Troubleshooting](TROUBLESHOOTING.md)
