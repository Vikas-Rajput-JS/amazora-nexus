import aws4 from 'aws4';
import { AWSCredentials, RequestOptions } from '../types';

/**
 * AWS Signature V4 Handler
 * Signs requests for Amazon SP-API using AWS credentials
 */
export class AWS4Signer {
  private readonly credentials: AWSCredentials;

  constructor(credentials: AWSCredentials) {
    this.credentials = credentials;
  }

  /**
   * Sign a request using AWS Signature V4
   */
  signRequest(options: RequestOptions, accessToken: string): SignedRequest {
    const url = new URL(options.path, 'https://sellingpartnerapi-na.amazon.com');
    
    // Add query parameters to URL
    if (options.params) {
      Object.entries(options.params).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          url.searchParams.append(key, String(value));
        }
      });
    }

    const requestOptions = {
      host: url.hostname,
      path: url.pathname + url.search,
      method: options.method,
      service: 'execute-api',
      region: this.credentials.region,
      headers: {
        'x-amz-access-token': accessToken,
        'Content-Type': 'application/json',
        ...options.headers,
      },
      body: options.body ? JSON.stringify(options.body) : '',
    };

    const credentials: any = {
      accessKeyId: this.credentials.accessKeyId,
      secretAccessKey: this.credentials.secretAccessKey,
    };
    
    if (this.credentials.sessionToken) {
      credentials.sessionToken = this.credentials.sessionToken;
    }
    
    const signedRequest = aws4.sign(requestOptions, credentials);

    return {
      url: `https://${signedRequest.host}${signedRequest.path}`,
      method: signedRequest.method || options.method,
      headers: (signedRequest.headers as Record<string, string>) || {},
      body: typeof signedRequest.body === 'string' ? signedRequest.body : undefined,
    };
  }

  /**
   * Update credentials (useful for temporary credentials)
   */
  updateCredentials(credentials: Partial<AWSCredentials>): void {
    Object.assign(this.credentials, credentials);
  }
}

export interface SignedRequest {
  url: string;
  method: string;
  headers: Record<string, string>;
  body?: string | undefined;
}
