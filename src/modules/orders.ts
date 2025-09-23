import { AmazonSPAPI } from '../index';
import { 
  Order, 
  OrderItem, 
  SPAPIResponse 
} from '../types';

/**
 * Orders API Module
 * Handles all order-related operations
 */
export class OrdersAPI {
  constructor(private readonly client: AmazonSPAPI) {}

  /**
   * Get orders based on specified criteria
   */
  async getOrders(params: {
    marketplaceIds: string[];
    createdAfter?: string;
    createdBefore?: string;
    lastUpdatedAfter?: string;
    lastUpdatedBefore?: string;
    orderStatuses?: string[];
    fulfillmentChannels?: string[];
    paymentMethods?: string[];
    buyerEmail?: string;
    sellerOrderId?: string;
    maxResultsPerPage?: number;
    easyShipShipmentStatuses?: string[];
    nextToken?: string;
  }): Promise<SPAPIResponse<{
    orders: Order[];
    nextToken?: string;
  }>> {
    return this.client.get('/orders/v0/orders', params);
  }

  /**
   * Get order details by order ID
   */
  async getOrder(orderId: string): Promise<SPAPIResponse<Order>> {
    return this.client.get(`/orders/v0/orders/${orderId}`);
  }

  /**
   * Get order items for a specific order
   */
  async getOrderItems(orderId: string, nextToken?: string): Promise<SPAPIResponse<{
    orderItems: OrderItem[];
    nextToken?: string;
  }>> {
    const params = nextToken ? { nextToken } : undefined;
    return this.client.get(`/orders/v0/orders/${orderId}/orderItems`, params);
  }

  /**
   * Get order addresses for a specific order
   */
  async getOrderAddress(orderId: string): Promise<SPAPIResponse<{
    shippingAddress?: any;
    buyerInfo?: any;
  }>> {
    return this.client.get(`/orders/v0/orders/${orderId}/address`);
  }

  /**
   * Get buyer information for a specific order
   */
  async getOrderBuyerInfo(orderId: string): Promise<SPAPIResponse<{
    buyerInfo?: any;
  }>> {
    return this.client.get(`/orders/v0/orders/${orderId}/buyerInfo`);
  }

  /**
   * Update shipment status for an order
   */
  async updateShipmentStatus(orderId: string, shipmentStatus: {
    packageDetail: {
      packageReferenceId: string;
      carrierCode: string;
      trackingNumber: string;
      shipDate: string;
      shipFromSupplySourceId?: string;
      orderItems?: Array<{
        orderItemId: string;
        quantity: number;
      }>;
    };
  }): Promise<SPAPIResponse<void>> {
    return this.client.post(`/orders/v0/orders/${orderId}/shipment`, shipmentStatus);
  }

  /**
   * Confirm shipment for an order
   */
  async confirmShipment(orderId: string, shipmentConfirmation: {
    packageDetail: {
      packageReferenceId: string;
      carrierCode: string;
      trackingNumber: string;
      shipDate: string;
      shipFromSupplySourceId?: string;
      orderItems?: Array<{
        orderItemId: string;
        quantity: number;
      }>;
    };
  }): Promise<SPAPIResponse<void>> {
    return this.client.post(`/orders/v0/orders/${orderId}/shipmentConfirmation`, shipmentConfirmation);
  }
}
