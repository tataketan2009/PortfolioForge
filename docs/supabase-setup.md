# Supabase setup

## Create a dedicated project

1. Create or connect the Supabase organization you want to use for PortfolioForge. Create a new project there. Do not reuse the Kirana Keeper database.
2. In the Supabase dashboard, copy the project URL and publishable key from the project's API settings. Add them to `.env.local` alongside any existing settings.

```dotenv
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=YOUR_PUBLISHABLE_KEY
```

Never put a secret or service-role key in a `NEXT_PUBLIC_` variable. Keep `.env.local` out of Git.

## Set up the database

The dedicated PortfolioForge project already has this migration applied. For a fresh project only, open the SQL Editor and run the contents of `supabase/migrations/20261220170152_portfolio_drafts.sql` once. This creates the private drafts table, owner policies and private image bucket. If you manage migrations with the Supabase CLI, link the dedicated project and apply the migration with your usual migration workflow instead. Avoid applying the same SQL twice.

## Configure authentication

In Authentication URL settings, set the site URL to `http://127.0.0.1:3000` for local development and allow `http://127.0.0.1:3000/auth/callback` as a redirect URL. Add your deployed origin and callback when deploying. Use the same host for signup and email confirmation. Enable email/password authentication and configure a production email provider before inviting real users.

Restart the app with `npm run dev`, then open `http://127.0.0.1:3000`. Create an account, confirm the email if required, and sign in. Studio opens automatically. Edit a résumé or portfolio and select **Save private draft**. Open it again from the Account drawer (Menu → Account).

## Verify isolation

Use two separate browser profiles and two test accounts. Save a draft with an image as account A. Confirm B cannot see or load A's draft or access its storage path. Confirm A can reload and update the draft, including image and animation settings. Check Supabase security advisors after applying the migration.

Images are private and signed URLs expire after one hour. Reopen the draft to refresh those URLs. Original résumé files and the full extracted source text are not saved by the account feature. Extracted fields and source quotes in the draft are private. Removing an image from a draft does not yet delete the uploaded object, so cleanup and account deletion remain future work. Public publishing is not implemented.

The account form submits through Next.js server actions and works without waiting for browser session initialization. Set PORTFOLIOFORGE_SITE_URL to your deployed site origin when deploying, and allow its /auth/callback URL in Supabase Auth settings.

## Email confirmation recovery

The account page offers a resend form after an unconfirmed sign-in. Check spam and open the link in the same browser used to sign up. If the link confirms the email but cannot restore the session, return to /account and sign in.

For links that work across browsers, set the Confirm signup email template in Supabase Authentication > Email Templates to use this link:

    {{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}

Set Site URL to the app origin first. The /auth/confirm route verifies the token and redirects to /account. Template changes apply to new emails, so request a fresh confirmation after changing it. Treat confirmation links as credentials and do not share them.