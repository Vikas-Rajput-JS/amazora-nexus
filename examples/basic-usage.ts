import { AmzoraNexus, SPAPIConfig } from 'amazora-nexus';

// Example configuration
const config: SPAPIConfig = {
  accessKeyId: process.env.AWS_ACCESS_KEY_ID || 'your_access_key',
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || 'your_secret_key',
  region: 'us-east-1',
  refreshToken: process.env.AMAZON_REFRESH_TOKEN || 'your_refresh_token',
  clientId: process.env.AMAZON_CLIENT_ID || 'your_client_id',
  clientSecret: process.env.AMAZON_CLIENT_SECRET || 'your_client_secret',
  marketplaceId: 'ATVPDKIKX0DER', // US marketplace
};

async function main() {
  try {
    // Create Amazora Nexus client
    const amazora = new AmzoraNexus(config);
    
    console.log('🌟 Amazora Nexus - Amazon SP-API Client Example');
    console.log('=====================================');
    
    // Check authentication
    if (amazora.isAuthenticated()) {
      console.log('✅ Client is authenticated');
    } else {
      console.log('❌ Client authentication failed');
      return;
    }
    
    // Example 1: Get orders
    console.log('\n📦 Fetching orders...');
    try {
      const orders = await amazora.orders.getOrders({
        marketplaceIds: ['ATVPDKIKX0DER'],
        createdAfter: '2024-01-01T00:00:00Z',
        maxResultsPerPage: 10,
      });
      
      console.log(`Found ${orders.data.orders.length} orders`);
      if (orders.data.orders.length > 0) {
        console.log('First order:', {
          orderId: orders.data.orders[0].orderId,
          orderStatus: orders.data.orders[0].orderStatus,
          purchaseDate: orders.data.orders[0].purchaseDate,
        });
      }
    } catch (error) {
      console.log('❌ Error fetching orders:', error.message);
    }
    
    // Example 2: Get inventory
    console.log('\n📊 Fetching inventory...');
    try {
      const inventory = await amazora.fbaInventory.getInventorySummaries({
        marketplaceIds: ['ATVPDKIKX0DER'],
        granularityType: 'Marketplace',
        granularityId: 'ATVPDKIKX0DER',
        details: true,
      });
      
      console.log(`Found ${inventory.data.inventorySummaries.length} inventory items`);
      if (inventory.data.inventorySummaries.length > 0) {
        console.log('First inventory item:', {
          asin: inventory.data.inventorySummaries[0].asin,
          sellerSku: inventory.data.inventorySummaries[0].sellerSku,
          totalQuantity: inventory.data.inventorySummaries[0].totalQuantity,
        });
      }
    } catch (error) {
      console.log('❌ Error fetching inventory:', error.message);
    }
    
    // Example 3: Create a report
    console.log('\n📋 Creating report...');
    try {
      const report = await amazora.reports.createReport({
        reportType: 'GET_MERCHANT_LISTINGS_ALL_DATA',
        marketplaceIds: ['ATVPDKIKX0DER'],
      });
      
      console.log('Report created:', {
        reportId: report.data.reportId,
      });
      
      // Note: In a real application, you would wait for the report to complete
      // and then download it using amazora.reports.getReportContent()
    } catch (error) {
      console.log('❌ Error creating report:', error.message);
    }
    
    // Example 4: Check rate limits
    const rateLimitInfo = amazora.getRateLimitInfo();
    if (rateLimitInfo) {
      console.log('\n⏱️ Rate Limit Info:', {
        remaining: rateLimitInfo.remaining,
        resetTime: rateLimitInfo.resetTime,
      });
    }
    
    console.log('\n✅ Example completed successfully!');
    
  } catch (error) {
    console.error('❌ Unexpected error:', error);
  }
}

// Run the example
if (require.main === module) {
  main().catch(console.error);
}

export { main };
