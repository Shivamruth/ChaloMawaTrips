# Chalo Mawa Trips — React website

A React + TypeScript + Vite implementation of the Chalo Mawa Trips travel brand.

## Requirements

- Node.js 20.19+ or 22.12+
- npm

## Run locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite.

## Production build

```bash
npm run build
npm run preview
```

The production files are generated in `dist/`.

## Configure the enquiry form (Supabase)

1. Create a Supabase project.
2. Open the SQL Editor and run `supabase/migrations/001_create_trip_enquiries.sql`.
3. Copy `.env.example` to `.env.local`.
4. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` using the project URL and anon/public key from Supabase project settings.
5. Restart the Vite development server.

The form stores expression-of-interest records only. It is not a booking or payment flow. Do not expose the Supabase service-role key in frontend environment variables.

Before launch, add server-side rate limiting / CAPTCHA or an Edge Function for abuse protection, configure email notifications, and test the RLS policy. A public insert policy is intentionally limited to consented inserts; no public read policy is provided.

## Deploy to Vercel

1. Push this folder to a GitHub repository.
2. Import the repository into Vercel.
3. Framework preset: Vite. Build command: `npm run build`. Output directory: `dist`.
4. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` to Vercel environment variables.
5. Deploy and connect your domain after DNS verification.

For React Router deep links, Vercel generally handles SPA routing; if required, add a `vercel.json` rewrite to `/index.html`.

## Before accepting bookings

Confirm legal business name and contact details, trip dates, itinerary, supplier arrangements, inclusions/exclusions, pricing, cancellation/refund terms, traveller eligibility, safety procedures, privacy notice, and applicable Indian business/tax requirements. Do not enable payments until a secure payment provider and reconciled booking workflow are implemented.

## Content notes

- Goa is shown as `Planning`; other sample trips are `Coming soon`.
- No dates, prices, accommodation claims, testimonials, awards, or traveller counts are fabricated.
- Social links and business contact details are intentionally omitted until official accounts/details are supplied.
- Images currently use remote Unsplash image URLs as replaceable visual placeholders. Confirm usage/licensing and replace with assets you have rights to use before commercial launch.
