# CV site

Static CV page for GitHub Pages. `cv.json` is the single source of truth: the web page, the Word file and the PDF are all generated from it.

```
cv.json          the content (edit this)
site.json        your domain, repo URL, download filename
build_site.js    cv.json → index.html   (node build_site.js)
index.html       generated page: do not edit by hand
fonts/           JetBrains Mono 400/500/600, subset to Latin, woff2
cv.pdf           web download: generated with --no-phone (regenerate when cv.json changes)
favicon.svg, og.png, robots.txt, CNAME, .nojekyll
```

## Publish on GitHub Pages

1. **Create the repository** at github.com, e.g. `lukdmine/cv`, and push this folder to its `main` branch.
2. **Set your domain** in two places: `CNAME` (the bare domain, e.g. `lukasdadak.com`) and `"url"` in `site.json`, then run `node build_site.js` and commit.
3. **Enable Pages**: repository *Settings → Pages → Build and deployment*: Source "Deploy from a branch", branch `main`, folder `/ (root)`.
4. **DNS at your registrar**:
   - apex (`@`) → four `A` records: `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
   - `www` → `CNAME` record pointing to `lukdmine.github.io`
5. Back in *Settings → Pages*, enter the custom domain; wait for the DNS check to pass (usually minutes, up to an hour), then tick **Enforce HTTPS**.

That's it. Every push to `main` redeploys within about a minute.

## Updating the CV

1. Edit `cv.json`.
2. `node build_site.js` to regenerate `index.html`.
3. Regenerate `cv.pdf` from the same `cv.json` (the docx generator with `--no-phone`), or export it from the page with the browser's *Print → Save as PDF*, which uses the built-in print stylesheet.
4. Commit and push.

## Privacy

`site.json` controls what a public page reveals: `contact.phone` (off by default), `contact.email` (`obfuscated` = an Email button whose address is assembled by JavaScript on click, so it is not in the HTML source; `plain`; or `none`), `contact.linkedin`, and `wordDownload`. The web `cv.pdf` is generated without the phone number; keep the full-contact PDF for direct applications.

## Notes

- `og.png` is the preview image shown when the link is shared (LinkedIn, Slack, iMessage). Regenerate it if the name or tagline changes.
- The page follows the system dark mode and has a toggle in the nav (remembered per browser); print always uses the light palette and fits one A4 page.
- Fonts are self-hosted, so the page makes no third-party requests.
