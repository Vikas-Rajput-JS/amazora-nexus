/**
 * Amazon SP-API Configuration Types
 * Server-side only package - credentials should never be exposed to client
 */

export interface SPAPIConfig {
  /** AWS Access Key ID */
  accessKeyId: string;
  /** AWS Secret Access Key */
  secretAccessKey: string;
  /** AWS Session Token (for temporary credentials) */
  sessionToken?: string;
  /** AWS Region */
  region: string;
  /** Refresh Token for LWA */
  refreshToken: string;
  /** LWA Client ID */
  clientId: string;
  /** LWA Client Secret */
  clientSecret: string;
  /** Marketplace ID */
  marketplaceId: string;
  /** Seller ID */
  sellerId?: string;
  /** Base URL for SP-API (defaults to North America) */
  baseUrl?: string;
  /** Request timeout in milliseconds */
  timeout?: number;
}


export interface LWAConfig {
  refreshToken: string;
  clientId: string;
  clientSecret: string;
}

export interface AWSCredentials {
  accessKeyId: string;
  secretAccessKey: string;
  sessionToken?: string | undefined;
  region: string;
}

/**
 * API Response Types
 */
export interface SPAPIResponse<T = any> {
  data: T;
  status: number;
  statusText: string;
  headers: Record<string, string>;
}

export interface SPAPIErrorData {
  code: string;
  message: string;
  details?: any;
  requestId?: string;
}

/**
 * Common API Parameters
 */
export interface PaginationParams {
  nextToken?: string;
  maxResults?: number;
}

export interface DateRangeParams {
  createdAfter?: string;
  createdBefore?: string;
  lastUpdatedAfter?: string;
  lastUpdatedBefore?: string;
}

export interface MarketplaceParams {
  marketplaceIds: string[];
}

/**
 * Orders API Types
 */
export interface Order {
  orderId: string;
  orderStatus: OrderStatus;
  purchaseDate: string;
  lastUpdateDate: string;
  orderTotal?: Money;
  numberOfItemsShipped?: number;
  numberOfItemsUnshipped?: number;
  orderType?: OrderType;
  marketplaceId: string;
  shippingAddress?: Address;
  orderItems?: OrderItem[];
}

export type OrderStatus = 
  | 'Pending' 
  | 'Unshipped' 
  | 'PartiallyShipped' 
  | 'Shipped' 
  | 'Canceled' 
  | 'Unfulfillable';

export type OrderType = 'StandardOrder' | 'LongLeadTimeOrder' | 'Preorder';

export interface OrderItem {
  orderItemId: string;
  quantityOrdered: number;
  quantityShipped?: number;
  itemPrice?: Money;
  shippingPrice?: Money;
  giftWrapPrice?: Money;
  taxCollection?: TaxCollection;
  productInfo?: ProductInfo;
  promotionDiscount?: PromotionDiscount;
  promotionDiscountTax?: PromotionDiscountTax;
}

export interface Money {
  currencyCode: string;
  amount: string;
}

export interface Address {
  name?: string;
  addressLine1?: string;
  addressLine2?: string;
  addressLine3?: string;
  city?: string;
  county?: string;
  district?: string;
  stateOrRegion?: string;
  municipality?: string;
  postalCode?: string;
  countryCode?: string;
  phone?: string;
  addressType?: string;
}

export interface TaxCollection {
  model?: string;
  responsibleParty?: string;
}

export interface ProductInfo {
  numberOfItems?: number;
}

export interface PromotionDiscount {
  promotionId?: string;
  discountAmount?: Money;
}

export interface PromotionDiscountTax {
  promotionId?: string;
  discountAmount?: Money;
}

/**
 * Reports API Types
 */
export interface Report {
  reportId: string;
  reportType: string;
  processingStatus: ReportStatus;
  processingStartTime?: string;
  processingEndTime?: string;
  reportDocumentId?: string;
  createdTime: string;
  dataStartTime?: string;
  dataEndTime?: string;
  marketplaceIds?: string[];
}

export type ReportStatus = 
  | 'IN_QUEUE' 
  | 'IN_PROGRESS' 
  | 'DONE' 
  | 'CANCELLED' 
  | 'FATAL';

export interface ReportDocument {
  reportDocumentId: string;
  url: string;
  compressionAlgorithm?: 'GZIP';
}

export interface CreateReportRequest {
  reportType: string;
  marketplaceIds: string[];
  dataStartTime?: string;
  dataEndTime?: string;
  reportOptions?: Record<string, string>;
}

/**
 * FBA Inventory Types
 */
export interface InventorySummary {
  asin?: string;
  fnsku?: string;
  sellerSku?: string;
  condition?: string;
  inventoryDetails?: InventoryDetails;
  lastUpdatedTime?: string;
  productName?: string;
  totalQuantity?: number;
}

