# USPTO Patent Scraper

This project is a Node.js-based web scraper designed to automate the process of searching for patents on the USPTO website, downloading the patent documents, and extracting key information into an Excel spreadsheet.

## Features

* **Automated Search:** Searches the USPTO database for a given term.
* **PDF Downloading:** Downloads the official PDF for each patent found.
* **Metadata Extraction:** Scrapes key metadata, including Patent Number, Applicant, Assignee, and Filing Date.
* **Excel Reporting:** Compiles all extracted data into a well-formatted Excel spreadsheet.
* **Robust Retry Logic:** Automatically retries failed scraping attempts up to 5 times to handle network issues.
* **Incremental Saves:** Saves data incrementally to prevent data loss during long scraping sessions.
* **Skip Existing:** Checks for existing patents in the Excel file and skips them to avoid duplicate work.

## Technology Stack

* **Runtime Environment:** Node.js
* **Programming Language:** TypeScript
* **Web Automation / Scraping:** Puppeteer
* **Excel File Generation:** exceljs
* **HTTP Requests:** axios (for efficient file downloads)

## Getting Started

### Prerequisites

* Node.js (v14 or higher)
* npm

### Installation

1. Clone the repository:

    ```bash
    git clone https://github.com/your-username/patent-scraper.git
    cd patent-scraper
    ```

2. Install the dependencies:

    ```bash
    npm install
    ```

### Usage

Run the scraper from the command line, providing a search term as an argument.

```bash
npm run dev <search_term> [--no-pdf]
```

**Arguments:**

* `<search_term>`: (Required) The term to search for patents.
* `--no-pdf`: (Optional) If included, the scraper will not download the patent PDFs.

**Example:**

```bash
npm run dev "artificial intelligence"
```

This command will search for patents related to "artificial intelligence", scrape their metadata, and download the PDFs.

## Output

The scraper saves its results in a directory named after the search term inside the `/results` folder. For a search term "Canva", the output would be:

* `results/Canva/patents.xlsx`: An Excel file containing the scraped metadata for each patent (Patent Number, Applicant, Assignee, Filing Date, PDF Link).
* `results/Canva/<Patent_Number>.pdf`: The downloaded PDF documents for each patent, saved directly within the search term's directory.

## Project Structure

```
/patent-scraper
|-- /dist/                # Compiled JavaScript files
|-- /node_modules/        # Project dependencies
|-- /results/             # Output directory for results
|   |-- /<search_term>/   # Results for a specific search
|       |-- patents.xlsx  # Scraped patent data
|       |-- ...           # Downloaded patent PDFs
|-- /src/                 # TypeScript source code
|   |-- /core/            # Core application logic
|   |-- /modules/         # Modules for specific tasks
|   |-- /utils/           # Shared utility functions
|   |-- /types/           # TypeScript type definitions
|   |-- index.ts          # Main application entry point
|-- .gitignore            # Git ignore file
|-- package.json          # Project configuration
|-- tsconfig.json         # TypeScript compiler configuration
|-- README.md             # Project documentation
```

## Workflow

1. **Initialization:**
    * The scraper is launched with a search term.
    * An Excel file is created in the `results/<search_term>` directory.

2. **Search & Pagination:**
    * A headless browser is launched using Puppeteer.
    * The scraper navigates to the USPTO search page and submits the search term.
    * It iterates through the search result pages.

3. **Per-Patent Processing:**
    * For each patent, the scraper:
        a.  Extracts the patent number, text URL, and PDF URL.
        b.  Downloads the PDF (if not skipped) and saves it to the `results/<search_term>/` directory.
        c.  Navigates to the text URL to scrape the applicant, assignee, and filing date.
        d.  Appends the scraped data to the `patents.xlsx` file.

4. **Completion:**
    * The process continues until all patents have been processed.
    * A confirmation message is logged to the console.

## License

This project is licensed under the ISC License.
