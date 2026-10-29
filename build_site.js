#!/usr/bin/env node
// Generates index.html from cv.json + site.json. Run after editing either:  node build_site.js
// No dependencies beyond Node itself.
const fs = require("fs");
const path = require("path");

const cv = JSON.parse(fs.readFileSync(path.join(__dirname, "cv.json"), "utf8"));
const site = JSON.parse(fs.readFileSync(path.join(__dirname, "site.json"), "utf8"));

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const tidy = (s) => esc(s).replace(/(?<=[A-Za-z])-(?=[A-Za-z])/g, "&#8209;"); // keep hyphenated words together
const list = (items) => `<ul>${items.map((b) => `<li>${tidy(b)}</li>`).join("")}</ul>`;

const description = `${cv.summaryLead}${cv.summaryRest}`.replace(/\s+/g, " ").trim();

// ---- contact links (what a public page shows is configured in site.json) ----
const c = site.contact || {};
const [emailUser, emailHost] = cv.email.split("@");
const rev = (x) => x.split("").reverse().join("");
const links = [
  `<a href="cv.pdf" download="${esc(site.fileStem)}.pdf">Download PDF</a>`,
  c.email === "obfuscated" ? `<a href="#" id="email" data-u="${esc(rev(emailUser))}" data-h="${esc(rev(emailHost))}">Email</a>` : "",
  c.email === "plain" ? `<a href="mailto:${esc(cv.email)}">${esc(cv.email)}</a>` : "",
  c.phone ? `<a href="tel:${esc(cv.phone.replace(/\s+/g, ""))}">${esc(cv.phone)}</a>` : "",
  `<a href="${esc(cv.githubUrl)}" rel="me">GitHub</a>`,
  c.linkedin ? `<a href="https://www.linkedin.com/in/${esc(c.linkedin)}" rel="me">LinkedIn</a>` : "",
  site.wordDownload ? `<a href="cv.docx" download="${esc(site.fileStem)}.docx">Word</a>` : "",
].filter(Boolean).join('<span class="sep">·</span>');

// ---- sections ----
const meta = (p) => {
  const text = esc(p.meta.replace(/\s*·\s*github\.com\/\S+/, ""));
  return p.url ? `${text}<span class="sep">·</span><a href="${esc(p.url)}">${esc(p.url.replace(/^https?:\/\//, ""))}</a>` : text;
};
const projects = cv.projects.map((p) => `
      <article class="item">
        <h3>${esc(p.title)}</h3>
        <p class="meta">${meta(p)}</p>
        ${p.bullets ? list(p.bullets) : `<p>${tidy(p.desc)}</p>`}
      </article>`).join("");
const skills = cv.skills.map((s) => `
        <div class="kv"><dt>${esc(s.label)}</dt><dd>${esc(s.items.join(", "))}</dd></div>`).join("");
const languages = cv.languages.map((l) => `
        <div class="kv"><dt>${esc(l.lang)}</dt><dd><b>${esc(l.level)}</b>${l.note ? ` <span class="muted">· ${esc(l.note)}</span>` : ""}</dd></div>`).join("");
const sailing = cv.sailing.map((s) => `
        <div class="kv"><dt class="fig">${esc(s.fig)}</dt><dd>${esc(s.text)}</dd></div>`).join("");
const degrees = cv.degrees.map((d) => `
        <div class="degree"><span class="deg">${esc(d.deg)}</span><span>${esc(d.field)}</span><span class="dates">${esc(d.dates)}</span></div>`).join("");