export interface InventoryDetails {
  fulfillableQuantity?: number;
  inboundWorkingQuantity?: number;
  inboundShippedQuantity?: number;
  inboundReceivingQuantity?: number;
  reservedQuantity?: ReservedQuantity;
  unfulfillableQuantity?: UnfulfillableQuantity;
}

export interface ReservedQuantity {
  totalReservedQuantity?: number;
  pendingCustomerOrderQuantity?: number;
  pendingTransshipmentQuantity?: number;
  fcProcessingQuantity?: number;
}

export interface UnfulfillableQuantity {
  totalUnfulfillableQuantity?: number;
  customerDamagedQuantity?: number;
  warehouseDamagedQuantity?: number;
  distributorDamagedQuantity?: number;
  carrierDamagedQuantity?: number;
  defectiveQuantity?: number;
  expiredQuantity?: number;
}

/**
 * Catalog API Types
 */
export interface CatalogItem {
  asin: string;
  attributes?: Record<string, any>;
  dimensions?: ItemDimensions;
  identifiers?: ItemIdentifiers;
  images?: ItemImages;
  productTypes?: ProductType[];
  relationships?: ItemRelationships;
  salesRanks?: SalesRank[];
  summaries?: ItemSummary[];
  vendorDetails?: VendorDetails;
}

export interface ItemDimensions {
  height?: Dimension;
  length?: Dimension;
  width?: Dimension;
  weight?: Weight;
}

export interface Dimension {
  unit: string;
  value: number;
}

export interface Weight {
  unit: string;
  value: number;
}

export interface ItemIdentifiers {
  marketplaceASIN?: MarketplaceASIN;
  sku?: SKU;
}

export interface MarketplaceASIN {
  marketplaceId: string;
  asin: string;
}

export interface SKU {
  marketplaceId: string;
  sellerId: string;
  sellerSku: string;
}

export interface ItemImages {
  images?: ItemImage[];
}

export interface ItemImage {
  variant: string;
  link: string;
  height: number;
  width: number;
}

export interface ProductType {
  marketplaceId: string;
  productType: string;
}

export interface ItemRelationships {
  variations?: ItemVariation[];
  salesRanks?: SalesRank[];
  summaries?: ItemSummary[];
}

export interface ItemVariation {
  asin?: string;
  theme?: string;
  attributes?: Record<string, any>;
}

export interface SalesRank {
  productCategoryId: string;
  rank: number;
  displayGroupRanks?: DisplayGroupRank[];
}

export interface DisplayGroupRank {
  websiteDisplayGroup: string;
  title: string;
  link?: string;
  rank: number;
}

export interface ItemSummary {
  marketplaceId: string;
  asin: string;
  productType: string;
  itemName: string;
  brand?: string;
  color?: string;
  size?: string;
  style?: string;
  itemClassification?: string;
  itemPackageQuantity?: number;
  itemPackageDimensions?: ItemPackageDimensions;
  bulletPoints?: string[];
  images?: ItemImage[];
  attributes?: Record<string, any>;
  relationships?: ItemRelationships;
  salesRanks?: SalesRank[];
  vendorDetails?: VendorDetails;
}

export interface ItemPackageDimensions {
  length?: Dimension;
  width?: Dimension;
  height?: Dimension;
  weight?: Weight;
}

export interface VendorDetails {
  brandCode?: string;
  categoryCode?: string;
  manufacturerCode?: string;
  manufacturerCodeParent?: string;
  productGroup?: string;
  reportGroup?: string;
  subcategoryCode?: string;
  itemFamily?: string;
  itemSeries?: string;
  itemStyle?: string;
  websiteDisplayGroup?: string;
  browseNode?: BrowseNode;
}

export interface BrowseNode {
  browseNodeId: string;
  browseNodeName: string;
  children?: BrowseNode[];
  ancestor?: BrowseNode;
}

/**
 * Error Types
 */
export class SPAPIError extends Error {
  public readonly code: string;
  public readonly statusCode: number | undefined;
  public readonly requestId: string | undefined;
  public readonly details: any | undefined;

  constructor(
    message: string,
    code: string = 'SP_API_ERROR',
    statusCode?: number,
    requestId?: string,
    details?: any
  ) {
    super(message);
    this.name = 'SPAPIError';
    this.code = code;
    this.statusCode = statusCode;
    this.requestId = requestId;
    this.details = details;
  }
}

/**
 * Utility Types
 */
export type HTTPMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export interface RequestOptions {
  method: HTTPMethod;
  path: string;
  params?: Record<string, any> | undefined;
  body?: any;
  headers?: Record<string, string>;
}

export interface RateLimitInfo {
  remaining: number;
  resetTime: Date;
  retryAfter?: number;
}
