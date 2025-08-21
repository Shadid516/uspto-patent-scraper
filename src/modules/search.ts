import { Page } from 'puppeteer';
import { PatentPageData } from '../types';

const BASE_URL = 'https://ppubs.uspto.gov/pubwebapp/static/pages/ppubsbasic.html';

/**
 * Performs a search on the USPTO website and returns the patent data from the results.
 * @param page The Puppeteer page instance.
 * @param searchTerm The term to search for.
 * @returns An array of patent page data.
 */
export const searchPatents = async (page: Page, searchTerm: string): Promise<PatentPageData[]> => {
  console.log(`Navigating to USPTO search page...`);
  await page.goto(BASE_URL, { waitUntil: 'networkidle2' });

  console.log(`Performing search for "${searchTerm}"...`);
  await page.type("#searchText1", searchTerm, { delay: 100 });
  await page.click("#basicSearchBtn");

  await page.waitForSelector("tr.even:nth-child(50)");
  console.log('Search results loaded.');

  const allPatents: PatentPageData[] = [];
  let pageNum = 1;

  while (true) {
    console.log(`Scraping page ${pageNum}...`);
    await page.waitForSelector('#searchResults > tbody > tr');

    const pagePatents = await page.evaluate(() => {
      const rows = Array.from(document.querySelectorAll('#searchResults > tbody > tr'));
      const patents: PatentPageData[] = [];
      for (const row of rows) {
        try {
          const patentNumber =
            (row.querySelector("td:nth-child(2)") as HTMLElement)?.innerText ||
            "";
          // The PDF link selector starts with "tr.odd:nth-child(1) > td:nth-child(3) > a:nth-child(2)" and ends with "tr.even:nth-child(50) > td:nth-child(3) > a:nth-child(2)"
          const pdfLink =
            (
              row.querySelector(
                "tr.even:nth-child(2) > td:nth-child(3) > a:nth-child(2)"
              ) as HTMLAnchorElement
            )?.href || "";

          // The text selector starts with "tr.odd:nth-child(1) > td:nth-child(3) > a:nth-child(3)" and ends with "tr.even:nth-child(50) > td:nth-child(3) > a:nth-child(3)"
          const textLink =
            (
              row.querySelector(
                "tr.odd:nth-child(1) > td:nth-child(3) > a:nth-child(3)"
              ) as HTMLAnchorElement
            )?.href || "";
          patents.push({ patentNumber, pdfUrl: pdfLink, textUrl: textLink });
        } catch (e) {
          console.log('Error processing a row:', e);
        }
      }
      return patents;
    });

    allPatents.push(...pagePatents);

    const nextPageButton = await page.$('a[aria-label="Next page"]:not([disabled])');
    
    if (nextPageButton) {
      console.log('Found next page button, clicking...');
      await Promise.all([
        page.waitForNavigation({ waitUntil: 'networkidle2' }),
        nextPageButton.click(),
      ]);
      pageNum++;
    } else {
      console.log('No more pages found.');
      break;
    }
  }

  return allPatents;
};