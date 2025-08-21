import { Page } from 'puppeteer';
import { Patent } from '../types';

/**
 * Scrapes the metadata from a patent's text page.
 * @param page The Puppeteer page instance.
 * @param textUrl The URL of the patent's text page.
 * @param patentNumber The patent number.
 * @returns The scraped patent data.
 */
export const scrapePatentData = async (page: Page, textUrl: string, patentNumber: string): Promise<Patent> => {
  console.log(`Scraping data for patent ${patentNumber}...`);
  await page.goto(textUrl, { waitUntil: "networkidle2" });

  // Helper function to extract text content by matching a label
  const extractField = async (label: string): Promise<string> => {
    try {
      const element = await page.waitForSelector(
        `xpath///td[contains(text(), "${label}")]/following-sibling::td`
      );
      if (element) {
        return await page.evaluate(
          (el) => el.textContent?.trim() || "",
          element
        );
      }
    } catch (error) {
      console.warn(
        `Could not find field "${label}" for patent ${patentNumber}.`
      );
    }
    return "";
  };

  const applicant = await extractField("Applicant"); // Selector to use for applicant p.grid-col-10:nth-child(4) > span:nth-child(1) > strong:nth-child(1)
  const assignee = await extractField("Assignee"); // Selector to use for assignee p.grid-col-10:nth-child(8) > span:nth-child(1) > strong:nth-child(1)
  const filingDate = await extractField("Filing Date"); // Selector to use for filing date p.grid-col-10:nth-child(12) > span:nth-child(1)

  return {
    patentNumber,
    applicant,
    assignee,
    filingDate,
  };
};