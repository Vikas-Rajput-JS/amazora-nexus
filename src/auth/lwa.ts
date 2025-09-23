import axios from 'axios';
import qs from 'qs';
import { LWAConfig } from '../types';

/**
 * Simple Login with Amazon (LWA) Authentication Handler
 * Uses the exact same method as your working implementation
 */
export class LWAAuth {
  private readonly config: LWAConfig;
  private accessToken: string | null = null;

  constructor(config: LWAConfig) {
    this.config = config;
  }

  /**
   * Get access token - simple approach like your working code
   */
  async getAccessToken(): Promise<string> {
    if (this.accessToken) {
      return this.accessToken;
    }

    return await this.refreshAccessToken();
  }

  /**
   * Refresh the access token using your working method
   */
  private async refreshAccessToken(): Promise<string> {
    try {
      const data = {
        grant_type: 'refresh_token',
        refresh_token: this.config.refreshToken,
        client_id: this.config.clientId,
        client_secret: this.config.clientSecret,
      };

      const response = await axios.post(
        'https://api.amazon.com/auth/O2/token', 
        qs.stringify(data), 
        {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
          },
        }
      );

      this.accessToken = response?.data?.access_token;

      if (!this.accessToken) {
        throw new Error('No access token received from response');
      }

      return this.accessToken;
    } catch (error: any) {
      throw new Error(`Failed to get access token: ${error.response?.data?.error_description || error.message}`);
    }
  }

  /**
   * Clear the cached access token
   */
  clearToken(): void {
    this.accessToken = null;
  }

  /**
   * Check if we have a token
   */
  isTokenValid(): boolean {
    return !!this.accessToken;
  }
}
