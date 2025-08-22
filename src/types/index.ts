export interface Patent {
  patentNumber: string;
  applicant: string;
  assignee: string;
  filingDate: string;
  downloadLink: string;
}

export interface PatentPageData {
  patentNumber: string;
  textUrl: string;
  pdfUrl: string;
}