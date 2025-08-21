import { Browser, Page } from 'puppeteer';
import { launchBrowser, closeBrowser } from './browser';
import { searchPatents } from '../modules/search';
import { downloadPdf } from '../modules/pdf';
import { scrapePatentData } from '../modules/patent';
import { initializeExcel, appendToExcel } from '../utils/excel';

/**
 * The main scraper orchestration function.
 * @param searchTerm The term to search for.
 */
export const runScraper = async (searchTerm: string): Promise<void> => {
  let browser: Browser | null = null;
  try {
    browser = await launchBrowser();
    const page: Page = await browser.newPage();

    // 1. Initialize Excel file and get the workbook instance
    const workbook = await initializeExcel();

    // 2. Search for patents and get their page data
    const patentPageData = await searchPatents(page, searchTerm);

    console.log(`Found ${patentPageData.length} patents to process.`); // <-- ADD THIS LOG

    // 3. Process each patent
    for (const [index, patentData] of patentPageData.entries()) {
      console.log(`\n--- Processing Patent ${index + 1} / ${patentPageData.length} ---`);
      
      // 3a. Download the PDF
      if (patentData.pdfUrl) {
        await downloadPdf(patentData.pdfUrl, patentData.patentNumber);
      } else {
        console.warn(`⚠️ PDF URL not found for patent ${patentData.patentNumber}.`);
      }

      // 3b. Scrape the patent data from the text page
      if (patentData.textUrl) {
        const patent = await scrapePatentData(page, patentData.textUrl, patentData.patentNumber, patentData.pdfUrl);

        // 3c. Append the data to the Excel file
        await appendToExcel(workbook, patent);
      } else {
        console.warn(`⚠️ Text URL not found for patent ${patentData.patentNumber}.`);
      }
    }
  } catch (error) {
    console.error('An error occurred during the scraping process:', error);
  } finally {
    if (browser) {
      await closeBrowser();
    }
  }
};