const nav = [["experience", "Experience"], ["projects", "Projects"], ["education", "Education"], ["skills", "Skills"]]
  .map(([id, t]) => `<a href="#${id}">${t}</a>`).join("");

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(cv.name)} — ${esc(cv.role)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${esc(site.url)}/">
<link rel="icon" href="favicon.svg" type="image/svg+xml">
<meta property="og:type" content="profile">
<meta property="og:title" content="${esc(cv.name)} — ${esc(cv.role)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${esc(site.url)}/">
<meta property="og:image" content="${esc(site.url)}/og.png">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#0a0a0a">
<link rel="preload" href="fonts/JetBrainsMono-400.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="fonts/JetBrainsMono-600.woff2" as="font" type="font/woff2" crossorigin>
<style>
@font-face{font-family:"JetBrains Mono";font-weight:400;font-style:normal;font-display:swap;src:url(fonts/JetBrainsMono-400.woff2) format("woff2")}
@font-face{font-family:"JetBrains Mono";font-weight:500;font-style:normal;font-display:swap;src:url(fonts/JetBrainsMono-500.woff2) format("woff2")}
@font-face{font-family:"JetBrains Mono";font-weight:600;font-style:normal;font-display:swap;src:url(fonts/JetBrainsMono-600.woff2) format("woff2")}

:root{--bg:#0a0a0a;--ink:#f2f2f2;--body:#b8b8b8;--muted:#7a7a7a;--rule:#232323;--max:880px;--label:170px;--nav:52px}
*{box-sizing:border-box}
html{-webkit-text-size-adjust:100%;scroll-padding-top:calc(var(--nav) + 24px);color-scheme:dark}
body{margin:0;background:var(--bg);color:var(--body);font:400 15px/1.65 "JetBrains Mono",ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;-webkit-font-smoothing:antialiased}
a{color:var(--ink);text-decoration:none;border-bottom:1px solid var(--rule)}
a:hover{border-color:var(--ink)}
p,dl,dd,dt{margin:0}
ul{margin:0;padding:0;list-style:none}
li{position:relative;padding-left:1.4em;margin-bottom:6px}
li::before{content:"–";position:absolute;left:0;color:var(--muted)}
li:last-child{margin-bottom:0}
.wrap{max-width:var(--max);margin:0 auto;padding:0 24px}
.sep{color:var(--muted);margin:0 .6em}
.muted{color:var(--muted)}

nav{position:sticky;top:0;z-index:1;height:var(--nav);background:rgba(10,10,10,.72);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);border-bottom:1px solid var(--rule)}
nav .wrap{height:100%;display:flex;align-items:center;gap:22px;font-size:13px}
nav a{border:0;color:var(--muted)}
nav a:hover{color:var(--ink)}
nav .name{color:var(--ink);font-weight:500}
nav .nav-links{display:flex;gap:18px}
nav .pdf{margin-left:auto}

header{padding:88px 0 56px;border-bottom:1px solid var(--rule)}
h1{margin:0 0 10px;font-size:clamp(32px,5.5vw,44px);font-weight:600;color:var(--ink);letter-spacing:-.01em;line-height:1.1}
.tag{margin-bottom:28px;color:var(--body)}
.tag b{color:var(--ink);font-weight:500}
.lead{max-width:66ch;font-size:16px;line-height:1.65}
.lead b{color:var(--ink);font-weight:600}
.links{margin-top:28px;font-size:14px}

main{padding-bottom:24px}
section{display:grid;grid-template-columns:var(--label) 1fr;gap:0 28px;padding:36px 0;border-bottom:1px solid var(--rule)}
section>h2{margin:0;font-size:12px;font-weight:500;letter-spacing:.1em;text-transform:uppercase;color:var(--muted)}
.item+.item{margin-top:28px}
h3{margin:0;font-size:16px;font-weight:600;color:var(--ink);display:flex;justify-content:space-between;gap:16px;flex-wrap:wrap}
h3 .dates{font-weight:400;font-size:13px;color:var(--muted);white-space:nowrap}
.org{margin:2px 0 10px;color:var(--ink)}
.meta{margin:2px 0 10px;font-size:13px;color:var(--muted)}
.meta a{color:var(--muted)}
.meta a:hover{color:var(--ink)}
.kv{display:grid;grid-template-columns:200px 1fr;gap:0 16px;margin-bottom:7px}
.kv:last-child{margin-bottom:0}
dt{color:var(--muted)}
dt.fig,dd b{color:var(--ink);font-weight:600}
.lang{display:flex;gap:6px 32px;flex-wrap:wrap}
.lang .kv{display:flex;gap:10px;margin:0}
.school{color:var(--ink);font-weight:600}
.degree{display:grid;grid-template-columns:44px 1fr auto;gap:0 14px;margin-top:6px}
.deg{color:var(--ink);font-weight:500}
.dates{color:var(--muted);font-size:13px}
.note{margin-top:12px;font-size:13px;color:var(--muted)}

footer{padding:24px 0 48px;font-size:12px;color:var(--muted)}
footer .wrap{display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap}
footer a{color:var(--muted)}
footer a:hover{color:var(--ink)}

@media (max-width:720px){
  nav .nav-links{display:none}
  header{padding:48px 0 40px}
  .lead{font-size:15px}
  section{grid-template-columns:1fr;gap:12px 0;padding:28px 0}
  .kv{grid-template-columns:1fr;gap:0}
  dt{font-size:12px}
  .degree{grid-template-columns:44px 1fr}
  .degree .dates{grid-column:2}
  .lang{gap:6px 24px}
  h3 .dates{white-space:normal}
}

@media print{
  @page{size:A4;margin:10mm 12mm 9mm}
  :root{--bg:#fff;--ink:#111;--body:#333;--muted:#666;--rule:#ddd}
  html{color-scheme:light}
  body{font-size:8.1pt;line-height:1.33;background:#fff}
  .wrap{max-width:none;padding:0}
  nav,footer,.links{display:none}
  header{padding:0 0 7pt}
  h1{font-size:20pt;margin-bottom:4pt}
  .tag{margin-bottom:6pt;font-size:9.5pt}
  .lead{max-width:none;font-size:8.1pt}
  section{padding:5pt 0;gap:0 12pt;grid-template-columns:96pt 1fr;break-inside:avoid}
  section>h2{font-size:7pt;margin-top:2pt}
  h3{font-size:9.3pt}
  h3 .dates,.meta,.dates,.note{font-size:7.6pt}
  .item+.item{margin-top:7pt}
  .org,.meta{margin-bottom:4pt}
  li{margin-bottom:2pt}
  .kv{grid-template-columns:118pt 1fr;margin-bottom:2pt}
  .degree{margin-top:2pt}
  .note{margin-top:5pt}
  a{border:0;color:inherit}
}
</style>
</head>
<body>
<nav>
  <div class="wrap">
    <a class="name" href="#top">${esc(cv.name)}</a>
    <span class="nav-links">${nav}</span>
    <a class="pdf" href="cv.pdf" download="${esc(site.fileStem)}.pdf">PDF</a>
  </div>
</nav>

<header id="top">
  <div class="wrap">
    <h1>${esc(cv.name)}</h1>
    <p class="tag"><b>${esc(cv.role)}</b>${cv.focus.map((f) => `<span class="sep">·</span>${esc(f)}`).join("")}</p>
    <p class="lead"><b>${esc(cv.summaryLead)}</b>${tidy(cv.summaryRest)}</p>
    <p class="links">${links}</p>
  </div>
</header>

<main class="wrap">
  <section id="experience">
    <h2>Experience</h2>
    <div>
      <article class="item">
        <h3>${esc(cv.job.title)}<span class="dates">${esc(cv.job.dates)}</span></h3>
        <p class="org">${esc(cv.job.org)}</p>
        ${list(cv.job.bullets)}
      </article>
    </div>
  </section>

  <section id="projects">
    <h2>Projects</h2>
    <div>${projects}
    </div>
  </section>

  <section id="education">
    <h2>Education</h2>
    <div>
      <p class="school">${esc(cv.school)}</p>${degrees}
    </div>
  </section>

  <section id="skills">
    <h2>Skills</h2>
    <dl>${skills}
    </dl>
  </section>

  <section id="languages">
    <h2>Languages</h2>
    <dl class="lang">${languages}
    </dl>
  </section>

  <section id="sailing">
    <h2>Sailing</h2>
    <div>
      <dl>${sailing}
      </dl>
      <p class="note">${esc(cv.sailingNote)}</p>
    </div>
  </section>
</main>

<footer>
  <div class="wrap">
    <span>© ${new Date().getFullYear()} ${esc(cv.name)}</span>
    <a href="${esc(site.repoUrl)}">source</a>
  </div>
</footer>
${c.email === "obfuscated" ? `<script>
(function(){var e=document.getElementById("email");if(!e)return;var r=function(x){return x.split("").reverse().join("")};
e.addEventListener("click",function(ev){ev.preventDefault();var a=r(e.dataset.u)+"@"+r(e.dataset.h);e.href="mailto:"+a;e.textContent=a;location.href="mailto:"+a;});})();
</script>` : ""}
</body>
</html>
`;

fs.writeFileSync(path.join(__dirname, "index.html"), html);
console.log("wrote index.html");
