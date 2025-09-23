# Testing Amazora Nexus with Live Credentials

This guide will help you test Amazora Nexus with your actual Amazon SP-API credentials.

## 🔐 Setting Up Credentials

### Step 1: Create Environment File

Copy the example environment file and add your credentials:

```bash
cp env.example .env
```

### Step 2: Fill in Your Credentials

Edit the `.env` file with your actual Amazon SP-API credentials:

```env
# AWS Credentials (from your AWS IAM user)
AWS_ACCESS_KEY_ID=AKIA...
AWS_SECRET_ACCESS_KEY=...
AWS_SESSION_TOKEN=...  # Optional, for temporary credentials
AWS_REGION=us-east-1

# Amazon LWA Credentials (from your SP-API app)
# You can use either naming convention:

# Option 1: New naming convention
AMAZON_CLIENT_ID=amzn1.application-oa2-client...
AMAZON_CLIENT_SECRET=...
AMAZON_REFRESH_TOKEN=Atzr|IwEB...

# Option 2: Your existing project naming convention
SELLING_PARTNER_APP_CLIENT_ID=amzn1.application-oa2-client...
SELLING_PARTNER_APP_CLIENT_SECRET=...
AMZNREFRESH_TOKEN=Atzr|IwEB...

# Marketplace Configuration
MARKETPLACE_ID=ATVPDKIKX0DER  # US marketplace
SELLER_ID=your_seller_id_here
```

## 🚀 Running the Test

### Option 1: Using npm script (Recommended)

```bash
npm run test:live
```

### Option 2: Direct execution

```bash
npx ts-node test-live.ts
```

## 📋 What the Test Does

The live test will:

1. **🔐 Validate Authentication** - Check if your credentials work
2. **📦 Test Orders API** - Fetch recent orders
3. **📊 Test FBA Inventory** - Get inventory summaries
4. **📋 Test Reports API** - Create a sample report
5. **⏱️ Check Rate Limits** - Monitor API usage
6. **🔧 Test Direct API** - Verify raw API calls work

## 🛡️ Security Notes

- **Never commit `.env` file** - It's already in `.gitignore`
- **Use environment variables** - Never hardcode credentials in code
- **Rotate credentials regularly** - For security best practices
- **Use least privilege** - Only grant necessary SP-API permissions

## 🔧 Troubleshooting

### Common Issues:

1. **"Missing required environment variables"**
   - Make sure `.env` file exists and has all required variables
   - Check variable names match exactly

2. **"Client authentication failed"**
   - Verify your refresh token is valid and not expired
   - Check client ID and secret are correct
   - Ensure your SP-API app is approved

3. **"403 Forbidden" or "401 Unauthorized"**
   - Check AWS credentials have proper SP-API permissions
   - Verify marketplace ID is correct for your region
   - Ensure your seller account is approved for SP-API

4. **"429 Too Many Requests"**
   - You've hit rate limits - wait and retry
   - Consider implementing exponential backoff

5. **"500 Internal Server Error"**
   - Amazon's servers are having issues - retry later
   - Check Amazon SP-API status page

## 📊 Expected Output

A successful test should show:

```
🌟 Amazora Nexus - Live Credentials Test
=====================================
✅ All required environment variables found
📍 Region: us-east-1
🏪 Marketplace: ATVPDKIKX0DER
🌐 Base URL: https://sellingpartnerapi-na.amazon.com

🔐 Testing Authentication...
✅ Client is authenticated

📦 Testing Orders API...
✅ Orders API working! Found 3 orders

📊 Testing FBA Inventory API...
✅ FBA Inventory API working! Found 15 inventory items

📋 Testing Reports API...
✅ Reports API working! Report created: { reportId: '12345' }

⏱️ Checking Rate Limits...
📊 Rate Limit Info: { remaining: 499, resetTime: '2024-01-15T10:00:00Z' }

🔧 Testing Direct API Call...
✅ Direct API call working!

🎉 Live credentials test completed!
```

## 🎯 Next Steps

After successful testing:

1. **Integrate into your application**
2. **Set up proper error handling**
3. **Implement rate limiting**
4. **Add logging and monitoring**
5. **Consider publishing to npm**

## 📞 Support

If you encounter issues:

1. Check the [Amazon SP-API documentation](https://developer-docs.amazon.com/sp-api/)
2. Review your AWS IAM permissions
3. Verify your SP-API application status
4. Check Amazon's service status page
