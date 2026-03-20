# Quick Start Guide

Get the Canva POC up and running in 5 minutes!

## Prerequisites

- Node.js installed (v14+)
- Canva Enterprise account
- Canva Developer access

## Step 1: Get Canva Credentials

1. Go to https://www.canva.com/developers/
2. Create a new integration
3. Set redirect URI to: `http://localhost:3000/auth/callback`
4. Add all required scopes (listed in main README)
5. Copy your Client ID and Client Secret

## Step 2: Install & Configure Backend

```bash
# Navigate to backend
cd hylo-bb/canva-poc/backend

# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Edit .env and add your credentials
# CANVA_CLIENT_ID=your_client_id
# CANVA_CLIENT_SECRET=your_client_secret
```

## Step 3: Start Backend Server

```bash
# In backend directory
npm start

# You should see:
# 🚀 Canva POC Backend Server running on port 3000
```

## Step 4: Start Frontend

Open a new terminal:

```bash
# Navigate to frontend
cd hylo-bb/canva-poc/frontend/public

# Start web server (choose one method)
python3 -m http.server 8080
# OR
npx http-server -p 8080
```

## Step 5: Use the Application

1. Open browser to http://localhost:8080
2. Click "Connect to Canva"
3. Authorize the application
4. Start using the features!

## Quick Test

After logging in:

### Test 1: View Designs
- Go to "My Designs" tab
- Click refresh if needed
- You should see your Canva designs

### Test 2: Autofill (if you have brand templates)
1. Go to "Autofill" tab
2. Select a template
3. Fill in the fields
4. Click "Create Design"
5. Wait for completion
6. Open in Canva

### Test 3: Export
1. Go to "Export" tab
2. Select a design
3. Choose format (PDF recommended)
4. Click "Export Design"
5. Download when ready

## Troubleshooting

**Problem**: "Unauthorized" error
- Solution: Check .env file has correct credentials

**Problem**: No designs showing
- Solution: Make sure you have designs in your Canva account

**Problem**: "Enterprise account required"
- Solution: You need Canva Enterprise, not Pro or Free

**Problem**: OAuth callback fails
- Solution: Verify redirect URI matches in Canva settings and .env

## Next Steps

- Read the full README.md for detailed documentation
- Check docs/API_GUIDE.md for API details
- Explore the code to understand the implementation

## Support

- Canva API Docs: https://www.canva.dev/docs/connect/
- Issues: Report in the repository

Happy coding! 🚀
