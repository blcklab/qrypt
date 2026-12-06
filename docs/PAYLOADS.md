# Common QR payloads

Payload helpers format text for a specific app or action. Pass the returned string to `qrypt()` to make a QR code.

```ts
import { qrypt } from '@blcklab/qrypt'
import { wifi } from '@blcklab/qrypt/payloads'

const qr = qrypt(wifi({
  ssid: 'Guest Network',
  security: 'WPA2',
  password: 'example-password',
}))
```

For an open network, use `security: 'nopass'` and omit the password. Anyone who scans a Wi-Fi QR can read its credentials.

## Contacts, messages, and maps

```ts
import { vcard, email, sms, telephone, geo } from '@blcklab/qrypt/payloads'

const contact = vcard({ fullName: 'Alex Rivera', email: 'alex@example.com' })
const mail = email({ to: 'help@example.com', subject: 'Hello' })
const text = sms({ to: '+15551234567', body: 'Hi!' })
const phone = telephone('+15551234567')
const map = geo({ latitude: 14.679, longitude: 120.542 })
```

## Calendar events

```ts
import { calendarEvent } from '@blcklab/qrypt/payloads'

const event = calendarEvent({
  uid: 'demo@example.com',
  createdAt: new Date('2027-01-05T00:00:00Z'),
  startsAt: new Date('2027-01-06T10:00:00Z'),
  endsAt: new Date('2027-01-06T11:00:00Z'),
  summary: 'Product demo',
})
```

Calendar timestamps use UTC and must be precise to whole seconds. Scanner support varies for these formats, so try them with the apps your users use.

[Generate QR codes](GENERATING.md) · [Troubleshooting](TROUBLESHOOTING.md)
