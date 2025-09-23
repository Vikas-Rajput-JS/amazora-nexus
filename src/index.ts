import axios, { AxiosInstance, AxiosResponse } from 'axios';
import { LWAAuth } from './auth/lwa';
import { AWS4Signer } from './auth/aws4';
import { 
  SPAPIConfig, 
  SPAPIResponse, 
  SPAPIError, 
  RequestOptions,
  RateLimitInfo 
} from './types';
import { OrdersAPI } from './modules/orders';
import { ReportsAPI } from './modules/reports';
import { FBAInventoryAPI } from './modules/fba';
import { CatalogAPI } from './modules/catalog';

/**
 * Amazora Nexus - Amazon Selling Partner API Client
 * Modern, secure Node.js client for Amazon SP-API
 * 
 * ⚠️ SECURITY WARNING: This package is designed for SERVER-SIDE use only.
 * Never expose AWS credentials or access tokens to client-side code.
 */
export class AmazoraNexus {
  private readonly config: SPAPIConfig;
  private readonly lwaAuth: LWAAuth;
  private readonly aws4Signer: AWS4Signer;
  private readonly httpClient: AxiosInstance;
  private rateLimitInfo: RateLimitInfo | null = null;

  // API modules
  public readonly orders: OrdersAPI;
  public readonly reports: ReportsAPI;
  public readonly fbaInventory: FBAInventoryAPI;
  public readonly catalog: CatalogAPI;

  constructor(config: SPAPIConfig) {
    this.config = config;
    
    // Validate configuration
    this.validateConfig(config);
    
    
    // Initialize authentication handlers
    this.lwaAuth = new LWAAuth({
      refreshToken: config.refreshToken,
      clientId: config.clientId,
      clientSecret: config.clientSecret,
    });

    const awsCredentials: any = {
      accessKeyId: config.accessKeyId,
      secretAccessKey: config.secretAccessKey,
      region: config.region,
    };
    
    if (config.sessionToken) {
      awsCredentials.sessionToken = config.sessionToken;
    }
    
    this.aws4Signer = new AWS4Signer(awsCredentials);

    // Initialize API modules
    this.orders = new OrdersAPI(this);
    this.reports = new ReportsAPI(this);
    this.fbaInventory = new FBAInventoryAPI(this);
    this.catalog = new CatalogAPI(this);

    // Initialize HTTP client
    this.httpClient = axios.create({
      timeout: config.timeout || 30000,
      baseURL: config.baseUrl || 'https://sellingpartnerapi-na.amazon.com',
    });

    // Add response interceptor for rate limit handling
    this.httpClient.interceptors.response.use(
      (response) => {
        this.updateRateLimitInfo(response);
        return response;
      },
      (error) => {
        if (error.response?.status === 429) {
          this.handleRateLimit(error.response);
        }
        return Promise.reject(this.transformError(error));
      }
    );
  }

  /**
   * Make an authenticated request to the SP-API
   */
  async request<T = any>(options: RequestOptions): Promise<SPAPIResponse<T>> {
    try {
      // Get access token with better error handling
      let accessToken: string;
      try {
        accessToken = await this.lwaAuth.getAccessToken();
      } catch (authError: any) {
        throw new SPAPIError(
          `Authentication failed: ${authError.message}`,
          'AUTH_ERROR',
          authError.statusCode
        );
      }

      // Sign the request
      const signedRequest = this.aws4Signer.signRequest(options, accessToken);

      const response: AxiosResponse<T> = await this.httpClient.request({
        url: signedRequest.url,
        method: signedRequest.method as any,
        headers: signedRequest.headers,
        data: signedRequest.body || undefined,
      });

      return {
        data: response.data,
        status: response.status,
        statusText: response.statusText,
        headers: response.headers as Record<string, string>,
      };
    } catch (error: any) {
      throw this.transformError(error);
    }
  }

  /**
   * GET request helper
   */
  async get<T = any>(path: string, params?: Record<string, any>): Promise<SPAPIResponse<T>> {
    return this.request<T>({
      method: 'GET',
      path,
      params: params || undefined,
    });
  }

  /**
   * POST request helper
   */
  async post<T = any>(path: string, body?: any, params?: Record<string, any>): Promise<SPAPIResponse<T>> {
    return this.request<T>({
      method: 'POST',
      path,
      body,
      params: params || undefined,
    });
  }

  /**
   * PUT request helper
   */
  async put<T = any>(path: string, body?: any, params?: Record<string, any>): Promise<SPAPIResponse<T>> {
    return this.request<T>({
      method: 'PUT',
      path,
      body,
      params: params || undefined,
    });
  }

  /**
   * PATCH request helper
   */
  async patch<T = any>(path: string, body?: any, params?: Record<string, any>): Promise<SPAPIResponse<T>> {
    return this.request<T>({
      method: 'PATCH',
      path,
      body,
      params: params || undefined,
    });
  }

  /**
   * DELETE request helper
   */
  async delete<T = any>(path: string, params?: Record<string, any>): Promise<SPAPIResponse<T>> {
    return this.request<T>({
      method: 'DELETE',
      path,
      params: params || undefined,
    });
  }

  /**
   * Get current rate limit information
   */
  getRateLimitInfo(): RateLimitInfo | null {
    return this.rateLimitInfo;
  }

