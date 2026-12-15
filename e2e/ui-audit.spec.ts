import { expect, test, type ConsoleMessage, type Page } from "@playwright/test";

const routes = [
  "/",
  "/shop",
  "/product/cornista-white-chocolate",
  "/product/cornista-caramel-butter",
  "/product/cornista-wasabi",
  "/product/cornista-sour-cream-onion",
  "/brands",
  "/brands/cornista",
  "/brands/milky-mist",
  "/brands/al-hafa",
  "/about",
  "/contact",
  "/faq",
  "/become-a-stockist",
  "/cart",
  "/checkout",
  "/login",
  "/register",
  "/shipping",
  "/refunds",
  "/privacy",
  "/terms",
  "/trade",
];

type Finding = { kind: string; detail: string };

async function audit(page: Page, route: string) {
  const findings: Finding[] = [];
  const consoleErrors: string[] = [];
  const pageErrors: string[] = [];
  const badResponses: string[] = [];

  const onConsole = (message: ConsoleMessage) => {
    if (message.type() !== "error") return;
    const text = message.text();
    if (/favicon|Download the React DevTools|hydration/i.test(text)) return;
    consoleErrors.push(text.slice(0, 240));
  };
  const onPageError = (error: Error) => pageErrors.push(error.message.slice(0, 240));
  const onResponse = (response: { url: () => string; status: () => number }) => {
    const url = response.url();
    const status = response.status();
    if (status < 400) return;
    if (/favicon|_next\/webpack|sentry|analytics/i.test(url)) return;
    badResponses.push(`${status} ${url.replace(/^https?:\/\/[^/]+/, "")}`.slice(0, 180));
  };

  page.on("console", onConsole);
  page.on("pageerror", onPageError);
  page.on("response", onResponse);

  const response = await page.goto(route, { waitUntil: "domcontentloaded" });
  if (!response) findings.push({ kind: "navigation", detail: "no response" });
  else if (response.status() >= 400) findings.push({ kind: "status", detail: String(response.status()) });

  await page.waitForTimeout(600);

  const layout = await page.evaluate(() => {
    const issues: Finding[] = [];
    const doc = document.documentElement;
    const overflow = doc.scrollWidth - doc.clientWidth;
    if (overflow > 8) issues.push({ kind: "horizontal-overflow", detail: `${overflow}px` });

    for (const image of Array.from(document.images)) {
      if (!image.complete || image.naturalWidth > 0) continue;
      if (image.getAttribute("aria-hidden") === "true") continue;
      issues.push({ kind: "broken-image", detail: image.currentSrc || image.src || image.alt || "(empty src)" });
    }

    const seen = new Set<string>();
    const nodes = document.querySelectorAll("h1,h2,h3,a,button,p,label");
    for (const node of Array.from(nodes)) {
      const element = node as HTMLElement;
      const rect = element.getBoundingClientRect();
      if (rect.width < 2 || rect.height < 2) continue;
      const style = getComputedStyle(element);
      if (style.visibility === "hidden" || style.display === "none") continue;
      const text = (element.innerText || "").replace(/\s+/g, " ").trim().slice(0, 80);
      if (!text) continue;
      const key = `${text}|${Math.round(rect.left)}|${Math.round(rect.top)}`;
      if (seen.has(key)) continue;
      seen.add(key);
      if (rect.right > window.innerWidth + 12) {
        issues.push({ kind: "offscreen-right", detail: `${text} (+${Math.round(rect.right - window.innerWidth)}px)` });
      }
      if (rect.left < -12) {
        issues.push({ kind: "offscreen-left", detail: text });
      }
    }

    const h1 = document.querySelector("h1");
    if (!h1 || !(h1.textContent || "").trim()) issues.push({ kind: "missing-heading", detail: "no h1" });

    const unnamed = Array.from(document.querySelectorAll("button, a")).filter((node) => {
      const element = node as HTMLElement;
      const rect = element.getBoundingClientRect();
      if (rect.width < 2 || rect.height < 2) return false;
      const name = (element.getAttribute("aria-label") || element.innerText || element.getAttribute("title") || "").trim();
      return !name;
    });
    if (unnamed.length) issues.push({ kind: "unnamed-control", detail: String(unnamed.length) });

    return issues;
  });

  findings.push(...layout);
  for (const error of pageErrors) findings.push({ kind: "pageerror", detail: error });
  for (const error of consoleErrors.slice(0, 6)) findings.push({ kind: "console", detail: error });
  for (const error of badResponses.slice(0, 6)) findings.push({ kind: "http", detail: error });

  page.off("console", onConsole);
  page.off("pageerror", onPageError);
  page.off("response", onResponse);
  return findings;
}

for (const route of routes) {
  test(`ui ${route}`, async ({ page }, testInfo) => {
    const findings = await audit(page, route);
    const body = findings.map((item) => `${item.kind}: ${item.detail}`).join("\n");
    await testInfo.attach("findings", { body, contentType: "text/plain" });
    expect(findings, body || "clean").toEqual([]);
  });
}
