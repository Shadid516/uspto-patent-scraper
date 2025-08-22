import { Page } from 'puppeteer';
import { PatentPageData } from '../types';
import { downloadPdf } from './pdf';
import { scrapePatentData } from './patent';
import { appendToExcel } from '../utils/excel';
import * as ExcelJS from 'exceljs';

const BASE_URL = 'https://ppubs.uspto.gov/pubwebapp/static/pages/ppubsbasic.html';

/**
 * Performs a search on the USPTO website and returns the patent data from the results.
 * @param page The Puppeteer page instance.
 * @param searchTerm The term to search for.
 * @returns An array of patent page data.
 */
export const searchPatents = async (
  page: Page,
  searchTerm: string,
  skipPdfDownload: boolean,
  resultsDir: string,
  workbook: ExcelJS.Workbook,
  existingPatents: Set<string>
): Promise<void> => {
  console.log(`🗺️  Navigating to USPTO search page...`);
  await page.goto(BASE_URL, { waitUntil: 'networkidle2' });

  console.log(`🔍 Performing search for "${searchTerm}"...`);
  await page.type("#searchText1", searchTerm, { delay: 100 });
  await page.click("#basicSearchBtn");

  await page.waitForSelector("tr.even:nth-child(50)");
  console.log('Search results loaded.');

  let currentPage = 1;
  let totalPatentsProcessed = 0;

  const pageInfo = await page.$eval('#pageInfo', el => el.textContent);
  const totalPages = pageInfo ? parseInt(pageInfo.split('of')[1].trim(), 10) : 1;
  console.log(`Found a total of ${totalPages} pages.`);

  while (currentPage <= totalPages) {
    console.log(`\n--- Scraping page ${currentPage} of ${totalPages} ---`);
    await page.waitForSelector('#searchResults > tbody > tr');

    const pagePatents = await page.evaluate(() => {
      const rows = Array.from(document.querySelectorAll('#searchResults > tbody > tr'));
      return rows.map(row => ({
        patentNumber: (row.querySelector("td:nth-child(2)") as HTMLElement)?.innerText || "",
        pdfUrl: (row.querySelector("td:nth-child(3) > a:nth-child(2)") as HTMLAnchorElement)?.href || "",
        textUrl: (row.querySelector("td:nth-child(3) > a:nth-child(3)") as HTMLAnchorElement)?.href || "",
      }));
    });

    for (const [index, patentData] of pagePatents.entries()) {
      totalPatentsProcessed++;
      if (existingPatents.has(patentData.patentNumber)) {
        console.log(`⏭️  Skipping already scraped patent: ${patentData.patentNumber}`);
        continue;
      }

      console.log(`\n--- Processing Patent ${totalPatentsProcessed} ---`);

      if (!skipPdfDownload && patentData.pdfUrl) {
        await downloadPdf(patentData.pdfUrl, patentData.patentNumber, resultsDir);
      }

      if (patentData.textUrl) {
        let attempts = 0;
        while (attempts < 5) {
          const { patent, errorCount } = await scrapePatentData(page, patentData.textUrl, patentData.patentNumber, patentData.pdfUrl);
          if (errorCount <= 2) {
            await appendToExcel(workbook, patent, resultsDir);
            break;
          }
          attempts++;
          console.warn(`High error count for patent ${patentData.patentNumber}. Retrying (Attempt ${attempts}/5)...`);
        }
        if (attempts === 5) {
          console.error(`Failed to scrape patent ${patentData.patentNumber} after 5 attempts. Skipping.`);
        }
      }
    }

    if (currentPage < totalPages) {
      console.log('Navigating to next page...');
      // add here a log statement that logs the current url of the page
      await page.evaluate(() => { console.log('Clicking next page button...');
        const nextButton = document.querySelector("#paginationNextItem");
        if (nextButton) {
          (nextButton as HTMLElement).click();
        }
      });
      await page.waitForFunction(
        (expectedPage) => {
          console.log(`Waiting for page ${expectedPage} to load...`);
          const pageInfo = document.querySelector('#pageInfo');
          return pageInfo && pageInfo.textContent.includes(`Page ${expectedPage}`);
        },
        {},
        currentPage + 1
      );
    }
    currentPage++;
  }
};