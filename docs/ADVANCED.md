# Advanced QR formats

Use these functions when you need the original bytes or a specific QR mode.

## Binary, Kanji, and GS1

```ts
import { qryptBytes, qryptKanji, qryptGS1 } from '@blcklab/qrypt/advanced'

const binary = qryptBytes(new Uint8Array([0, 1, 2, 255]))
const kanji = qryptKanji(new Uint8Array([0x8a, 0xbf]))
const gs1 = qryptGS1('0109501101530003')
```

- `qryptBytes()` preserves each input byte.
- `qryptKanji()` takes Shift-JIS byte pairs for supported QR Kanji characters. Convert text to Shift-JIS in your app first.
- `qryptGS1()` adds the FNC1 marker. Format and validate the GS1 application identifiers in your app. Use the ASCII group separator (`\x1d`) where the field format requires it.

## Split data across QR codes

```ts
import { qryptStructuredAppend } from '@blcklab/qrypt/advanced'
import { decodeMatrix, assembleStructuredAppend } from '@blcklab/qrypt/decode'

const symbols = qryptStructuredAppend([new Uint8Array([1, 2]), new Uint8Array([3, 4])])
const parts = symbols.map(symbol => decodeMatrix(symbol.matrix()))
const combined = assembleStructuredAppend(parts)
```

Structured append supports 2 to 16 symbols. Test whether your target scanner can assemble the full set. Its XOR parity checks for simple errors. For authentication, use a signature.

[Generate text QR codes](GENERATING.md) · [Signed QR codes](SECURE-QR.md)
