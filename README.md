# Next.js Authentication with Email Verification

A small authentication app built with the **Next.js App Router**, React, MongoDB, and Mailtrap Email Sandbox. Users can sign up, verify their email, log in, view a profile, and log out.

## What Next.js does in this project

Next.js uses the `app/` directory for both UI pages and server endpoints:

- A `page.tsx` file renders a page at its folder path. For example, `app/signup/page.tsx` is `/signup`.
- A `route.ts` file handles HTTP requests. For example, `app/api/users/signup/route.ts` handles `POST /api/users/signup`.
- Files under `app/api/` run on the server, so database access, password hashing, JWT signing, and SMTP credentials stay out of browser code.
- Client pages use React and Axios to submit forms and display API responses.

## Folder and file map

| Path | Purpose |
| --- | --- |
| `app/` | App Router pages, API endpoints, shared layout, and global styles |
| `app/signup/` | Signup form at `/signup` |
| `app/login/` | Login form at `/login` |
| `app/verifyemail/` | Page opened by the verification link at `/verifyemail?token=...` |
| `app/profile/` | Profile page shown after login |
| `app/api/users/signup/` | Creates an account and sends the verification email |
| `app/api/users/verifyEmail/` | Checks the verification token and marks the account verified |
| `app/api/users/login/` | Checks credentials and creates the login cookie |
| `app/api/users/me/` | Returns the current user's profile data |
| `app/api/users/logout/` | Clears the login cookie |
| `dbConfig/dbConfig.ts` | Connects to MongoDB using `MONGO_URL` |
| `helpers/mailer.ts` | Creates verification tokens and sends email with Nodemailer |
| `helpers/getDataFromToken.ts` | Reads and verifies the JWT from the request cookie |
| `models/userModel.js` | Mongoose user schema, including verification fields |
| `proxy.ts` | Redirects between public and protected page routes based on the login cookie |
| `public/` | Static files served from the site root |
| `package.json` | Dependencies and commands such as `npm run dev` |


### Signup

1. The signup page sends the username, email, and password to `POST /api/users/signup`.
2. The server normalizes the email, hashes the password with bcrypt, and saves a user with `isVerified: false`.
3. `helpers/mailer.ts` creates a verification token, stores it with a one-hour expiry, and sends a link using Mailtrap SMTP.
4. If an unverified account already exists and the submitted password matches, signup sends another verification email. This lets a user retry after an SMTP failure.

### Verify email

1. Open the newest verification message in the Mailtrap Sandbox inbox and click its link.
2. The link opens `/verifyemail?token=...`. That page sends the token to `POST /api/users/verifyEmail`.
3. The API finds a matching, unexpired token, changes `isVerified` to `true`, then clears the token fields.

Mailtrap Email Sandbox captures test messages in its inbox. It does not deliver them to the address in the `To` field. For this project, use the Sandbox SMTP credentials, not Live Sending credentials or an API token.

### Login and logout

- `POST /api/users/login` checks the email and bcrypt password. It rejects an unverified user.
- After successful login, the server signs a JWT with `JWT_SECRET` and sets it in an HTTP-only cookie with a one-day lifetime.
- `proxy.ts` uses the cookie to redirect between `/login`, `/signup`, `/`, and `/profile`.
- `GET /api/users/logout` expires the cookie.

## Environment variables

Create or update `.env` in the project root. Never commit real secrets.

```env
MONGO_URL=your_mongodb_connection_string
JWT_SECRET=your_long_random_secret

MAILTRAP_HOST=sandbox.smtp.mailtrap.io
MAILTRAP_PORT=2525
MAILTRAP_USER=your_email_sandbox_smtp_username
MAILTRAP_PASS=your_email_sandbox_smtp_password
```

Get `MAILTRAP_USER` and `MAILTRAP_PASS` from **Mailtrap → Email Sandbox → your sandbox → Integrations → SMTP**. The app defaults to the host and port above if those two optional settings are omitted. Restart the development server after changing `.env` so Next.js loads the updated values.

If SMTP sending fails after the user was saved, signup shows an error and leaves the account unverified. Enter the correct SMTP settings, restart the server, then submit signup again with the same email and password to resend the message.

## Run locally

1. Install dependencies:

   ```bash
   npm install
   ```

2. Set the environment variables above.
3. Start the development server:

   ```bash
   npm run dev
   ```

4. Open [http://localhost:3000/signup](http://localhost:3000/signup), sign up, and find the message in your Mailtrap Sandbox inbox.
5. Click the link, confirm the verification page says the email is verified, then log in at `/login`.

## Project commands

```bash
npm run dev    # Start the development server
npm run lint   # Run ESLint
npm run build  # Build the production app
npm run start  # Start the production server after a build
```
