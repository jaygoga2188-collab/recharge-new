# Recharge New

Mobile recharge website with Cashfree Orders API hosted checkout. Website Next.js App Router par bani hai aur Vercel par frontend + serverless API dono chal sakte hain.

## Payment flow

1. Customer mobile number aur operator select karta hai.
2. Customer recharge plan select karta hai.
3. Browser sirf `mobile`, `operator` aur `planId` server ko bhejta hai.
4. Server `src/lib/plans.ts` se plan aur amount verify karta hai.
5. Server Cashfree `POST /pg/orders` API version `2022-01-01` se order banata hai.
6. Browser response ke `payment_link` par redirect hota hai.
7. Return ke baad website server-side `GET /pg/orders/{order_id}` se status verify karti hai.
8. Recharge sirf `order_status === "PAID"` aur verified amount match hone par successful dikhaya jata hai.

Frontend amount trusted nahi hai. Cashfree App ID aur Secret Key sirf server-side environment variables se read hote hain.

## Local setup

`.env.example` ko `.env.local` naam se copy karein:

```env
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_SUPPORT_EMAIL=support@your-domain.com
CASHFREE_MODE=TEST
CASHFREE_APP_ID=your-test-app-id
CASHFREE_SECRET_KEY=your-test-secret-key
```

Phir:

```bash
npm install
npm run dev
```

Real keys ko ChatGPT, GitHub, React components ya `NEXT_PUBLIC_` variables mein paste na karein.

## Vercel deployment

1. GitHub repository ko Vercel mein import karein.
2. Vercel project ke **Settings > Environment Variables** mein upar wale variables add karein.
3. `NEXT_PUBLIC_APP_URL` mein exact Vercel/custom domain URL add karein.
4. TEST keys ke saath deploy aur payment flow test karein.
5. Cashfree production KYC, domain whitelisting aur policy review complete karein.
6. Production keys add karein, `CASHFREE_MODE=PROD` set karein aur redeploy karein.

Policy routes:

- `/contact`
- `/terms`
- `/refunds`

In pages par real business contact/refund details go-live se pehle update karna zaroori hai.

## Cashfree environments

```env
# Sandbox
CASHFREE_MODE=TEST

# Production
CASHFREE_MODE=PROD
```

TEST base URL: `https://sandbox.cashfree.com/pg`

PROD base URL: `https://api.cashfree.com/pg`

Orders API version `2022-01-01` ka create-order response `payment_link` return karta hai. Browser Cashfree JS SDK use nahi karta; customer Cashfree ke hosted checkout page par redirect hota hai.

## Plans and pricing

Saare recharge plans `src/lib/plans.ts` mein hain. Ye frontend cards aur server-side amount validation dono ka single source of truth hai.

Plan price change karne ke liye sirf isi file mein update karein. Browser se bheja gaya amount accept nahi hota.

## Verification

```bash
npm run typecheck
npm run lint
npm run build
```
