import { AmazonSPAPI } from '../index';
import { 
  CatalogItem, 
  SPAPIResponse 
} from '../types';

/**
 * Catalog API Module
 * Handles catalog operations
 */
export class CatalogAPI {
  constructor(private readonly client: AmazonSPAPI) {}

  /**
   * Get catalog item by ASIN
   */
  async getCatalogItem(asin: string, params: {
    marketplaceIds: string[];
    includedData?: string[];
    locale?: string;
  }): Promise<SPAPIResponse<CatalogItem>> {
    return this.client.get(`/catalog/2022-04-01/items/${asin}`, params);
  }

  /**
   * Search catalog items
   */
  async searchCatalogItems(params: {
    keywords: string[];
    marketplaceIds: string[];
    includedData?: string[];
    brandNames?: string[];
    classificationIds?: string[];
    pageSize?: number;
    pageToken?: string;
    keywordsLocale?: string;
    locale?: string;
  }): Promise<SPAPIResponse<{
    items: CatalogItem[];
    pagination?: {
      nextToken?: string;
    };
  }>> {
    return this.client.get('/catalog/2022-04-01/items', params);
  }

  /**
   * Get item eligibility preview
   */
  async getItemEligibilityPreview(params: {
    asin: string;
    program: 'INBOUND' | 'COMMINGLING';
    marketplaceIds: string[];
    locale?: string;
  }): Promise<SPAPIResponse<{
    asin: string;
    program: string;
    marketplaceIds: string[];
    isEligibleForProgram: boolean;
    ineligibilityReasonList?: Array<{
      code: string;
      message: string;
    }>;
  }>> {
    return this.client.get('/catalog/2022-04-01/items/eligibilityPreview', params);
  }
}
