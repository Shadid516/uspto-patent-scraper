import ExcelJS from 'exceljs';
import { Patent } from '../types';
import fs from 'fs';
import path from 'path';

/**
 * Initializes the Excel file and returns the workbook instance.
 * @param resultsDir The directory to save the Excel file in.
 */
export const initializeExcel = async (resultsDir: string): Promise<ExcelJS.Workbook> => {
  const filePath = path.join(resultsDir, 'patents.xlsx');
  const workbook = new ExcelJS.Workbook();

  if (fs.existsSync(filePath)) {
    console.log('📄 Existing Excel file found. Reading existing data.');
    await workbook.xlsx.readFile(filePath);
  } else {
    console.log('✨ Creating new Excel file.');
    const worksheet = workbook.addWorksheet('Patents');
    worksheet.columns = [
      { header: 'Applicant', key: 'applicant', width: 30 },
      { header: 'Assignee', key: 'assignee', width: 30 },
      { header: 'Filing Date', key: 'filingDate', width: 15 },
      { header: 'Patent number', key: 'patentNumber', width: 20 },
      { header: 'Download Link', key: 'downloadLink', width: 50 },
    ];
    worksheet.getRow(1).font = { bold: true };
    await workbook.xlsx.writeFile(filePath);
  }

  return workbook;
};

/**
 * Appends a new row of patent data to the Excel file.
 * @param workbook The workbook instance to modify.
 * @param patent The patent data to append.
 * @param resultsDir The directory where the Excel file is located.
 */
export const appendToExcel = async (workbook: ExcelJS.Workbook, patent: Patent, resultsDir: string): Promise<void> => {
  const filePath = path.join(resultsDir, 'patents.xlsx');
  const worksheet = workbook.getWorksheet('Patents');

  if (worksheet) {
    worksheet.addRow(patent);
    console.log(`✍️  Writing to Excel:`, patent);
  } else {
    throw new Error('Could not find the "Patents" worksheet in the Excel file.');
  }

  await workbook.xlsx.writeFile(filePath);
};

/**
 * Reads the existing Excel file and returns a set of all patent numbers.
 * @param resultsDir The directory where the Excel file is located.
 * @returns A Set containing all existing patent numbers.
 */
export const getExistingPatentNumbers = async (resultsDir: string): Promise<Set<string>> => {
  const filePath = path.join(resultsDir, 'patents.xlsx');
  const workbook = new ExcelJS.Workbook();
  const patentNumbers = new Set<string>();

  try {
    await workbook.xlsx.readFile(filePath);
    const worksheet = workbook.getWorksheet('Patents');
    if (worksheet) {
      worksheet.eachRow((row, rowNumber) => {
        if (rowNumber > 1) { // Skip header row
          const patentNumber = row.getCell(4).value?.toString();
          if (patentNumber) {
            patentNumbers.add(patentNumber);
          }
        }
      });
    }
  } catch (error: any) {
    // File might not exist yet, which is fine.
    if (error.code !== 'ENOENT') {
      console.error('Error reading existing Excel file:', error);
    }
  }

  return patentNumbers;
};