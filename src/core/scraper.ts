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

    // 2. Search for patents and get their page data
    const patentPageData = await searchPatents(page, searchTerm);

    console.log(`Found ${patentPageData.length} patents to process.`);

    let backoffTimer = 0;

    // 3. Process each patent
    for (const [index, patentData] of patentPageData.entries()) {
      if (existingPatents.has(patentData.patentNumber)) {
        console.log(`⏭️  Skipping already scraped patent: ${patentData.patentNumber}`);
        continue;
      }

      console.log(`\n--- Processing Patent ${index + 1} / ${patentPageData.length} ---`);

      // Apply backoff timer
      if (backoffTimer > 0) {
        console.log(`⏳ Applying backoff timer: ${backoffTimer}s`);
        await new Promise(resolve => setTimeout(resolve, backoffTimer * 1000));
      }
      
      // 3a. Download the PDF (if not skipped)
      if (!skipPdfDownload) {
        if (patentData.pdfUrl) {
          await downloadPdf(patentData.pdfUrl, patentData.patentNumber, resultsDir);
        } else {
          console.warn(`⚠️ PDF URL not found for patent ${patentData.patentNumber}.`);
        }
      }

      // 3b. Scrape the patent data from the text page
      if (patentData.textUrl) {
        let attempts = 0;
        while (attempts < 5) {
          const { patent, errorCount } = await scrapePatentData(page, patentData.textUrl, patentData.patentNumber, patentData.pdfUrl);

          if (errorCount > 2) {
            attempts++;
            backoffTimer++;
            console.warn(`🚨 High error count (${errorCount}) for patent ${patentData.patentNumber}. Retrying in ${backoffTimer}s (Attempt ${attempts}/5)...`);
            await new Promise(resolve => setTimeout(resolve, backoffTimer * 1000));
          } else {
            // 3c. Append the data to the Excel file
            await appendToExcel(workbook, patent, resultsDir);
            break; // Success, exit retry loop
          }
        }
        if (attempts === 5) {
          console.error(`❌ Failed to scrape patent ${patentData.patentNumber} after 5 attempts. Skipping.`);
        }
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