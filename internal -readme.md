# Save The Third Pole — website

React 18 + Vite + React Router, styled with CSS Modules and global CSS custom properties.

## Pages
Layout: "sideways" editorial style. Headings sit in a left column, content on the right, with no card boxes (`SideSection` component; `.glass` is now a flat panel with a thin rule).

| Route | Contents | Edit content in |
|---|---|---|
| `/` | Hero slideshow, What is the Third Pole? (4 figures), Where is the Third Pole? (map), Why it matters (4 points), Highlights (activities marked `highlight: true`), Who we are, newsletter. Small citation numbers link straight to the source | `src/data/thirdpole.js`, `src/data/activities.js` |
| `/about` | About us: who we are, mission, vision, Save the Holy Mountains, roadmap and commitments (placeholders, in `About.jsx`), **Team** (`/about#team`), volunteer roles. `/vision` redirects here | `src/data/thirdpole.js`, `src/data/content.js` |
| `/activities` | What we do (6 streams), activities with photo placeholders (add `image:`), Instagram of @savethethirdpole and @karakorambasecamp | `src/data/activities.js` |
| `/dashboard` | Glacier dashboard: Glacier Atlas (the only place it is embedded), outline map of the 10 largest glaciers coloured by area/elevation/range/slope, locator map, aspect rose, elevation profile, Randolph Glacier Inventory reference | `src/data/geo/top-glaciers.json` (from the Glacier-Web-Map repo) |
| `/competition` | Vanishing Ice, Rising Voices: countdown, categories, judging, entry form (to Google Drive), live entries gallery | `src/data/competition.js` |
| `/contact` | Contact form, ways to give (`/contact#donate`), map, FAQ | `src/data/content.js` |
| KarakoramBaseCamp ↗ | Menu link to karakorumbasecamp.com (replaces the old Blog), opens in a new tab | `NAV_LINKS` in `src/data/site.js` |

