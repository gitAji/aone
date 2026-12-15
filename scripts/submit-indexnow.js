#!/usr/bin/env node
// Submits changed URLs to IndexNow (Bing, Yandex, Seznam, Naver, etc.) so they
// get re-crawled without waiting for the next scheduled visit.
//
// Usage:
//   node scripts/submit-indexnow.js https://aone.no/ai-automatisering https://aone.no/seo
//   node scripts/submit-indexnow.js --all     (submits every URL in sitemap.xml)
//
// The key file at public/<KEY>.txt must stay published at https://aone.no/<KEY>.txt
// -- IndexNow verifies ownership by fetching it before accepting submissions.

const HOST = "aone.no";
const KEY = "98fdddfa2a8d4c37e670c89d94eb74b7";
const KEY_LOCATION = `https://${HOST}/${KEY}.txt`;
const ENDPOINT = "https://api.indexnow.org/indexnow";

async function getAllSitemapUrls() {
  const res = await fetch(`https://${HOST}/sitemap.xml`);
  const xml = await res.text();
  const matches = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)];
  return matches.map((m) => m[1]);
}

async function main() {
  const args = process.argv.slice(2);
  if (args.length === 0) {
    console.error("Usage: node scripts/submit-indexnow.js <url> [url...] | --all");
    process.exit(1);
  }

  const urlList = args[0] === "--all" ? await getAllSitemapUrls() : args;

  const res = await fetch(ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({
      host: HOST,
      key: KEY,
      keyLocation: KEY_LOCATION,
      urlList,
    }),
  });

  console.log(`Submitted ${urlList.length} URL(s). Status: ${res.status}`);
  if (!res.ok) {
    console.error(await res.text());
    process.exit(1);
  }
}

main();
