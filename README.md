# anzhu.mov

Personal photography and visual archive built with Next.js 16 (Pages Router), React, TypeScript, Tailwind CSS and Motion.

Pages: **Home** (randomised collage), **Work** (project galleries), **Dump** (masonry archive), **Films** (hover-to-preview video wall), **About**, **Contact**. One shared fullscreen viewer for images and video.

> All sample photos and films are procedurally generated and stamped **PLACEHOLDER**. Replace them before launch.

---

## Deploy to Vercel

The public site works without credentials or environment variables.

1. Push this folder to GitHub, including `bun.lock`, `src/content` and `public`.
2. [Import the repository in Vercel](https://vercel.com/new). Use the folder containing `package.json` as the project root.
3. Select **Next.js** and keep the default install, build and output settings. Clear any old Vite overrides such as `dist` if reusing a project.
4. Click **Deploy**. Open a project under `/work` and reload it to check the deployment.

For a direct deployment from this directory, run `npx vercel --prod` and follow the prompts. Git integration is useful if you want the editor to trigger redeployments.

Canonical URLs, social previews and the sitemap use Vercel's production hostname when available and fall back to `https://anzhu.mov`. To override it, set `SITE_URL` in Vercel to your full public URL (for example, `https://example.com`) and redeploy.

## Run locally

Use Node.js 22 or 24 and Bun 1.2 or later. The install command matches `vercel.json` and uses prebuilt native packages. The build generates thumbnails, validates the entries, writes the sitemap and pre-renders the public pages.

```bash
bun install --frozen-lockfile --ignore-scripts
bun run dev        # http://localhost:3000
bun run check      # TypeScript and content checks
bun run build
bun run start      # serve the production build
```

## Optional editor setup at `/admin`

Decap CMS saves changes to GitHub. A connected Vercel project redeploys when those changes reach its production branch.

### One-time setup

1. Put the project on GitHub (private or public).
2. Open `public/admin/config.yml` and change `repo:` to `your-github-name/your-repo-name`. Update `branch:` if your production branch differs from `main`.
3. On GitHub: **Settings → Developer settings → OAuth Apps → New OAuth App**
   - Homepage URL: `https://your-domain`
   - Authorization callback URL: `https://your-domain/api/callback`
   - Create a client secret.
4. In Vercel: **Project → Settings → Environment Variables**, add:
   - `GITHUB_CLIENT_ID`
   - `GITHUB_CLIENT_SECRET`
   - optional `GITHUB_SCOPE=public_repo` (use this if the repo is public; default is `repo`)
5. Redeploy, then open `https://your-domain/admin` and log in with GitHub.

Use the same domain for the editor and OAuth callback. Keep the client secret in the server environment.

### Using it

Collections: **Photographs & films**, **Projects**, **Films**, **Settings** (taglines, intros, about text, email, Instagram).
Edit, then use **Publish → Publish now**. Uploads go to `public/images` (or `public/videos`).

### Edit locally

```bash
npx decap-server     # terminal 1
bun run dev          # terminal 2
```
Open `http://localhost:3000/admin`. Local edits go to your working folder.

## Content format

Each entry is one JSON file, and **the file name is its id and URL**. The editor writes these for you; you can also edit by hand.

| Folder | Fields |
|---|---|
| `src/content/photos/<id>.json` | `title`, `src` (image or video path), `alt`, `date`, `location`, `categories`, `tags`, optional `video`, `poster`, `mediaType` |
| `src/content/projects/<slug>.json` | `title`, `description`, `date`, `location`, `categories`, `coverImage`, `imageIds`, `featured`, `sortOrder` |
| `src/content/films/<slug>.json` | `title`, `url` or `video`, `preview`, `previewStart`, `previewEnd`, `poster`, `date`, `duration`, `role`, `location`, `description`, `sortOrder`, plus the film page template: `synopsis`, `credits`, `specs`, `process`, `stills`, `screenings` |
| `src/content/site.json` | all editable text: tagline, intros, email, Instagram, About |

- A photo belongs to a project when the project lists its id in `imageIds`.
- Run `bun run images` after adding local photos. Each build also generates thumbnails and `src/content/media-meta.json` automatically.
- On Vercel, originals over 2400 px or 500 KB are shrunk in the build copy only. Your repo files are untouched.

## Films

The Films page is a wall of clips. At rest they are dark; hovering one brings it to full colour, expands it beyond its neighbours and plays a silent 5-10 second highlight. Click opens the full film in a player (deep link: `/films?watch=<slug>`; Back closes it; arrows and Esc work).

Add a film in the editor, in one of three ways:

1. **YouTube or Vimeo link**: paste it in `url`. The highlight plays a segment of that video (`previewStart` / `previewEnd`, seconds). YouTube posters are automatic; Vimeo needs a `poster` image.
2. **Your own video file**: upload to `video`. The highlight loops a stretch of it (`previewStart` / `previewEnd`).
3. **Own file plus a short preview clip**: also upload `preview` (5-10 s, small). Best for fast hover.

### The film page (template for every film)

Clicking a film opens it with **the video alone on the first screen**. Underneath, the film's page sits faint, and comes up to full strength as the visitor scrolls (or presses Details, or the Down/Page Down/End keys). Every film uses the same template, and each part is optional and simply hidden when empty:

1. big title and the date / length / role / place line
2. **Credits** (role + name) and **Details** (camera, lens, format, software...) in the left column; **Screenings & press** below them
3. **Synopsis** (large serif; falls back to the short description) and **Making of**, on the right
4. **Stills & behind the scenes**: a grid of images
5. **Next film**

In the editor these are the fields under "Short description". Leave a blank line between paragraphs in Synopsis and Making of.

A `poster` image is required for uploaded files and Vimeo. Touch devices skip the dim/expand/preview; tapping opens the player. `prefers-reduced-motion` disables previews and expansion. Films with no poster, or with neither link nor file, are skipped.

For large films, host on YouTube (unlisted works) and paste the link. Do not commit big video files to Git.

## Appearance controls

In `src/site.config.ts`:
- `collage`: `layout` (`'flush'` or `'loose'`), `rowHeight`, `variation`, `maxPerRow`, `gap`, `edge`.
- `themeFilters`, `workFilters`, `dumpFilters`: the filter chips.
- `dumpOrder`, `dumpPageSize`, `dumpRecentCount`, `allowDownload` (off by default).

Colours are tokens in `src/styles/index.css` (`@theme`).

## Folder map

```
src/pages/api/       Next.js routes for editor login (auth.js, callback.js)
public/admin/        editor (index.html, config.yml)
public/images|videos media
scripts/             process-images, check-content, make-sitemap
src/components/      Header, viewer, galleries, FilmTile, FilmPlayer ...
src/content/         photos/ projects/ films/ site.json
src/lib/             content loading, collage engine, random, video URL parser
src/pages/           Home, Work, Project, Dump, Films, About, Contact
```

## Before you go live

- [ ] Replace all PLACEHOLDER photos and films (delete the sample files in `src/content/` and `public/`).
- [ ] Set real email and Instagram in Settings (`site.json`).
- [ ] Replace `public/og.jpg` (social share image) and `public/favicon.svg`.
- [ ] If using a custom domain, check the canonical URLs in `/sitemap.xml`.
- [ ] If using the editor, set `repo:` in `public/admin/config.yml` and the OAuth variables.
- [ ] Rewrite About with your real story; nothing there is a real credential.
- [ ] `bun run check` passes.

## Notes

- Not verified in the build sandbox: real YouTube/Vimeo playback, live GitHub login, web fonts, real phones. Test these after deploy.
- The Contact form opens the visitor's mail app (mailto); it does not send mail itself.
