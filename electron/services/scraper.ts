import puppeteer from 'puppeteer-core';
import { BrowserWindow } from 'electron';
import * as fs from 'fs';
import * as path from 'path';

// Find a suitable chrome executable. In production this should be bundled or found.
// For this prototype, we'll try to find Chrome/Edge on the system or rely on user having it.
// Electron itself has a browser, but Puppeteer-core needs an executable path.
// Actually, we can hook into the Electron window or launch a separate headles chrome.
// Using system chrome is risky. A better approach for "Font Scraper" is asking Puppeteer to download one
// OR finding the path.
// For now, let's try to find it common paths on macOS.

const CHROME_PATHS = [
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Google Chrome Canary.app/Contents/MacOS/Google Chrome Canary',
    '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
];

function getExecutablePath() {
    for (const p of CHROME_PATHS) {
        if (fs.existsSync(p)) return p;
    }
    // Fallback: throw error or try to use electron's internal logic if possible?
    // Puppeteer core REQUIRES an executable.
    throw new Error('No Chrome/Edge installation found. Please install Google Chrome.');
}

export async function scrapeFonts(url: string, onProgress: (msg: string) => void) {
    const executablePath = getExecutablePath();
    onProgress('Launching browser...');

    const browser = await puppeteer.launch({
        executablePath,
        headless: true,
        defaultViewport: { width: 1280, height: 800 }
    });

    const page = await browser.newPage();
    const fontUrls = new Set<string>();

    // Intercept network requests to find font files
    await page.setRequestInterception(true);
    page.on('request', (req) => {
        const resourceType = req.resourceType();
        if (resourceType === 'font') {
            fontUrls.add(req.url());
        }
        req.continue();
    });

    page.on('response', async (resp) => {
        const type = resp.request().resourceType();
        if (type === 'font') {
            // We could buffer it here, but let's just collect URLs first
        }
    });

    onProgress(`Navigating to ${url}...`);
    try {
        await page.goto(url, { waitUntil: 'networkidle0', timeout: 30000 });
    } catch (e) {
        onProgress('Navigation timeout or error, extracting what we found...');
    }

    // Also extract from CSS explicitly just in case network didn't trigger
    // (e.g. valid font but not applied to any text yet)
    const cssFonts = await page.evaluate(() => {
        const fonts: string[] = [];
        // @ts-ignore
        for (const sheet of document.styleSheets) {
            try {
                // @ts-ignore
                for (const rule of sheet.cssRules) {
                    if (rule.constructor.name === 'CSSFontFaceRule') {
                        // Parse src
                        const src = (rule as any).style.getPropertyValue('src');
                        // rudimentary regex extraction
                        const matches = src.match(/url\(([^)]+)\)/g);
                        if (matches) {
                            matches.forEach((m: string) => {
                                let url = m.replace(/url\(['"]?|['"]?\)/g, '');
                                fonts.push(url);
                            });
                        }
                    }
                }
            } catch (e) {
                // Access deny for cross-origin stylesheets
            }
        }
        return fonts;
    });

    cssFonts.forEach(u => fontUrls.add(u));

    await browser.close();

    return Array.from(fontUrls);
}
