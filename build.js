// Writes a redirect for every page that laravel-jalali had on this site before it moved to spirket.github.io.
// Usage: node build.js <the docs folder of spirket/laravel-jalali>
const fs = require("fs");
const path = require("path");

const site = "https://spirket.github.io/laravel-jalali/";
const docs = process.argv[2];
const out = path.join(__dirname, "laravel-jalali");

const page = (url, lang, text) => `<!doctype html>
<html lang="${lang}"${lang === "fa" ? ' dir="rtl"' : ""}>
<head>
  <meta charset="utf-8">
  <title>laravel-jalali</title>
  <link rel="canonical" href="${url}">
  <script>location.replace(${JSON.stringify(url)} + location.search + location.hash)</script>
  <meta http-equiv="refresh" content="0; url=${url}">
  <meta name="viewport" content="width=device-width, initial-scale=1">
</head>
<body><p>${text} <a href="${url}">${url}</a></p></body>
</html>
`;

fs.rmSync(out, { recursive: true, force: true });
for (const file of fs.readdirSync(docs, { recursive: true })) {
  const name = file.split(path.sep).join("/");
  let text;
  if (/^google\w+\.html$/.test(name)) {
    // Google Search Console checks this file to confirm who owns the old address.
    text = fs.readFileSync(path.join(docs, name), "utf8");
  } else if (name.endsWith("index.html")) {
    const fa = name.startsWith("fa/");
    text = page(site + name.slice(0, -"index.html".length), fa ? "fa" : "en", fa ? "این صفحه جابه‌جا شده است:" : "This page has moved to");
  } else if (/\.(md|txt)$/.test(name)) {
    text = `This file has moved to ${site}${name}\n`;
  } else {
    continue;
  }
  fs.mkdirSync(path.dirname(path.join(out, name)), { recursive: true });
  fs.writeFileSync(path.join(out, name), text);
}
