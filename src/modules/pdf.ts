import axios from 'axios';
import fs from 'fs';
import path from 'path';

const MAX_RETRIES = 5;
const INITIAL_DELAY_MS = 1000;

/**
 * Downloads a PDF from a given URL and saves it to the /pdfs directory.
 * @param pdfUrl The URL of the PDF to download.
 * @param patentNumber The patent number, used for the filename.
 * @param resultsDir The directory to save the PDF in.
 */
export const downloadPdf = async (pdfUrl: string, patentNumber: string, resultsDir: string): Promise<void> => {
  const pdfDir = path.join(resultsDir, 'pdfs');
  if (!fs.existsSync(pdfDir)) {
    fs.mkdirSync(pdfDir, { recursive: true });
  }
  const filePath = path.join(pdfDir, `${patentNumber}.pdf`);

  if (fs.existsSync(filePath)) {
    console.log(`✅ PDF for patent ${patentNumber} already exists. Skipping download.`);
    return;
  }

  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    try {
      console.log(`📥 Downloading PDF for patent ${patentNumber} (attempt ${attempt})...`);
      const response = await axios({
        method: 'GET',
        url: pdfUrl,
        responseType: 'stream',
      });

      const writer = fs.createWriteStream(filePath);
      response.data.pipe(writer);

      return new Promise((resolve, reject) => {
        writer.on('finish', resolve);
        writer.on('error', reject);
      });
    } catch (error: any) {
      if (error.response && error.response.status === 429 && attempt < MAX_RETRIES) {
        const delay = INITIAL_DELAY_MS * Math.pow(2, attempt - 1);
        console.warn(`Rate limited. Retrying in ${delay / 1000}s...`);
        await new Promise(resolve => setTimeout(resolve, delay));
      } else {
        console.error(`Failed to download PDF for patent ${patentNumber}:`, error);
        break;
      }
    }
  }
};