/**
 * Ping Bing and Yandex after a deploy.
 * Requires NEXT_PUBLIC_SITE_URL and INDEXNOW_KEY.
 * The key file https://<host>/<INDEXNOW_KEY>.txt must already be deployed
 * (the sync script writes public/<key>.txt when INDEXNOW_KEY is set at build time).
 */
const site = (process.env.NEXT_PUBLIC_SITE_URL || "https://anastasian.vercel.app").replace(/\/$/, "");
const key = (process.env.INDEXNOW_KEY || "").trim();

async function main() {
  if (!site || !key) {
    console.error("Set NEXT_PUBLIC_SITE_URL and INDEXNOW_KEY.");
    process.exit(1);
  }
  const host = new URL(site).host;
  const keyUrl = `${site}/${key}.txt`;
  const keyResponse = await fetch(keyUrl);
  const keyBody = keyResponse.ok ? (await keyResponse.text()).trim() : "";
  if (keyBody !== key) {
    console.error(`IndexNow key file is not live at ${keyUrl}. Deploy the site with INDEXNOW_KEY set, then run this again.`);
    process.exit(1);
  }
  const sitemap = await fetch(`${site}/sitemap.xml`);
  if (!sitemap.ok) {
    console.error(`Could not read ${site}/sitemap.xml (${sitemap.status}).`);
    process.exit(1);
  }
  const xml = await sitemap.text();
  const urlList = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
  if (urlList.length === 0) {
    console.error("Sitemap has no URLs.");
    process.exit(1);
  }
  const body = JSON.stringify({ host, key, keyLocation: keyUrl, urlList });
  const endpoints = ["https://www.bing.com/indexnow", "https://yandex.com/indexnow"];
  let failed = false;
  for (const endpoint of endpoints) {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "content-type": "application/json; charset=utf-8" },
      body,
    });
    console.log(`${endpoint} ${response.status} (${urlList.length} URLs)`);
    if (!response.ok && response.status !== 202) failed = true;
  }
  if (failed) process.exit(1);
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
