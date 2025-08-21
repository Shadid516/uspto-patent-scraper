import ExcelJS from 'exceljs';
import { Patent } from '../types';

const FILE_PATH = 'patents.xlsx';

/**
 * Initializes the Excel file with the required headers.
 */
export const initializeExcel = async (): Promise<ExcelJS.Workbook> => {
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet('Patents');

  worksheet.columns = [
    { header: 'Applicant', key: 'applicant', width: 30 },
    { header: 'Assignee', key: 'assignee', width: 30 },
    { header: 'Filing Date', key: 'filingDate', width: 15 },
    { header: 'Patent number', key: 'patentNumber', width: 20 },
    { header: 'Download Link', key: 'downloadLink', width: 50 },
  ];

  worksheet.getRow(1).font = { bold: true };

  await workbook.xlsx.writeFile(FILE_PATH);
  return workbook;
};

/**
 * Appends a new row of patent data to the Excel file.
 * @param patent The patent data to append.
 */
export const appendToExcel = async (workbook: ExcelJS.Workbook, patent: Patent): Promise<void> => {
  const worksheet = workbook.getWorksheet('Patents');

  if (worksheet) {
    worksheet.addRow(patent);
    console.log(`✍️  Writing to Excel:`, patent);
  } else {
    throw new Error('Could not find the "Patents" worksheet in the Excel file.');
  }

  await workbook.xlsx.writeFile(FILE_PATH);
};