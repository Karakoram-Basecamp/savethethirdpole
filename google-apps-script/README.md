# Competition entries → Google Drive → website gallery

The website form sends each entry to a small Google Apps Script. The script
saves the file in a Drive folder (one subfolder per category), adds a row to
a Google Sheet, and serves the list of entries that the website's gallery
shows, so new entries appear on the site right away. It is free and runs on
your Google account.

## Set up (about 5 minutes)

1. **Make the folder.** In Google Drive, create a folder, e.g.
   `Mountain Day Competition 2026 — Entries`. Open it and copy the ID from
   the address bar (the part after `/folders/`).
2. **Make the sheet.** In the same folder: New → Google Sheets. Name it
   `Mountain Day Competition 2026 — Entries log`.
3. **Add the script.** In the sheet: **Extensions → Apps Script**. Delete
   the sample code, paste everything from `Code.gs`, and set at the top:
   - `FOLDER_ID` — the ID from step 1
   - `NOTIFY_EMAIL` — your email if you want a message for each entry
   Click **Save**.
4. **Grant permission.** Choose `testSetup` in the function menu and click
   **Run**. Approve the permissions (Google shows "unverified app" because it
   is your own script: Advanced → Go to project → Allow). The log should say OK.
5. **Publish it.** **Deploy → New deployment →** gear icon **→ Web app**.
   - Execute as: **Me**
   - Who has access: **Anyone**
   Click **Deploy** and copy the **Web app URL** (ends in `/exec`).
6. **Connect the website.** Paste the URL into `submitEndpoint` in
   `src/data/competition.js`, then commit and push.

Test it: open the web-app URL in a browser (you should see "receiver is
running"), then send a test entry from the website and check the folder and
sheet.

## Changing the script later
After editing `Code.gs`: **Deploy → Manage deployments → ✏️ Edit → Version:
New version → Deploy**. The URL stays the same.

## Managing what appears on the website
Every entry starts with Status `New` and is shown in the gallery straight
away (within about a minute for other visitors). In the Sheet, change Status to:

| Status | Effect on the website |
|---|---|
| `New` / `Approved` / `Shortlisted` | shown |
| `Winner`, `Runner-up`, `Featured` | shown with that badge |
| `Hidden`, `Rejected`, `Spam` | removed |

Prefer to review before anything goes public? Set `AUTO_PUBLISH = false` in
`Code.gs` and redeploy (see above). Then only `Approved`, `Featured`,
`Winner` and `Runner-up` entries are shown.

Uploaded files are set to "anyone with the link can view" so the gallery can
display them. They are not listed or searchable; emails are never shown.

Video links are saved unchanged and passed to the website gallery. YouTube,
Vimeo and Google Drive links can play as embedded videos when viewing and
embedding are enabled for the link. Multiple uploaded photos are kept together
as one entry; open the entry in the gallery to browse its photos.
