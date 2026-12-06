# Troubleshooting

## The QR code won't scan

Try a plain QR with dark square modules, a light background, and `margin: 4`. Increase the printed size or render at a higher `scale` so the modules stay clear. Test the final image under even lighting with all three corner markers visible.

## The content won't fit

Shorten the text or use a short link. If you set a fixed version, try `version: 'auto'`. Lower correction can fit more data at the cost of damage tolerance. See [QR size and error correction](GENERATING.md#size-and-error-correction).

## The logo won't fit

Use correction level `Q` or `H`. Try removing an explicit `logoSize` or choosing a larger QR version so Qrypt has room to avoid protected patterns. See [styling and logos](STYLING-AND-LOGOS.md).

## `decodePixels()` returns `null`

Decode the photo to raw pixels first and check the dimensions and channel count. Try a clearer image with the whole QR and its border in frame. See [decoding QR codes](DECODING.md).

## A Wi-Fi, contact, or event QR opens the wrong app

Scan the code with a reader that shows the raw text to check the payload. Test with the camera or scanner app your users use, as supported formats vary. See [common QR payloads](PAYLOADS.md).

## A signature check fails

Read `result.reason` and check the configured issuer, audience, purpose, and trusted key. If the token looks expired or too early, check the clocks on the issuer and verifier. A `replayed` result means the redemption callback rejected the pass. See [signed QR codes](SECURE-QR.md).

## An import fails

Use the package entry points, such as `@blcklab/qrypt/png`. See the [API reference](API.md) for the full list.
