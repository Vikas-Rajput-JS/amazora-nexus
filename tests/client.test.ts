import { AmzoraNexus, SPAPIConfig } from '../src/index';

describe('Amazora Nexus Client', () => {
  let config: SPAPIConfig;
  let client: AmzoraNexus;

  beforeEach(() => {
    config = {
      accessKeyId: 'test_access_key',
      secretAccessKey: 'test_secret_key',
      region: 'us-east-1',
      refreshToken: 'test_refresh_token',
      clientId: 'test_client_id',
      clientSecret: 'test_client_secret',
      marketplaceId: 'ATVPDKIKX0DER',
    };

    client = new AmzoraNexus(config);
  });

  describe('Configuration', () => {
    it('should create client with valid config', () => {
      expect(client).toBeInstanceOf(AmzoraNexus);
    });

    it('should return safe config without sensitive data', () => {
      const safeConfig = client.getConfig();
      expect(safeConfig).not.toHaveProperty('accessKeyId');
      expect(safeConfig).not.toHaveProperty('secretAccessKey');
      expect(safeConfig).not.toHaveProperty('clientSecret');
      expect(safeConfig.marketplaceId).toBe('ATVPDKIKX0DER');
    });

    it('should update credentials', () => {
      const newCredentials = {
        accessKeyId: 'new_access_key',
        secretAccessKey: 'new_secret_key',
      };

      client.updateCredentials(newCredentials);
      const safeConfig = client.getConfig();
      expect(safeConfig.region).toBe('us-east-1');
    });
  });

  describe('Authentication', () => {
    it('should check authentication status', () => {
      const isAuthenticated = client.isAuthenticated();
      expect(typeof isAuthenticated).toBe('boolean');
    });
  });

  describe('Rate Limiting', () => {
    it('should return null rate limit info initially', () => {
      const rateLimitInfo = client.getRateLimitInfo();
      expect(rateLimitInfo).toBeNull();
    });
  });

  describe('API Modules', () => {
    it('should have orders module', () => {
      expect(client.orders).toBeDefined();
    });

    it('should have reports module', () => {
      expect(client.reports).toBeDefined();
    });

    it('should have fbaInventory module', () => {
      expect(client.fbaInventory).toBeDefined();
    });

    it('should have catalog module', () => {
      expect(client.catalog).toBeDefined();
    });
  });
});