  /**
   * Check if authentication is valid
   */
  isAuthenticated(): boolean {
    return this.lwaAuth.isTokenValid();
  }

  /**
   * Force refresh authentication token
   */
  async refreshAuth(): Promise<void> {
    this.lwaAuth.clearToken();
    await this.lwaAuth.getAccessToken();
  }

  /**
   * Update AWS credentials (useful for temporary credentials)
   */
  updateCredentials(credentials: Partial<SPAPIConfig>): void {
    if (credentials.accessKeyId) this.config.accessKeyId = credentials.accessKeyId;
    if (credentials.secretAccessKey) this.config.secretAccessKey = credentials.secretAccessKey;
    if (credentials.sessionToken) this.config.sessionToken = credentials.sessionToken;
    if (credentials.region) this.config.region = credentials.region;

    const awsCredentials: any = {
      accessKeyId: this.config.accessKeyId,
      secretAccessKey: this.config.secretAccessKey,
      region: this.config.region,
    };
    
    if (this.config.sessionToken) {
      awsCredentials.sessionToken = this.config.sessionToken;
    }
    
    this.aws4Signer.updateCredentials(awsCredentials);
  }

  /**
   * Get configuration (without sensitive data)
   */
  getConfig(): Omit<SPAPIConfig, 'accessKeyId' | 'secretAccessKey' | 'sessionToken' | 'clientSecret'> {
    const { accessKeyId, secretAccessKey, sessionToken, clientSecret, ...safeConfig } = this.config;
    return safeConfig;
  }

  /**
   * Validate configuration on initialization
   */
  private validateConfig(config: SPAPIConfig): void {
    const requiredFields = [
      'accessKeyId',
      'secretAccessKey', 
      'region',
      'refreshToken',
      'clientId',
      'clientSecret',
      'marketplaceId'
    ];

    const missingFields = requiredFields.filter(field => !config[field as keyof SPAPIConfig]);
    
    if (missingFields.length > 0) {
      throw new SPAPIError(
        `Missing required configuration fields: ${missingFields.join(', ')}`,
        'CONFIG_ERROR'
      );
    }

    // Validate region format
    if (!/^[a-z]{2}-[a-z]+-\d+$/.test(config.region)) {
      throw new SPAPIError(
        `Invalid AWS region format: ${config.region}. Expected format: us-east-1, eu-west-1, etc.`,
        'CONFIG_ERROR'
      );
    }

    // Validate marketplace ID format
    if (!/^A[A-Z0-9]{12}$/.test(config.marketplaceId)) {
      throw new SPAPIError(
        `Invalid marketplace ID format: ${config.marketplaceId}. Expected format: A1PA6795UKMFR9`,
        'CONFIG_ERROR'
      );
    }

  }

  /**
   * Update rate limit information from response headers
   */
  private updateRateLimitInfo(response: AxiosResponse): void {
    const remaining = response.headers['x-amzn-ratelimit-remaining'];
    const resetTime = response.headers['x-amzn-ratelimit-reset'];
    
    if (remaining && resetTime) {
      this.rateLimitInfo = {
        remaining: parseInt(remaining, 10),
        resetTime: new Date(parseInt(resetTime, 10) * 1000),
      };
    }
  }

  /**
   * Handle rate limiting
   */
  private handleRateLimit(response: AxiosResponse): void {
    const retryAfter = response.headers['retry-after'];
    if (retryAfter) {
      this.rateLimitInfo = {
        remaining: 0,
        resetTime: new Date(Date.now() + parseInt(retryAfter, 10) * 1000),
        retryAfter: parseInt(retryAfter, 10),
      };
    }
  }

  /**
   * Transform axios errors to SP-API errors
   */
  private transformError(error: any): SPAPIError {
    if (error.response) {
      const { status, data, headers } = error.response;
      const requestId = headers['x-amzn-requestid'] || headers['x-amzn-request-id'];
      
      let message = 'SP-API request failed';
      let code = 'SP_API_ERROR';

      // Handle different error response formats
      if (data?.errors && Array.isArray(data.errors)) {
        const firstError = data.errors[0];
        message = firstError.message || message;
        code = firstError.code || code;
      } else if (data?.message) {
        message = data.message;
      } else if (data?.error_description) {
        message = data.error_description;
        code = data.error || code;
      } else if (data?.error) {
        message = data.error;
        code = data.error;
      }

      // Add more context for authentication errors
      if (status === 401) {
        message = `Authentication failed: ${message}`;
        code = 'AUTH_ERROR';
      } else if (status === 403) {
        message = `Authorization failed: ${message}`;
        code = 'AUTHORIZATION_ERROR';
      } else if (status === 429) {
        message = `Rate limit exceeded: ${message}`;
        code = 'RATE_LIMIT_ERROR';
      }

      return new SPAPIError(message, code, status, requestId, data);
    } else if (error.request) {
      return new SPAPIError('Network error: No response received', 'NETWORK_ERROR');
    } else {
      return new SPAPIError(`Request setup error: ${error.message}`, 'REQUEST_ERROR');
    }
  }
}

// Export types and classes
export * from './types';
export { LWAAuth } from './auth/lwa';
export { AWS4Signer } from './auth/aws4';
export * from './modules';

// Default export
export default AmazoraNexus;

// Backward compatibility aliases
export { AmazoraNexus as AmazonFlow };
export { AmazoraNexus as AmazonSPAPI };
