# Signed QR codes

A signature lets your app verify who issued a QR payload and whether its contents changed. Qrypt uses compact JWS with ES256 (ECDSA P-256 and SHA-256). Anyone who scans the QR can read its contents, so keep secrets and private records out of the payload.

## Sign on your server

```ts
import { qrypt } from '@blcklab/qrypt'
import { signQRPayload } from '@blcklab/qrypt/secure'

const identity = {
  issuer: 'https://issuer.example',
  audience: 'event-checkin',
  purpose: 'checkin',
}

// Load privateKey from your server's trusted key store.
const token = await signQRPayload({
  ...identity,
  keyId: 'checkin-key',
  privateKey,
  data: { ticket: 'TICKET-123' },
  expiresInSeconds: 300,
})
const qr = qrypt(token)
```

Use a short lifetime for passes. Keep the claims small so the token fits in the QR code.

## Verify with a trusted key

```ts
import { verifyQRPayload } from '@blcklab/qrypt/secure'

// Load trustedPublicKey from your app's trusted key store.
const result = await verifyQRPayload(token, {
  ...identity,
  resolveTrustedKey: ({ issuer, keyId }) => {
    if (issuer !== identity.issuer || keyId !== 'checkin-key') return null
    return { issuer, keyId, publicKey: trustedPublicKey, status: 'active' }
  },
})

if (result.valid) {
  console.log(result.claims.data)
} else {
  console.log(result.reason)
}
```

Set the expected `issuer`, `audience`, and `purpose` in your app. Resolve the public key from a trusted registry using the issuer and key ID. Registry entries can be `active`, `retired` with time limits, or `revoked`.

## Accept a pass only once

A copied pass can carry a valid signature. For one-time use, supply a `redeem` callback that records the provided `redemptionKey` in durable storage with an atomic operation, such as an insert with a unique constraint. Return `true` only on the first successful redemption. Verify the holder's identity separately if your flow requires it.

[API reference](API.md) · [Troubleshooting](TROUBLESHOOTING.md)
