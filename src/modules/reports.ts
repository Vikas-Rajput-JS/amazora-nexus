import { AmazonSPAPI } from '../index';
import { 
  Report, 
  ReportDocument, 
  CreateReportRequest, 
  SPAPIResponse 
} from '../types';

/**
 * Reports API Module
 * Handles all report-related operations
 */
export class ReportsAPI {
  constructor(private readonly client: AmazonSPAPI) {}

  /**
   * Get reports based on specified criteria
   */
  async getReports(params: {
    reportTypes?: string[];
    processingStatuses?: string[];
    marketplaceIds?: string[];
    pageSize?: number;
    createdSince?: string;
    createdUntil?: string;
    nextToken?: string;
  }): Promise<SPAPIResponse<{
    reports: Report[];
    nextToken?: string;
  }>> {
    return this.client.get('/reports/2021-06-30/reports', params);
  }

  /**
   * Create a new report
   */
  async createReport(request: CreateReportRequest): Promise<SPAPIResponse<{
    reportId: string;
  }>> {
    return this.client.post('/reports/2021-06-30/reports', request);
  }

  /**
   * Get report by ID
   */
  async getReport(reportId: string): Promise<SPAPIResponse<Report>> {
    return this.client.get(`/reports/2021-06-30/reports/${reportId}`);
  }

  /**
   * Cancel a report
   */
  async cancelReport(reportId: string): Promise<SPAPIResponse<void>> {
    return this.client.delete(`/reports/2021-06-30/reports/${reportId}`);
  }

  /**
   * Get report document by ID
   */
  async getReportDocument(reportDocumentId: string): Promise<SPAPIResponse<ReportDocument>> {
    return this.client.get(`/reports/2021-06-30/documents/${reportDocumentId}`);
  }

  /**
   * Get report schedules
   */
  async getReportSchedules(params: {
    reportTypes?: string[];
    marketplaceIds?: string[];
  }): Promise<SPAPIResponse<{
    reportSchedules: Array<{
      reportScheduleId: string;
      reportType: string;
      marketplaceIds: string[];
      reportOptions?: Record<string, string>;
      period: string;
      nextReportExecutionTime: string;
    }>;
  }>> {
    return this.client.get('/reports/2021-06-30/schedules', params);
  }

  /**
   * Create a report schedule
   */
  async createReportSchedule(schedule: {
    reportType: string;
    marketplaceIds: string[];
    reportOptions?: Record<string, string>;
    period: string;
    nextReportExecutionTime?: string;
  }): Promise<SPAPIResponse<{
    reportScheduleId: string;
  }>> {
    return this.client.post('/reports/2021-06-30/schedules', schedule);
  }

  /**
   * Get report schedule by ID
   */
  async getReportSchedule(reportScheduleId: string): Promise<SPAPIResponse<{
    reportScheduleId: string;
    reportType: string;
    marketplaceIds: string[];
    reportOptions?: Record<string, string>;
    period: string;
    nextReportExecutionTime: string;
  }>> {
    return this.client.get(`/reports/2021-06-30/schedules/${reportScheduleId}`);
  }

  /**
   * Update a report schedule
   */
  async updateReportSchedule(reportScheduleId: string, schedule: {
    reportType?: string;
    marketplaceIds?: string[];
    reportOptions?: Record<string, string>;
    period?: string;
    nextReportExecutionTime?: string;
  }): Promise<SPAPIResponse<void>> {
    return this.client.put(`/reports/2021-06-30/schedules/${reportScheduleId}`, schedule);
  }

  /**
   * Delete a report schedule
   */
  async deleteReportSchedule(reportScheduleId: string): Promise<SPAPIResponse<void>> {
    return this.client.delete(`/reports/2021-06-30/schedules/${reportScheduleId}`);
  }

  /**
   * Wait for report to complete and return document ID
   */
  async waitForReport(reportId: string, maxWaitTimeMs: number = 300000): Promise<string> {
    const startTime = Date.now();
    
    while (Date.now() - startTime < maxWaitTimeMs) {
      const report = await this.getReport(reportId);
      
      if (report.data.processingStatus === 'DONE') {
        if (!report.data.reportDocumentId) {
          throw new Error('Report completed but no document ID provided');
        }
        return report.data.reportDocumentId;
      }
      
      if (report.data.processingStatus === 'FATAL' || report.data.processingStatus === 'CANCELLED') {
        throw new Error(`Report failed with status: ${report.data.processingStatus}`);
      }
      
      // Wait 5 seconds before checking again
      await new Promise(resolve => setTimeout(resolve, 5000));
    }
    
    throw new Error(`Report did not complete within ${maxWaitTimeMs}ms`);
  }

