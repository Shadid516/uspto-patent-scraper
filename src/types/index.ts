export interface Patent {
  patentNumber: string;
  applicant: string;
  assignee: string;
  filingDate: string;
}

export interface PatentPageData {
  patentNumber: string;
  textUrl: string;
  pdfUrl: string;
}