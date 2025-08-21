# USPTO Patent Scraper

This project is a Node.js-based web scraper designed to automate the process of searching for patents on the USPTO website, downloading the patent documents, and extracting key information into an Excel spreadsheet.

## Project Goal

The primary objective of this scraper is to:
1.  Automate the search for patents on the USPTO website using a specified search term.
2.  For each patent found in the search results, download the official PDF version.
3.  Scrape the text-based version of each patent to extract the following metadata:
    -   `Applicant`
    -   `Assignee`
    -   `Filing Date`
4.  Compile the extracted metadata, along with the `Patent Number`, into a single, well-formatted Excel spreadsheet.
5.  The data is written to the Excel file incrementally, ensuring progress is saved in real-time.

## Technology Stack

-   **Runtime Environment:** Node.js
-   **Programming Language:** TypeScript
-   **Web Automation / Scraping:** Puppeteer
-   **Excel File Generation:** exceljs
-   **HTTP Requests:** axios (for efficient file downloads)

## Project Structure

The project is organized into a modular and scalable structure:

```
/patent-scraper
|-- /dist/                # Compiled JavaScript files
|-- /node_modules/        # Project dependencies
|-- /pdfs/                # Storage for downloaded patent PDFs
|-- /src/                 # TypeScript source code
|   |-- /core/            # Core application logic (scraper orchestration)
|   |-- /modules/         # Modules for specific tasks (search, patent processing)
|   |-- /utils/           # Shared utility functions (Excel generation, logging)
|   |-- /types/           # TypeScript type definitions
|   |-- index.ts          # Main application entry point
|-- .gitignore            # Git ignore file
|-- package.json          # Project configuration and dependencies
|-- tsconfig.json         # TypeScript compiler configuration
|-- README.md             # Project documentation (this file)
```

## Workflow

The scraper follows a robust, step-by-step process to ensure all data is captured accurately and progress is saved continuously.

1.  **Initialization:**
    -   The scraper is launched.
    -   It immediately creates an Excel file (`patents.xlsx`) and writes the header row: `Applicant`, `Assignee`, `Filing Date`, `Patent number`.

2.  **Search & Pagination:**
    -   A headless browser is launched using Puppeteer.
    -   The scraper navigates to the USPTO search page and submits the search term.
    -   It identifies the total number of result pages and prepares to iterate through them.

3.  **Per-Patent Processing Loop:**
    -   The scraper loops through each patent on each results page. For every patent, it performs the following actions:
        a.  **Extract Links:** It captures the Patent Number, the URL to the **Text version**, and the URL to the **PDF version**.
        b.  **Download PDF:** The PDF is downloaded and saved into the `/pdfs` directory, named after its patent number.
        c.  **Scrape Text Data:** The scraper navigates to the Text version URL.
        d.  It parses the HTML of the Text page to extract the `Applicant`, `Assignee`, and `Filing Date`.
        e.  **Append to Excel:** The newly scraped data is immediately appended as a new row to the `patents.xlsx` file, and the file is saved.

4.  **Completion:**
    -   This loop continues until every patent from every page has been processed.
    -   A final confirmation message is logged to the console when the task is complete.