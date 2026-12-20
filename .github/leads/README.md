# Lead inbox (Google Sheet + notifications)

Every contact message and quote request already reaches you by email through
Formspree. This adds a second copy that lands in a Google Sheet you own, sends
you a notification with one-tap WhatsApp / email reply links, and sends the
visitor a short acknowledgement in their language.

## Setup (about 5 minutes, once)

1. Create a new Google Sheet in your Google account, for example **Website leads**.
2. In the sheet: **Extensions → Apps Script**.
3. Delete the sample code, paste the contents of [`apps-script.gs`](apps-script.gs), and save.
4. **Deploy → New deployment → Select type: Web app**.
   - Description: `Lead inbox`
   - Execute as: **Me**
   - Who has access: **Anyone**
5. Click **Deploy**, review the permissions Google asks for (spreadsheet and sending email as you), and allow them.
6. Copy the **Web app URL**. It looks like `https://script.google.com/macros/s/…/exec`.
7. Put it in `assets/js/config.js`:

   ```js
   leads: 'https://script.google.com/macros/s/…/exec'
   ```

8. Commit and push. Send one test message from the contact form; a row appears in
   the **Leads** sheet and you get a notification email.

## Notes

- The sheet's `status` column starts as `new`; change it to `contacted`, `won` or `lost` as you work the lead.
- Set `AUTO_REPLY = false` at the top of the script to stop acknowledgements to visitors.
- Limits: honeypot field, at most 40 leads per 6 hours, at most one acknowledgement per address per 6 hours.
- After editing the script, use **Deploy → Manage deployments → Edit → New version** so the same URL serves the new code.
- Each submission is also counted in GoatCounter as an event (`lead-contact` or `lead-quote`).
