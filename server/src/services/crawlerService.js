'use strict';

const puppeteer = require('puppeteer-core');
const chromium  = require('@sparticuz/chromium');

// ─── Constants ────────────────────────────────────────────────────────────────

const NAVIGATION_TIMEOUT = 90_000;   // 90 s – covers slow sites
const CONTENT_WAIT_DELAY = 1_500;    // 1.5 s for JS-rendered content to settle
const SCROLL_STEP        = 400;      // px per scroll tick
const SCROLL_DELAY_MS    = 120;      // ms between scroll ticks

/**
 * Realistic desktop Chrome user-agent.
 * Rotate periodically to reduce fingerprinting.
 */
const USER_AGENT =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) ' +
  'AppleWebKit/537.36 (KHTML, like Gecko) ' +
  'Chrome/124.0.0.0 Safari/537.36';

// ─── Browser Factory ──────────────────────────────────────────────────────────

/**
 * Returns launch options that work both locally (full puppeteer)
 * and in serverless/production (@sparticuz/chromium).
 */
async function buildLaunchOptions() {
  const isDev = process.env.NODE_ENV === 'development';

  if (isDev) {
    // Full puppeteer ships its own Chromium — no extra config needed.
    const puppeteerDev = require('puppeteer');
    return {
      executablePath: puppeteerDev.executablePath(),
      headless: true,
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-gpu',
      ],
      defaultViewport: { width: 1280, height: 800 },
    };
  }

  // Production: serverless Chromium
  return {
    executablePath: await chromium.executablePath(),
    headless: chromium.headless,
    args: [
      ...chromium.args,
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-dev-shm-usage',
      '--disable-gpu',
    ],
    defaultViewport: chromium.defaultViewport,
  };
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

/** Promisified setTimeout */
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Auto-scrolls the page to trigger lazy-loaded images, sections,
 * and infinite-scroll content. Stops when the bottom is reached.
 */
async function autoScroll(page) {
  await page.evaluate(async (step, delay) => {
    await new Promise((resolve) => {
      let scrolled = 0;
      const timer = setInterval(() => {
        window.scrollBy(0, step);
        scrolled += step;
        if (scrolled >= document.body.scrollHeight) {
          clearInterval(timer);
          window.scrollTo(0, 0); // reset to top after scroll
          resolve();
        }
      }, delay);
    });
  }, SCROLL_STEP, SCROLL_DELAY_MS);
}

// ─── SEO Extraction ───────────────────────────────────────────────────────────

/**
 * Runs inside the browser context.
 * Extracts all SEO-relevant data from the fully rendered DOM.
 * ⚠ Keep in sync with analyzeController expectations.
 */
function extractSEOData() {
  /* eslint-disable no-undef */

  // ── Title & Meta ──────────────────────────────────────────────────────────
  const title           = document.title || null;
  const metaDescription = document.querySelector('meta[name="description"]')
                            ?.getAttribute('content') || null;
  const metaKeywords    = document.querySelector('meta[name="keywords"]')
                            ?.getAttribute('content') || null;
  const metaRobots      = document.querySelector('meta[name="robots"]')
                            ?.getAttribute('content') || null;
  const canonical       = document.querySelector('link[rel="canonical"]')
                            ?.getAttribute('href') || null;
  const ogTitle         = document.querySelector('meta[property="og:title"]')
                            ?.getAttribute('content') || null;
  const ogDescription   = document.querySelector('meta[property="og:description"]')
                            ?.getAttribute('content') || null;
  const ogImage         = document.querySelector('meta[property="og:image"]')
                            ?.getAttribute('content') || null;

  // ── Headings ──────────────────────────────────────────────────────────────
  const headings = {
    h1: Array.from(document.querySelectorAll('h1')).map((h) => h.innerText.trim()).filter(Boolean),
    h2: Array.from(document.querySelectorAll('h2')).map((h) => h.innerText.trim()).filter(Boolean),
    h3: Array.from(document.querySelectorAll('h3')).map((h) => h.innerText.trim()).filter(Boolean),
  };

  // ── Images ────────────────────────────────────────────────────────────────
  const images = Array.from(document.querySelectorAll('img')).map((img) => ({
    src: img.src,
    alt: img.getAttribute('alt') || null,
  }));

  // ── Links ─────────────────────────────────────────────────────────────────
  const links = Array.from(document.querySelectorAll('a[href]')).map((a) => ({
    href: a.href,
    text: a.innerText.trim(),
  }));
  const hostname        = window.location.hostname;
  const internalLinks   = links.filter((l) => l.href.includes(hostname)).length;
  const externalLinks   = links.filter((l) => !l.href.includes(hostname) && l.href.startsWith('http')).length;

  // ── Structured Data ───────────────────────────────────────────────────────
  const jsonLdScripts   = Array.from(document.querySelectorAll('script[type="application/ld+json"]'))
                            .map((s) => { try { return JSON.parse(s.textContent); } catch { return null; } })
                            .filter(Boolean);

  // ── Platform Detection ────────────────────────────────────────────────────
  let platform = 'Custom Coded';
  const generatorMeta = document.querySelector('meta[name="generator"]')?.getAttribute('content') || '';
  const htmlContent = document.documentElement.innerHTML;
  
  if (generatorMeta.includes('WordPress') || htmlContent.includes('/wp-content/')) {
    platform = 'WordPress';
  } else if (typeof window.Shopify !== 'undefined' || htmlContent.includes('cdn.shopify.com') || htmlContent.includes('Shopify.theme')) {
    platform = 'Shopify';
  } else if (generatorMeta.includes('Wix') || htmlContent.includes('wix.com') || htmlContent.includes('wix-')) {
    platform = 'Wix';
  }

  // ── Page Text ─────────────────────────────────────────────────────────────
  const bodyText        = document.body?.innerText?.trim() || '';
  const wordCount       = bodyText.split(/\s+/).filter(Boolean).length;

  return {
    // Core SEO
    title,
    metaDescription,
    metaKeywords,
    metaRobots,
    canonical,
    // Open Graph
    ogTitle,
    ogDescription,
    ogImage,
    // Content structure
    headings,
    // Images
    imagesCount:    images.length,
    missingAltText: images.filter((img) => !img.alt).length,
    // Links
    linksCount:     links.length,
    internalLinks,
    externalLinks,
    // Structured data
    hasStructuredData: jsonLdScripts.length > 0,
    structuredDataTypes: jsonLdScripts.map((j) => j['@type']).filter(Boolean),
    // Content metrics
    wordCount,
    // Platform
    platform,
  };
  /* eslint-enable no-undef */
}

