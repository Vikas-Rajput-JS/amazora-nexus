import { AmazonSPAPI } from '../index';
import { 
  InventorySummary, 
  SPAPIResponse 
} from '../types';

/**
 * FBA Inventory API Module
 * Handles FBA inventory operations
 */
export class FBAInventoryAPI {
  constructor(private readonly client: AmazonSPAPI) {}

  /**
   * Get inventory summaries
   */
  async getInventorySummaries(params: {
    marketplaceIds: string[];
    granularityType: 'Marketplace' | 'SellerSKU';
    granularityId?: string;
    details?: boolean;
    startDateTime?: string;
    sellerSkus?: string[];
    nextToken?: string;
  }): Promise<SPAPIResponse<{
    inventorySummaries: InventorySummary[];
    pagination?: {
      nextToken?: string;
    };
  }>> {
    return this.client.get('/fba/inventory/v1/summaries', params);
  }

  /**
   * Get inventory details by seller SKU
   */
  async getInventoryDetails(sellerSku: string, params: {
    marketplaceIds: string[];
    granularityType: 'Marketplace' | 'SellerSKU';
    granularityId?: string;
    details?: boolean;
  }): Promise<SPAPIResponse<{
    inventorySummaries: InventorySummary[];
  }>> {
    return this.client.get('/fba/inventory/v1/summaries', {
      ...params,
      sellerSkus: [sellerSku],
    });
  }

  /**
   * Get inventory adjustments
   */
  async getInventoryAdjustments(params: {
    marketplaceIds: string[];
    adjustmentTypes?: string[];
    startDateTime?: string;
    endDateTime?: string;
    nextToken?: string;
  }): Promise<SPAPIResponse<{
    inventoryAdjustments: Array<{
      adjustmentId: string;
      adjustmentType: string;
      adjustmentQuantity: number;
      adjustmentDate: string;
      sellerSku?: string;
      fnsku?: string;
      asin?: string;
    }>;
    pagination?: {
      nextToken?: string;
    };
  }>> {
    return this.client.get('/fba/inventory/v1/adjustments', params);
  }

  /**
   * Get inventory reconciliation
   */
  async getInventoryReconciliation(params: {
    marketplaceIds: string[];
    startDateTime?: string;
    endDateTime?: string;
    nextToken?: string;
  }): Promise<SPAPIResponse<{
    inventoryReconciliations: Array<{
      reconciliationId: string;
      reconciliationDate: string;
      sellerSku?: string;
      fnsku?: string;
      asin?: string;
      quantity: number;
    }>;
    pagination?: {
      nextToken?: string;
    };
  }>> {
    return this.client.get('/fba/inventory/v1/reconciliation', params);
  }
}
