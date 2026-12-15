# Setup & Publishing Guide (Google Sheets + GitHub Pages)

Everything for Mircea Chipara's memorial page is ready to customize and publish. You can do these three quick steps in about 5–10 minutes.

---

## Step 1 — Connect Your Google Sheet (~3 minutes)

This gives your family a private spreadsheet with live RSVP headcounts and a one-click checkbox to hide any public message if ever needed.

1. Go to [sheets.new](https://sheets.new) to create a new blank Google Sheet (name it e.g. **Mircea Chipara — Funeral RSVPs & Tributes**).
2. In the top menu, click **Extensions → Apps Script**.
3. Delete any starter code in `Code.gs`, then copy-paste the entire contents of `google-apps-script/Code.gs` from this folder and click the **Save** icon.
4. In the toolbar at the top, make sure the function dropdown says **`setupSheets`**, then click **Run**.
   - Google will ask you to review permissions once (click **Review permissions → Choose your account → Advanced → Go to Untitled project (unsafe) → Allow**). This only grants your own script permission to write to your own spreadsheet.
   - Check back in your Google Sheet — you will now see two formatted tabs: **`RSVPs`** (with live headcount totals at the top) and **`Thoughts & Prayers`**.
5. Back in Apps Script, click **Deploy → New deployment**.
   - Click the gear icon next to *Select type* and choose **Web app**.
   - **Execute as:** `Me`
   - **Who has access:** `Anyone`
   - Click **Deploy**, then copy the **Web app URL** (it ends in `/exec`).
6. Open `config.js` in this folder and paste that URL into `apiUrl`:
   ```js
   apiUrl: "https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec",
   ```

---

## Step 2 — Add Mircea's Photo & Details

1. **(Optional) Portrait photo:** Copy a favorite photo into `assets/portrait.jpg`, then set `portraitUrl: "./assets/portrait.jpg"` in `config.js`. (If left blank, the page shows a clean `MC` monogram emblem.)
2. **Dates, biography, and service details:** Edit `config.js` to fill in:
   - `person.years` and `person.epitaph`
   - `biography.paragraphs`
   - `services.items` (funeral date, time, venue, address, Google Maps link; add `startLocal`/`endLocal` to enable the **Add to Calendar** button)
   - `rsvp.askAboutReception` (set to `false` if there is no separate reception)

---

## Step 3 — Publish on GitHub Pages (~3 minutes)

1. Create a new repository on [github.com/new](https://github.com/new) — for example, `mircea-chipara` (select **Public** if on a free GitHub plan; the site itself includes `noindex` and `robots.txt` so it stays unlisted from Google search).
2. Push this folder to GitHub from your terminal:
   ```bash
   cd /Users/ochipara/Working/Dad
   git init
   git add .
   git commit -m "Create memorial page for Mircea Chipara"
   git branch -M main
   git remote add origin https://github.com/<YOUR-GITHUB-USERNAME>/mircea-chipara.git
   git push -u origin main
   ```
3. In your repository on GitHub, go to **Settings → Pages**:
   - **Source:** `Deploy from a branch`
   - **Branch:** `main` and folder `/ (root)` → click **Save**.
4. After ~1 minute, GitHub will show your live link at:
   `https://<YOUR-GITHUB-USERNAME>.github.io/mircea-chipara/`

> **Updating later:** Whenever you add the exact service date, photo, or obituary, edit `config.js` (either locally and `git push`, or directly on GitHub.com) and GitHub Pages updates automatically within a minute.

---

## Managing RSVPs & Messages

- **Check headcount:** Open the **`RSVPs`** tab in your Google Sheet. Rows 2–3 automatically sum **Estimated Attending Guests**, **Unsure / Maybe Guests**, **Reception Headcount**, and **Total Responses**. RSVP data is never shown on the website.
- **Hide a message:** Open the **`Thoughts & Prayers`** tab and uncheck the **`Visible`** checkbox in Column F. It disappears from the public page immediately while staying preserved in your sheet.
- **Save a keepsake:** Click **Print Keepsake** on the live website and choose **Save as PDF** (or print) for a clean booklet of his tribute and every shared message.
