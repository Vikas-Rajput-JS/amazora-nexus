import { AmazoraNexus, SPAPIConfig } from './src/index';

// Load environment variables
require('dotenv').config();

// Test configuration using environment variables
// Support both naming conventions (new and your existing project)
const config: SPAPIConfig = {
  accessKeyId: process.env['AWS_ACCESS_KEY_ID']!,
  secretAccessKey: process.env['AWS_SECRET_ACCESS_KEY']!,
  region: process.env['AWS_REGION'] || 'us-east-1',
  refreshToken: process.env['AMAZON_REFRESH_TOKEN'] || process.env['AMZNREFRESH_TOKEN']!,
  clientId: process.env['AMAZON_CLIENT_ID'] || process.env['SELLING_PARTNER_APP_CLIENT_ID']!,
  clientSecret: process.env['AMAZON_CLIENT_SECRET'] || process.env['SELLING_PARTNER_APP_CLIENT_SECRET']!,
  marketplaceId: process.env['MARKETPLACE_ID'] || 'ATVPDKIKX0DER',
  baseUrl: process.env['SP_API_BASE_URL'] || 'https://sellingpartnerapi-na.amazon.com',
  timeout: 30000,
};

// Add sessionToken if provided
if (process.env['AWS_SESSION_TOKEN']) {
  config.sessionToken = process.env['AWS_SESSION_TOKEN'];
}

