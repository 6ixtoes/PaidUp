# PaidUp waitlist page

A one-page site that gets shops and traders onto the PaidUp waitlist, with a second button to book a call on cal.com.
Plain HTML and CSS, no build step. Hosted on Vercel.

## Files

| File | What it is |
| --- | --- |
| `index.html` | The landing page (all copy lives here) |
| `privacy.html` | Privacy notice for the waitlist, served at `/privacy` |
| `style.css` | Colours, fonts and layout |
| `script.js` | **The settings you edit** (Google Sheet address, call link, contact), the sign-up form and `?src=` tracking |
| `google-apps-script/` | The script that saves sign-ups into the company Google Sheet, with setup steps |
| `img/og.png` | Link preview picture for WhatsApp and social (1200 × 630) |
| `favicon.svg`, `img/apple-touch-icon.png` | Browser and home-screen icons |
| `vercel.json` | Clean URLs (`/privacy`) and security headers |

## Change the links

Open `script.js` and edit the `CONFIG` block at the top:

- `SHEET_ENDPOINT`: the Google Apps Script web app address that saves sign-ups to the Google Sheet. Set it up with [`google-apps-script/SETUP.md`](google-apps-script/SETUP.md). While empty, the form asks people to book a call instead.
- `CALL_URL`: `https://cal.com/greamhq/business-check`
- `CONTACT_URL` / `CONTACT_LABEL`: email (`mailto:…`) or WhatsApp (`https://wa.me/…`) for the footer and privacy notice.

## Tracking sign-ups by channel

Share the page with a tag, for example `https://yourdomain.com/?src=wa-lagos`, `?src=email-uk` or `?src=partner-acpn`.
The tag is remembered in the visitor's browser and passed on:

- into the **Source** column of the Google Sheet with each sign-up;
- to the cal.com booking as `metadata[src]`, so each booking shows the channel.

## Short link (Bitly)

The official short link is **https://bit.ly/Paidupng**. It is set as `SHARE_URL` in `script.js` and used by the "Share on WhatsApp" buttons and the footer.

To make more links:

After the site is live on Vercel:

1. Sign in at https://bitly.com with the company account and click **Create new → Link**.
2. Paste the Vercel address, e.g. `https://paidup.vercel.app/?src=bitly`, and click **Create**.
3. Optional: set a custom back-half, e.g. `bit.ly/paidup-waitlist`.
4. For each outreach channel, make one more link with its own tag, e.g. `https://paidup.vercel.app/?src=wa-lagos` → `bit.ly/paidup-lagos`. Bitly counts clicks per link, and the Sheet shows sign-ups per tag.

## Deploy on Vercel

1. Vercel → Add New → Project → import `6ixtoes/paidup`. Framework preset: **Other**. No build command, no output directory.
2. Deploy. Every push to `main` redeploys.
3. Project → **Analytics** → Enable Web Analytics (page views on every plan; click events need a plan that includes custom events).
4. Optional: Settings → Domains to add your own domain.
5. Once you know the final address, change the two `/img/og.png` values in `index.html` to the full address (`https://yourdomain.com/img/og.png`) so WhatsApp shows the preview picture.

## Preview locally

```
python3 -m http.server 8000
```
Then open http://localhost:8000.