Maps are drawn in the browser with d3-geo from Natural Earth outlines (`world-atlas`), so they need no map service. To refresh the glacier outlines from the Glacier-Web-Map repo:
`npx mapshaper Top_Glaciers.geojson -simplify 1.2% keep-shapes -o precision=0.0005 format=geojson src/data/geo/top-glaciers.json`
(then reverse each ring's point order, as d3 expects clockwise outer rings).

## Run
```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build in dist/
npm run build:pages  # same, plus 404.html for GitHub Pages
```
`npm run build:single` makes a one-file preview build (memory router, no map iframe).


## Deploying to GitHub Pages
A workflow in `.github/workflows/deploy.yml` builds and publishes the site on every push to `main`.

1. Create a new **public** repository on GitHub, e.g. `save-the-third-pole` (no README).
2. From this folder:
   ```bash
   git init
   git add .
   git commit -m "Save The Third Pole website"
   git branch -M main
   git remote add origin https://github.com/<your-username>/save-the-third-pole.git
   git push -u origin main
   ```
3. On GitHub: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
4. Open the **Actions** tab, wait for "Deploy to GitHub Pages" to turn green (about a minute; re-run it if it ran before step 3).
5. The site is live at `https://<your-username>.github.io/save-the-third-pole/`.

The workflow sets the sub-path automatically. Naming the repo `<your-username>.github.io` serves it from the root instead.

### Email: can I get info@ with github.io?
No. GitHub Pages only hosts websites, so `karakoram-basecamp.github.io` cannot receive email. To get `info@yourdomain`:
1. Buy a domain and connect it to GitHub Pages (steps below).
2. Set up email for that domain:
   - **Free forwarding to Gmail:** Cloudflare Email Routing or ImprovMX forward `info@` to your existing Gmail. To send from `info@`, add it in Gmail under Settings → Accounts → "Send mail as".
   - **A separate inbox:** Zoho Mail (free plan) or Google Workspace. Nonprofits can apply to Google for Nonprofits.
3. Put the new address in `ORG.email` in `src/data/site.js`.

### Custom domain (needed for an info@ email address)
1. Buy a domain (e.g. `savethethirdpole.org`) from any registrar.
2. Add a file `public/CNAME` containing just the domain, commit and push.
3. At the registrar, add DNS records: four `A` records for `@` → `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`, and a `CNAME` for `www` → `<your-username>.github.io`.
4. Settings → Pages → Custom domain → enter the domain → tick **Enforce HTTPS** once offered.

### Contact form
GitHub Pages has no server. Create a free form at a service such as Formspree, then in the repo go to
**Settings → Secrets and variables → Actions → Variables → New repository variable**: `FORM_ENDPOINT` = your form URL. Push any change (or re-run the workflow) and the form sends real emails.

## Mountain Day Competition
Everything is in **`src/data/competition.js`**: dates, categories, prizes, rules, pop-up text, the guide link, hand-added entries and embedded materials.

- **Instructions & ToR (Google Doc):** paste the Doc's share link into `guideUrl` (Doc → Share → "Anyone with the link" → Viewer). It then appears at the top of the competition page, in the hero, in the pop-up, under the rules and in the agreement checkbox.
- **Pop-up:** shows on the home page once per visit while entries are open. Set `active: false` to switch the competition off; change `edition` for a new year.
- **Submissions → Google Drive → gallery:** follow `google-apps-script/README.md` (about 5 minutes), then paste the web-app URL into `submitEndpoint`. Each entry's file lands in your Drive folder, a row is added to the Google Sheet, and the entry **appears in the gallery immediately**. The entrant sees it straight away; other visitors within about a minute.
- **Moderating:** in the Sheet, set Status to `Hidden` to remove an entry, or `Winner` / `Runner-up` / `Featured` to add a badge. To review before anything goes public, set `AUTO_PUBLISH = false` in the script.
- **Hand-added entries:** for entries sent another way, save the file in `public/competition/entries/` and add a block to `ENTRIES`.
- **After the competition:** entries close automatically at `deadline`; remove `badge: 'New'` from the Competition link in `src/data/site.js`.

## Home background slideshow
The home page background drifts slowly and cross-fades between photos every 7 seconds.
1. Put your photo in `public/images/hero/` (landscape, about 2400 px wide, under 600 KB).
2. In `src/data/site.js`, find `HERO_SLIDES` and add a block:
   ```js
   {
     src: asset('images/hero/batura-glacier.jpg'),
     alt: 'Batura Glacier in Upper Hunza',
     credit: 'Batura Glacier · Photo: Your Name',
     creditHref: '',
   },
   ```
3. Commit and push. Delete a block to remove a photo; the order in the list is the order on screen.
To change the timing, edit `SLIDE_MS` at the top of `src/components/Hero.jsx`.

## Before launch
- **Team photos:** save square photos (600 × 600 px or larger) as `public/images/team/ajmal-masood.jpg`, `muneer-ahmed.jpg` and `khizer-zakir.jpg`. Until then the cards show initials. Bios, focus areas and links are in `TEAM` in `src/data/content.js`; Muneer's and Khizer's profiles still need text.
- `src/data/site.js` — real email address, social profile URLs, map location.
- `public/logo.svg` and `public/favicon.svg` — placeholder logo; replace with the official one.
- Hero photo of Rakaposhi loads from Wikimedia Commons (CC BY-SA, credit shown in the hero). Self-hosting it is recommended; see the comment in `src/data/site.js`.
- `src/data/content.js` — dashboard figures are **sample data**; team bios and blog posts are draft copy to review.
- Replace picsum.photos placeholders (`img()` helper) with your own photography.
- The contact form sends real messages once `FORM_ENDPOINT` is set (see above). The newsletter form still simulates signup; connect it to your newsletter provider.

## Structure
```
src/
  components/   Navbar, Hero, Carousel, FaqAccordion, ContactForm, NewsletterForm,
                MapEmbed, StatsCounter, AreaChart, ParallaxBand, Reveal, …
  hooks/        useInView, useCountUp, useParallax
  pages/        Home, Vision, Dashboard, Blog, Contact, NotFound
  data/         site.js (config), content.js (all copy and data)
  styles/       global.css (tokens, light/dark theme, utilities)
```

WHere is the third pole

Map and regions 

What is Third Pole?

Button Stats

Mission:

Save the Holy Mountains: The Importance of Indigenous Practices in the Age of Climate Change

    Beyond data and facts, being an indigenous forum we advocate for the preservation of indigenous knowledge and respect for the sacred landcapes.
    Indigenous communities in the Hindukush-Karakoram-Himalaya (HKH) region hold profound spiritual connections with their natural environment. Ancient rituals such as glacier grafting (merging black and white glaciers), ritualistic irrigation ceremonies (Rajaki/Il Khudai), and the preservation of sacred trees (e.g., junipers) reflect ancient climate-aware customs.
    Adherence to these practices often surpasses compliance with government laws (e.g., Bhutan bans climbing above 6000m based on spiritual beliefs).

Concept of Holy Mountains

    Mountains in the HKH region are revered as sacred entities, often inhabited by fairies, spirits, or deities.
    Local legends that highlight the sacredness of mountain landscapes — such as tales of fairies in meadows, ice peaks and prohibitions against killing mountain goats — illustrate a worldview where nature commands deep respect.
    Rivers like the Indus and “Sujukum Chhishko”(Holy Mountains)  in burushaski, an indigenous language in karakoram“ were worshipped and protected through various forms of rituals.
    The indigenous belief system of sacredness promotes a balanced ecosystem where humans, nature, and the universe coexist harmoniously
    Today , mass tourism, and modernisation threaten this traditional knowledge.
    Recent catastrophes in Pakistan highlight the urgency of revitalising and integrating indigenous insights into contemporary policies.
    Viewing mountains as sacred and recognising indigenous communities as custodians of the environment are crucial for securing a sustainable future.

We aim to educate public through sports activities and promote the cause of SAVE THE THIRD POLE. Our campaign is to raise awareness about ancient belief systems and indigenous knowledge, which offer effective environmental ethics founded on respect, harmony, and preservation. Reviving these traditions is indispensable amidst the climate crisis