  /**
   * Download report document content
   */
  async downloadReportDocument(reportDocumentId: string): Promise<Buffer> {
    const document = await this.getReportDocument(reportDocumentId);
    
    if (!document.data.url) {
      throw new Error('No download URL provided in report document');
    }

    const axios = require('axios');
    const response = await axios.get(document.data.url, {
      responseType: 'arraybuffer',
      timeout: 30000,
    });

    return Buffer.from(response.data);
  }

  /**
   * Get and download report content in one operation
   */
  async getReportContent(reportId: string, maxWaitTimeMs: number = 300000): Promise<Buffer> {
    const documentId = await this.waitForReport(reportId, maxWaitTimeMs);
    return this.downloadReportDocument(documentId);
  }

  /**
   * Parse CSV report content
   */
  async parseCSVReport(reportId: string, maxWaitTimeMs: number = 300000): Promise<any[]> {
    const content = await this.getReportContent(reportId, maxWaitTimeMs);
    const csv = require('csv-parser');
    const { Readable } = require('stream');
    
    return new Promise((resolve, reject) => {
      const results: any[] = [];
      const stream = Readable.from(content.toString());
      
      stream
        .pipe(csv())
        .on('data', (data: any) => results.push(data))
        .on('end', () => resolve(results))
        .on('error', reject);
    });
  }

  /**
   * Parse TSV report content
   */
  async parseTSVReport(reportId: string, maxWaitTimeMs: number = 300000): Promise<any[]> {
    const content = await this.getReportContent(reportId, maxWaitTimeMs);
    const csv = require('csv-parser');
    const { Readable } = require('stream');
    
    return new Promise((resolve, reject) => {
      const results: any[] = [];
      const stream = Readable.from(content.toString());
      
      stream
        .pipe(csv({ separator: '\t' }))
        .on('data', (data: any) => results.push(data))
        .on('end', () => resolve(results))
        .on('error', reject);
    });
  }

  /**
   * Common report types for easy access
   */
  static readonly REPORT_TYPES = {
    // Orders
    GET_FLAT_FILE_ACTIONABLE_ORDER_DATA_SHIPPING: 'GET_FLAT_FILE_ACTIONABLE_ORDER_DATA_SHIPPING',
    GET_ORDERS_DATA: 'GET_ORDERS_DATA',
    GET_FLAT_FILE_ORDERS_DATA: 'GET_FLAT_FILE_ORDERS_DATA',
    
    // Inventory
    GET_MERCHANT_LISTINGS_ALL_DATA: 'GET_MERCHANT_LISTINGS_ALL_DATA',
    GET_MERCHANT_LISTINGS_DATA: 'GET_MERCHANT_LISTINGS_DATA',
    GET_MERCHANT_LISTINGS_INACTIVE_DATA: 'GET_MERCHANT_LISTINGS_INACTIVE_DATA',
    GET_AFN_INVENTORY_DATA: 'GET_AFN_INVENTORY_DATA',
    GET_AFN_INVENTORY_DATA_BY_COUNTRY: 'GET_AFN_INVENTORY_DATA_BY_COUNTRY',
    GET_STRANDED_INVENTORY_LOADER_DATA: 'GET_STRANDED_INVENTORY_LOADER_DATA',
    
    // Returns
    GET_FLAT_FILE_RETURNS_DATA_BY_RETURN_DATE: 'GET_FLAT_FILE_RETURNS_DATA_BY_RETURN_DATE',
    GET_RETURNS_DATA: 'GET_RETURNS_DATA',
    
    // Financial
    GET_V2_SETTLEMENT_REPORT_DATA_FLAT_FILE: 'GET_V2_SETTLEMENT_REPORT_DATA_FLAT_FILE',
    GET_V2_SETTLEMENT_REPORT_DATA_FLAT_FILE_V2: 'GET_V2_SETTLEMENT_REPORT_DATA_FLAT_FILE_V2',
    
    // Performance
    GET_SELLER_FEEDBACK_DATA: 'GET_SELLER_FEEDBACK_DATA',
    GET_V1_SELLER_PERFORMANCE_REPORT: 'GET_V1_SELLER_PERFORMANCE_REPORT',
    
    // Catalog
    GET_MERCHANT_CATALOG_STATUS_REPORT: 'GET_MERCHANT_CATALOG_STATUS_REPORT',
    GET_MERCHANT_LISTINGS_DEFECT_DATA: 'GET_MERCHANT_LISTINGS_DEFECT_DATA',
  } as const;
}
