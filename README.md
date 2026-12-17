# Payment Gateway

A small React and TypeScript payment checkout demo. It does not make real payments.

## Run it

```bash
npm install
npm run dev
npm run build
```

The dev server runs at `http://localhost:5173`. The production files are written to `dist/`.

## How it works

- The mock gateway has a 60% success rate, 25% failure rate, and 15% timeout rate.
- Success and failure answers come after 2 seconds. Timeout answers come after 8 seconds.
- The client stops a request after 6 seconds.
- A payment can be retried up to 3 times with the same transaction ID.
- Transaction history is saved in `localStorage`. Card details are not saved.

## Test cards

Card numbers must pass the Luhn check:

- Visa: `4242 4242 4242 4242`
- Mastercard: `5555 5555 5555 4444`
- Amex: `3782 822463 10005`

Use a future expiry date. Amex uses a 4-digit CVV.
