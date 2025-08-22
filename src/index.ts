/**
 * Main application entry point.
 */
import { runScraper } from './core/scraper';
import fs from 'fs';
import path from 'path';

const main = async () => {
  const args = process.argv.slice(2);
  const searchTerm = args.find(arg => !arg.startsWith('--'));
  const skipPdfDownload = args.includes('--no-pdf');

  if (!searchTerm) {
    console.error('Please provide a search term as a command-line argument.');
    console.log('Usage: npm run dev <search_term> [--no-pdf]');
    process.exit(1);
  }

  const resultsDir = path.join(process.cwd(), 'results', searchTerm);
  if (!fs.existsSync(resultsDir)) {
    fs.mkdirSync(resultsDir, { recursive: true });
  }

  console.log(`🚀 Starting scraper for search term: "${searchTerm}"`);
  if (skipPdfDownload) {
    console.log('🚫 PDF downloads are skipped.');
  }
  await runScraper(searchTerm, skipPdfDownload, resultsDir);
  console.log('✅ Scraping process completed.');
};

main().catch((error) => {
  console.error('An unexpected error occurred:', error);
  process.exit(1);
});