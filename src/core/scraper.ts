import { Browser, Page } from 'puppeteer';
import { launchBrowser, closeBrowser } from './browser';
import { searchPatents } from '../modules/search';
import { downloadPdf } from '../modules/pdf';
import { scrapePatentData } from '../modules/patent';
import { initializeExcel, appendToExcel, getExistingPatentNumbers } from '../utils/excel';

/**
 * The main scraper orchestration function.
 * @param searchTerm The term to search for.
 */
export const runScraper = async (searchTerm: string, skipPdfDownload: boolean, resultsDir: string): Promise<void> => {
  let browser: Browser | null = null;
  try {
    browser = await launchBrowser();
    const page: Page = await browser.newPage();

    // 1. Initialize Excel file and get the workbook instance
    const workbook = await initializeExcel(resultsDir);
    const existingPatents = await getExistingPatentNumbers(resultsDir);
    console.log(`Found ${existingPatents.size} existing patents in the Excel file.`);

    // 2. Search for and process patents
    await searchPatents(page, searchTerm, skipPdfDownload, resultsDir, workbook, existingPatents);
  } catch (error) {
    console.error('An error occurred during the scraping process:', error);
  } finally {
    if (browser) {
      await closeBrowser();
    }
  }
};