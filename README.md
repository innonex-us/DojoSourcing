This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

Use Node.js 22.13 or newer.

## Admin access

The admin panel is available at `/admin`. Before first use, add these values to `.env.local` for local development or to the production environment:

```dotenv
ADMIN_SESSION_SECRET=<unique random value, at least 32 characters>
ADMIN_SETUP_CODE=<different one-time random value, at least 32 characters>
```

Generate a value with `openssl rand -hex 32`, and use a different value for each setting. Locally, `ADMIN_ORIGIN` defaults to `http://localhost:3000`. In production, set it to the site's exact HTTPS origin, such as `https://dojosourcing.com`, and configure private Vercel Blob storage for content and media.

Open `/admin`, enter the setup code, and register a passkey. Once the first admin is registered, sign in with that passkey. Keep the secrets out of source control.

## Security notes

The app sets browser security headers, uses a nonce-based Content Security Policy, validates and size-limits API input, and throttles sign-in, quote, and upload requests. The in-memory throttles apply per running server process. For deployments with multiple instances, configure a shared rate limiter or platform-level rate limits as well.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
