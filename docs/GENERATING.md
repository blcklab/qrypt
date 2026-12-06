# Generate QR codes

Pass text, a URL, or a Unicode string to `qrypt()`.

```ts
import { qrypt } from '@blcklab/qrypt'

const qr = qrypt('Hello, 世界!', { errorCorrectionLevel: 'Q' })
```

## Size and error correction

Qrypt supports QR Code Model 2, versions 1 through 40. It picks the smallest version that fits by default, from 21 × 21 to 177 × 177 modules. You can set a fixed `version` if you need a specific size. Qrypt throws a `RangeError` if the data exceeds that version's capacity at your chosen correction level.

| Level | When to use it |
| --- | --- |
| `L` | You need more room for data and expect clean scans |
| `M` | Everyday QR codes. This is the default |
| `Q` | The code may be partly damaged or needs a small logo |
| `H` | You want the most room for error correction |

Higher correction leaves less space for data. Version 40-L holds up to 2,953 bytes in byte mode. A Unicode character can use several bytes, and numeric or alphanumeric text can sometimes be encoded more compactly.

## Read the matrix

Use `qr.matrix()` to get a fresh copy of the QR pattern. `matrix[y][x]` is `true` for a dark module. The quiet zone is added when you render the image.

[Export images](EXPORTING.md) · [Encode raw bytes](ADVANCED.md)
