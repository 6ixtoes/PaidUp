# PaidUp waitlist page

A one-page site that gets shops and traders onto the PaidUp waitlist, with a second button to book a call on cal.com.
Plain HTML and CSS, no build step. Hosted on Vercel.

## Files

| File | What it is |
| --- | --- |
| `index.html` | The landing page (all copy lives here) |
| `privacy.html` | Privacy notice for the waitlist, served at `/privacy` |
| `style.css` | Colours, fonts and layout |
| `script.js` | **The links you edit** (waitlist form, call link, contact) and `?src=` tracking |
| `img/og.png` | Link preview picture for WhatsApp and social (1200 × 630) |
| `favicon.svg`, `img/apple-touch-icon.png` | Browser and home-screen icons |
| `vercel.json` | Clean URLs (`/privacy`) and security headers |

## Change the links

Open `script.js` and edit the `CONFIG` block at the top:

- `WAITLIST_URL`: your Tally, Google Form or WhatsApp chat link. Empty means the buttons scroll to the join section.
- `WAITLIST_SOURCE_FIELD`: the form's hidden field that receives the source tag (`source` for Tally; `entry.123…` for a Google Form pre-fill).
- `CALL_URL`: `https://cal.com/greamhq/business-check`
- `CONTACT_URL` / `CONTACT_LABEL`: email (`mailto:…`) or WhatsApp (`https://wa.me/…`) for the footer and privacy notice.

## Tracking sign-ups by channel

Share the page with a tag, for example `https://yourdomain.com/?src=wa-lagos`, `?src=email-uk` or `?src=partner-acpn`.
The tag is remembered in the visitor's browser and passed on:

- to the waitlist form's hidden field (Tally / Google Form), or added to the WhatsApp message as `(ref: wa-lagos)`;
- to the cal.com booking as `metadata[src]`, so each booking shows the channel.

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
