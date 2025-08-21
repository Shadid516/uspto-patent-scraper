import axios from 'axios';
import fs from 'fs';
import path from 'path';

const PDF_DIR = path.join(process.cwd(), 'pdfs');

/**
 * Ensures that the PDF download directory exists.
 */
const ensurePdfDir = (): void => {
  if (!fs.existsSync(PDF_DIR)) {
    fs.mkdirSync(PDF_DIR);
  }
};

/**
 * Downloads a PDF from a given URL and saves it to the /pdfs directory.
 * @param pdfUrl The URL of the PDF to download.
 * @param patentNumber The patent number, used for the filename.
 */
export const downloadPdf = async (pdfUrl: string, patentNumber: string): Promise<void> => {
  ensurePdfDir();
  const filePath = path.join(PDF_DIR, `${patentNumber}.pdf`);

  if (fs.existsSync(filePath)) {
    console.log(`✅ PDF for patent ${patentNumber} already exists. Skipping download.`);
    return;
  }

  try {
    console.log(`📥 Downloading PDF for patent ${patentNumber}...`);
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
  } catch (error) {
    console.error(`Failed to download PDF for patent ${patentNumber}:`, error);
  }
};