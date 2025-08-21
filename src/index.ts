/**
 * Main application entry point.
 */
import { runScraper } from './core/scraper';

const main = async () => {
  const searchTerm = process.argv[2];

  if (!searchTerm) {
    console.error('Please provide a search term as a command-line argument.');
    console.log('Usage: npm run dev <search_term>');
    process.exit(1);
  }

  console.log(`Starting scraper for search term: "${searchTerm}"`);
  await runScraper(searchTerm);
  console.log('Scraping process completed.');
};

main().catch((error) => {
  console.error('An unexpected error occurred:', error);
  process.exit(1);
});