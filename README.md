# Hitwicket Test Plan banner (Cloudflare Worker)

Draws the Test Plan banner (logo, title, Pass / Fail / NA / Blocked cards, coverage ring, total runs) as a picture.
The QA sheet shows it with IMAGE(); the counts are part of the link, so it redraws whenever a result changes.

## Deploy (once, ~5 minutes)
1. Install Node.js 18+, then in this folder:  `npm install`
2. `npx wrangler login`   (opens Cloudflare in the browser — use the account that hosts your other Workers)
3. `npx wrangler deploy`  → prints the address, e.g. https://hitwicket-banner.<your-subdomain>.workers.dev
4. Open that address in a browser: it should say "Hitwicket banner service is running".
5. In the sheet: Hitwicket › ⚙️ Settings › 🖼️ Set Banner Service URL → paste the address → then Hitwicket › 🎨 Test Plan look › Navy or Purple.

To use it in every copy of the template, save BANNER_URL in the QAConfig library instead.

## Notes
- Drawing one banner takes about 0.1–0.3 s of CPU, which is over the Workers **Free** plan limit (10 ms).
  It needs the Workers **Paid** plan (USD 5/month for the whole account). Each picture is cached, so it only draws
  when a number changes.
- Optional lock: `npx wrangler secret put BANNER_KEY`, then add the same key in the sheet setting (Set Banner Service URL asks for it).
- Clear the setting in the sheet to go back to the plain cell banner at any time.
- Font: Montserrat (SIL Open Font License, fonts/OFL.txt).
