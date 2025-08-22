import { Page } from 'puppeteer';
import { Patent } from '../types';

/**
 * Scrapes the metadata from a patent's text page.
 * @param page The Puppeteer page instance.
 * @param textUrl The URL of the patent's text page.
 * @param patentNumber The patent number.
 * @returns The scraped patent data.
 */
export const scrapePatentData = async (page: Page, textUrl: string, patentNumber: string, downloadLink: string): Promise<{ patent: Patent, errorCount: number }> => {
  console.log(`📄 Scraping data for patent ${patentNumber}...`);
  await page.goto(textUrl, { waitUntil: "networkidle2" });

  let errorCount = 0;

  const extractField = async (selector: string): Promise<string> => {
    try {
      return await page.$eval(selector, (el) => el.textContent?.trim() || '');
    } catch (error) {
      console.warn(`Could not find field with selector "${selector}" for patent ${patentNumber}.`);
      errorCount++;
      return '';
    }
  };

  const applicant = await extractField('p.grid-col-10:nth-child(4) > span:nth-child(1) > strong:nth-child(1)');
  const assignee = await extractField('p.grid-col-10:nth-child(8) > span:nth-child(1) > strong:nth-child(1)');
  const filingDate = await extractField('p.grid-col-10:nth-child(12) > span:nth-child(1)');

  const patent: Patent = {
    patentNumber,
    applicant,
    assignee,
    filingDate,
    downloadLink,
  };

  return { patent, errorCount };
};