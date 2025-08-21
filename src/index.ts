/**
 * Main application entry point.
 */
import { runScraper } from './core/scraper';

const main = async () => {
  const args = process.argv.slice(2);
  const searchTerm = args.find(arg => !arg.startsWith('--'));
  const skipPdfDownload = args.includes('--no-pdf');

  if (!searchTerm) {
    console.error('Please provide a search term as a command-line argument.');
    console.log('Usage: npm run dev <search_term> [--no-pdf]');
    process.exit(1);
  }

  console.log(`🚀 Starting scraper for search term: "${searchTerm}"`);
  if (skipPdfDownload) {
    console.log('🚫 PDF downloads are skipped.');
  }
  await runScraper(searchTerm, skipPdfDownload);
  console.log('✅ Scraping process completed.');
};

main().catch((error) => {
  console.error('An unexpected error occurred:', error);
  process.exit(1);
});