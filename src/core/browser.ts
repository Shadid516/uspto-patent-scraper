import puppeteer, { Browser } from 'puppeteer';

let browser: Browser;

/**
 * Launches a new Puppeteer browser instance.
 * @returns The Puppeteer browser instance.
 */
export const launchBrowser = async (): Promise<Browser> => {
  browser = await puppeteer.launch({
    headless: true, // Set to false for debugging
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });
  return browser;
};

/**
 * Closes the Puppeteer browser instance.
 */
export const closeBrowser = async (): Promise<void> => {
  if (browser) {
    await browser.close();
  }
};