async function testLiveCredentials() {
  console.log('🌟 Amzora Nexus - Live Credentials Test');
  console.log('=====================================');
  
  // Validate required environment variables
  // Support both naming conventions
  const requiredEnvVars = [
    'AWS_ACCESS_KEY_ID',
    'AWS_SECRET_ACCESS_KEY', 
  ];
  
  // Check for refresh token (either naming convention)
  const hasRefreshToken = process.env['AMAZON_REFRESH_TOKEN'] || process.env['AMZNREFRESH_TOKEN'];
  if (!hasRefreshToken) {
    requiredEnvVars.push('AMAZON_REFRESH_TOKEN or AMZNREFRESH_TOKEN');
  }
  
  // Check for client ID (either naming convention)
  const hasClientId = process.env['AMAZON_CLIENT_ID'] || process.env['SELLING_PARTNER_APP_CLIENT_ID'];
  if (!hasClientId) {
    requiredEnvVars.push('AMAZON_CLIENT_ID or SELLING_PARTNER_APP_CLIENT_ID');
  }
  
  // Check for client secret (either naming convention)
  const hasClientSecret = process.env['AMAZON_CLIENT_SECRET'] || process.env['SELLING_PARTNER_APP_CLIENT_SECRET'];
  if (!hasClientSecret) {
    requiredEnvVars.push('AMAZON_CLIENT_SECRET or SELLING_PARTNER_APP_CLIENT_SECRET');
  }
  
  const missingVars = requiredEnvVars.filter(varName => !process.env[varName]);
  
  if (missingVars.length > 0) {
    console.error('❌ Missing required environment variables:');
    missingVars.forEach(varName => console.error(`   - ${varName}`));
    console.error('\nPlease create a .env file with your credentials (see env.example)');
    process.exit(1);
  }
  
  console.log('✅ All required environment variables found');
  console.log(`📍 Region: ${config.region}`);
  console.log(`🏪 Marketplace: ${config.marketplaceId}`);
  console.log(`🌐 Base URL: ${config.baseUrl}`);
  
  try {
    // Create Amzora Nexus client
    const amzora = new AmazoraNexus(config);
    console.log(amzora)
    console.log('\n🔐 Testing Authentication...');
    
    // Test authentication
    if (amzora.isAuthenticated()) {
      console.log('✅ Client is authenticated');
    } else {
      console.log('❌ Client authentication failed');
      return;
    }
    
    // Test 1: Get orders (most common use case)
    console.log('\n📦 Testing Orders API...');
    try {
      const orders = await amzora.orders.getOrders({
        marketplaceIds: [config.marketplaceId],
        createdAfter: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(), // Last 30 days
        maxResultsPerPage: 5,
      });
      
      console.log(`✅ Orders API working! Found ${orders.data.orders.length} orders`);
      if (orders.data.orders.length > 0) {
        const firstOrder = orders.data.orders[0];
        if (firstOrder) {
          console.log('📋 Sample order:', {
            orderId: firstOrder.orderId,
            orderStatus: firstOrder.orderStatus,
            purchaseDate: firstOrder.purchaseDate,
          });
        }
      }
    } catch (error: any) {
      console.log('❌ Orders API error:', error.message);
      if (error.statusCode) {
        console.log(`   Status: ${error.statusCode}`);
      }
      if (error.requestId) {
        console.log(`   Request ID: ${error.requestId}`);
      }
    }
    
    // Test 2: Get inventory
    console.log('\n📊 Testing FBA Inventory API...');
    try {
      const inventory = await amzora.fbaInventory.getInventorySummaries({
        marketplaceIds: [config.marketplaceId],
        granularityType: 'Marketplace',
        granularityId: config.marketplaceId,
        details: true,
      });
      
      console.log(`✅ FBA Inventory API working! Found ${inventory.data.inventorySummaries.length} inventory items`);
      if (inventory.data.inventorySummaries.length > 0) {
        const firstItem = inventory.data.inventorySummaries[0];
        if (firstItem) {
          console.log('📦 Sample inventory:', {
            asin: firstItem.asin,
            sellerSku: firstItem.sellerSku,
            totalQuantity: firstItem.totalQuantity,
          });
        }
      }
    } catch (error: any) {
      console.log('❌ FBA Inventory API error:', error.message);
      if (error.statusCode) {
        console.log(`   Status: ${error.statusCode}`);
      }
    }
    
    // Test 3: Create a simple report
    console.log('\n📋 Testing Reports API...');
    try {
      const report = await amzora.reports.createReport({
        reportType: 'GET_MERCHANT_LISTINGS_ALL_DATA',
        marketplaceIds: [config.marketplaceId],
      });
      
      console.log('✅ Reports API working! Report created:', {
        reportId: report.data.reportId,
      });
      
      // Note: In production, you would wait for report completion
      // and then download it using amzora.reports.getReportContent()
    } catch (error: any) {
      console.log('❌ Reports API error:', error.message);
      if (error.statusCode) {
        console.log(`   Status: ${error.statusCode}`);
      }
    }
    
    // Test 4: Check rate limits
    console.log('\n⏱️ Checking Rate Limits...');
    const rateLimitInfo = amzora.getRateLimitInfo();
    if (rateLimitInfo) {
      console.log('📊 Rate Limit Info:', {
        remaining: rateLimitInfo.remaining,
        resetTime: rateLimitInfo.resetTime,
      });
    } else {
      console.log('ℹ️ No rate limit information available yet');
    }
    
    // Test 5: Test direct API call
    console.log('\n🔧 Testing Direct API Call...');
    try {
      const response = await amzora.get('/orders/v0/orders', {
        MarketplaceIds: config.marketplaceId,
        CreatedAfter: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(), // Last 7 days
        MaxResultsPerPage: 1,
      });
      
      console.log('✅ Direct API call working!');
      console.log(`   Response status: ${response.status}`);
      console.log(`   Data keys: ${Object.keys(response.data).join(', ')}`);
    } catch (error: any) {
      console.log('❌ Direct API call error:', error.message);
    }
    
    console.log('\n🎉 Live credentials test completed!');
    console.log('=====================================');
    
  } catch (error: any) {
    console.error('❌ Unexpected error during testing:', error.message);
    if (error.code) {
      console.error(`   Error code: ${error.code}`);
    }
    if (error.statusCode) {
      console.error(`   HTTP status: ${error.statusCode}`);
    }
    if (error.requestId) {
      console.error(`   Request ID: ${error.requestId}`);
    }
  }
}

// Run the test
testLiveCredentials().catch(console.error);