// ─── Main Export ──────────────────────────────────────────────────────────────

/**
 * Crawls a URL with Puppeteer and returns structured SEO data.
 *
 * Strategy:
 *  1. Navigate with `domcontentloaded` (fast, stable).
 *  2. Wait for `<body>` to be present in DOM.
 *  3. Brief settle delay for JS-rendered frameworks (React/Vue/Angular).
 *  4. Auto-scroll to trigger lazy-loaded content.
 *  5. Extract SEO data from fully rendered DOM.
 *
 * @param {string} url - The target URL to crawl.
 * @returns {Promise<object>} Structured SEO + content data.
 */
const crawlWebsite = async (url) => {
  let browser = null;

  try {
    console.log(`[Crawler] Starting crawl → ${url}`);

    // ── 1. Launch browser ────────────────────────────────────────────────────
    const launchOptions = await buildLaunchOptions();
    browser = await puppeteer.launch(launchOptions);

    const page = await browser.newPage();

    // ── 2. Anti-bot: realistic user-agent + extra headers ───────────────────
    await page.setUserAgent(USER_AGENT);
    await page.setExtraHTTPHeaders({
      'Accept-Language': 'en-US,en;q=0.9',
    });

    // ── 3. Navigate with domcontentloaded (fast + stable) ───────────────────
    //    Falls back gracefully if the page is slow or JS-heavy.
    try {
      await page.goto(url, {
        waitUntil: 'domcontentloaded',
        timeout:   NAVIGATION_TIMEOUT,
      });
    } catch (navError) {
      // If navigation itself partially fails (e.g. mixed content, redirects),
      // log it but continue — the DOM may still be usable.
      console.warn(`[Crawler] Navigation warning (continuing): ${navError.message}`);
    }

    // ── 4. Wait for body to be present ──────────────────────────────────────
    await page.waitForSelector('body', { timeout: 10_000 }).catch(() => {
      console.warn('[Crawler] <body> selector timed out — extracting anyway.');
    });

    // ── 5. Settle delay — lets React/Vue hydrate & render ───────────────────
    await wait(CONTENT_WAIT_DELAY);

    // ── 6. Auto-scroll to surface lazy-loaded content ───────────────────────
    await autoScroll(page).catch((e) =>
      console.warn(`[Crawler] Auto-scroll warning: ${e.message}`)
    );

    // ── 7. Extract all SEO data from the rendered DOM ───────────────────────
    const crawlData = await page.evaluate(extractSEOData);

    console.log(
      `[Crawler] ✓ Done — ${url} | ` +
      `${crawlData.wordCount} words | ` +
      `${crawlData.linksCount} links | ` +
      `${crawlData.imagesCount} images`
    );

    return crawlData;

  } catch (error) {
    // Surface a descriptive error upstream — do NOT swallow it silently.
    const msg = `[Crawler] Fatal error crawling "${url}": ${error.message}`;
    console.error(msg);
    throw new Error(msg);

  } finally {
    // ── Always close the browser — prevents process leaks ───────────────────
    if (browser !== null) {
      await browser.close().catch((e) =>
        console.warn(`[Crawler] Browser close warning: ${e.message}`)
      );
    }
  }
};

module.exports = { crawlWebsite };
