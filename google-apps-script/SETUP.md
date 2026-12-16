# Connect the sign-up form to a Google Sheet

About 10 minutes. Do this while signed in to the **company Google account** (greambusinesssolutions@gmail.com), so the sheet and the sign-ups belong to the company.

## 1. Make the sheet

1. Go to https://sheets.new and name the sheet **PaidUp waitlist**.
2. Leave it empty. The script adds a **Waitlist** tab with the column headings on the first sign-up.

## 2. Add the script

1. In the sheet: **Extensions → Apps Script**.
2. Delete what is in `Code.gs` and paste the whole of [`Code.gs`](./Code.gs) from this folder.
3. Optional: put an email address between the quotes in `NOTIFY_EMAIL` to get an email for every sign-up.
4. Click **Save** (the disk icon).
5. In the function menu at the top, pick **testSignup** and press **Run**. Allow the permissions it asks for. A row marked TEST should appear in the **Waitlist** tab. Delete it.

## 3. Deploy it as a web app

1. Click **Deploy → New deployment**.
2. Click the gear next to "Select type" and pick **Web app**.
3. Description: `PaidUp waitlist`.
4. **Execute as: Me** (the company account).
5. **Who has access: Anyone**. This lets the website send sign-ups in. It does not let anyone read the sheet.
6. Click **Deploy**, then **Authorize access**, pick the company account, and allow it. If Google shows "Google hasn't verified this app", click **Advanced → Go to PaidUp waitlist (unsafe)**. It is your own script, so this is expected.
7. Copy the **Web app URL**. It ends in `/exec`.

## 4. Put the address in the website

1. Open `script.js` in the repo.
2. Paste the address between the quotes on the `SHEET_ENDPOINT:` line, for example
   `SHEET_ENDPOINT: "https://script.google.com/macros/s/AKfy.../exec",`
3. Commit. Vercel redeploys within a minute.

Or send the address to Claude in the project thread and it will be added for you.

## 5. Test

1. Open the live page with a test tag, for example `https://your-site.vercel.app/?src=test`.
2. Fill in the form and press **Join the waitlist**.
3. A new row appears in the **Waitlist** tab within a few seconds, with `test` in the Source column. Delete the test row afterwards.

## If you change the script later

Use **Deploy → Manage deployments → (pencil) Edit → Version: New version → Deploy**. This keeps the same `/exec` address, so the website does not need changing.

## No row appears? Check these in order

1. **Open the `/exec` address in your browser.** You should see `{"ok":true,"service":"PaidUp waitlist",...}`.
   - A Google sign-in page or "access denied" means **Who has access** is not **Anyone**. Fix it in **Deploy → Manage deployments → Edit**.
   - "Script function not found: doGet" means the deployment is running old code: deploy a **New version** (below).
2. **Run `testSignup` in the editor.** If it errors with "No sheet found", the script was made at script.google.com instead of from the sheet. Either open it from the sheet (Extensions → Apps Script) or paste the sheet's ID into `SHEET_ID`.
3. **Deploy a new version after any code change.** Saving is not enough: **Deploy → Manage deployments → pencil → Version: New version → Deploy**. The `/exec` address stays the same.
4. **Look at Executions** (clock icon on the left of the editor). Each sign-up shows as a `doPost` run; click a failed one to see the error.
