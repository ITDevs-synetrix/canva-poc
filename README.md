# Canva POC - API Integration Demo

A proof-of-concept application demonstrating integration with Canva's Connect APIs. This application shows how to authenticate users, access their designs and brand templates, create autofilled designs, and export designs in various formats.

## Features

### 1. OAuth 2.0 Authentication
- Secure OAuth 2.0 flow with PKCE (Proof Key for Code Exchange)
- Session management
- Token refresh capability

### 2. Design Management
- List all user designs
- View design details and thumbnails
- Open designs directly in Canva for editing
- Create new designs programmatically

### 3. Brand Templates
- Access user's brand templates
- View template metadata and thumbnails
- Get autofill dataset information

### 4. Autofill Functionality
- Select brand templates
- Dynamically generate input fields based on template dataset
- Create personalized designs from templates
- Async job polling for completion

### 5. Design Export
- Export designs in multiple formats (PDF, PNG, JPG, PPTX, GIF, MP4)
- Download exported files
- Async export job handling

### 6. Folder Management
- List user folders
- Access folder contents

## Technology Stack

### Backend
- **Node.js** with **Express** - Server framework
- **Axios** - HTTP client for Canva API
- **express-session** - Session management
- **CORS** - Cross-origin resource sharing
- **dotenv** - Environment variable management

### Frontend
- **Vanilla JavaScript** - No framework dependencies
- **HTML5 & CSS3** - Modern responsive design
- **Fetch API** - API communication

## Prerequisites

1. **Node.js** (v14 or higher)
2. **Canva Developer Account** - Required to create an integration
3. **Canva Enterprise Account** - Required for Connect API access

## Getting Started

### Step 1: Create a Canva Integration

1. Go to [Canva Developers Portal](https://www.canva.com/developers/)
2. Sign in with your Canva account
3. Create a new integration/app
4. Configure OAuth settings:
   - **Redirect URI**: `http://localhost:3000/auth/callback`
   - **Scopes**: Select the following scopes:
     - `design:meta:read`
     - `design:content:read`
     - `design:content:write`
     - `asset:read`
     - `asset:write`
     - `brandtemplate:meta:read`
     - `brandtemplate:content:read`
     - `folder:read`
     - `profile:read`
5. Copy your **Client ID** and **Client Secret**

### Step 2: Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd hylo-bb/canva-poc/backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a `.env` file from the example:
   ```bash
   cp .env.example .env
   ```

4. Edit `.env` and add your Canva credentials:
   ```env
   CANVA_CLIENT_ID=your_client_id_here
   CANVA_CLIENT_SECRET=your_client_secret_here
   CANVA_REDIRECT_URI=http://localhost:3000/auth/callback
   PORT=3000
   NODE_ENV=development
   SESSION_SECRET=your_random_session_secret_here
   FRONTEND_URL=http://localhost:8080
   ```

5. Start the backend server:
   ```bash
   npm start
   ```

   For development with auto-reload:
   ```bash
   npm run dev
   ```

The backend server will start on `http://localhost:3000`

### Step 3: Frontend Setup

1. Navigate to the frontend directory:
   ```bash
   cd hylo-bb/canva-poc/frontend/public
   ```

2. Start a local web server. You can use any of these methods:

   **Using Python 3:**
   ```bash
   python3 -m http.server 8080
   ```

   **Using Node.js http-server:**
   ```bash
   npx http-server -p 8080
   ```

   **Using PHP:**
   ```bash
   php -S localhost:8080
   ```

The frontend will be available at `http://localhost:8080`

## Usage Guide

### 1. Authentication

1. Open the frontend at `http://localhost:8080`
2. Click "Connect to Canva"
3. You'll be redirected to Canva's authorization page
4. Grant the requested permissions
5. You'll be redirected back to the application

### 2. Viewing Designs

1. After authentication, go to the "My Designs" tab
2. Your designs will be loaded automatically
3. Click "Edit in Canva" to open a design in Canva

### 3. Viewing Brand Templates

1. Go to the "Brand Templates" tab
2. View all your brand templates
3. Click "Use for Autofill" to create a personalized design

### 4. Creating Autofilled Designs

1. Go to the "Autofill" tab
2. Select a brand template from the dropdown
3. Fill in the autofill fields that appear
4. Click "Create Design"
5. Wait for the job to complete
6. Open the created design in Canva

### 5. Exporting Designs

1. Go to the "Export" tab
2. Select a design to export
3. Choose the export format (PDF, PNG, JPG, etc.)
4. Click "Export Design"
5. Wait for the export to complete
6. Download the exported file

## API Endpoints

### Authentication

- `GET /auth/login` - Get authorization URL
- `GET /auth/callback` - OAuth callback handler
- `GET /auth/status` - Check authentication status
- `POST /auth/logout` - Logout user
- `POST /auth/refresh` - Refresh access token

### Designs

- `GET /api/designs` - List all designs
- `GET /api/designs/:id` - Get specific design
- `POST /api/designs` - Create new design

### Brand Templates

- `GET /api/templates` - List all brand templates
- `GET /api/templates/:id` - Get template details
- `GET /api/templates/:id/dataset` - Get template autofill fields

### Autofill

- `POST /api/autofill` - Create autofill job
- `GET /api/autofill/:id` - Get autofill job status

### Exports

- `POST /api/exports` - Create export job
- `GET /api/exports/:id` - Get export job status

### Folders

- `GET /api/folders` - List all folders
- `GET /api/folders/:id` - Get folder details

## Project Structure

```
canva-poc/
├── backend/
│   ├── config/
│   │   └── canva.js              # Canva API configuration
│   ├── middleware/
│   │   └── auth.js               # Authentication middleware
│   ├── routes/
│   │   ├── auth.js               # Authentication routes
│   │   ├── designs.js            # Design routes
│   │   ├── templates.js          # Template routes
│   │   ├── autofill.js           # Autofill routes
│   │   ├── exports.js            # Export routes
│   │   └── folders.js            # Folder routes
│   ├── services/
│   │   └── canvaService.js       # Canva API service layer
│   ├── .env.example              # Environment variables template
│   ├── package.json              # Dependencies
│   └── server.js                 # Express server
├── frontend/
│   ├── public/
│   │   └── index.html            # Main HTML page
│   └── src/
│       ├── components/
│       │   └── app.js            # Main application logic
│       ├── styles/
│       │   └── main.css          # Styling
│       └── utils/
│           ├── api.js            # API client
│           └── ui.js             # UI helpers
├── docs/
└── README.md                     # This file
```

## Important Notes

### Canva Enterprise Requirement

The Canva Connect APIs require a **Canva Enterprise** account. Free and Pro accounts cannot use these APIs. You need:

- A Canva Enterprise subscription
- Developer access enabled
- A registered integration in the Canva Developer Portal

### OAuth Scopes

Make sure to request all necessary scopes when creating your integration. Missing scopes will result in API errors.

### Rate Limiting

Canva's APIs have rate limits. The application implements basic error handling but doesn't include rate limit tracking. For production use, implement proper rate limiting.

### Security Considerations

- **Session Secret**: Use a strong, random session secret in production
- **HTTPS**: Use HTTPS in production (required for OAuth)
- **Environment Variables**: Never commit `.env` files to version control
- **CORS**: Restrict CORS origins in production

## Troubleshooting

### "Unauthorized" errors

- Check that your `.env` file has the correct credentials
- Verify your integration has the required scopes
- Try logging out and logging in again

### "Enterprise account required" errors

- Ensure you're using a Canva Enterprise account
- Contact Canva support to enable API access

### OAuth callback fails

- Verify the redirect URI in your `.env` matches the one configured in Canva
- Check that both frontend and backend are running
- Ensure no firewall is blocking the callback

### Designs or templates not loading

- Check the browser console for errors
- Verify you have designs/templates in your Canva account
- Try refreshing the data

## API Documentation

- [Canva Connect API Docs](https://www.canva.dev/docs/connect/)
- [Authentication Guide](https://www.canva.dev/docs/connect/authentication/)
- [API Reference](https://www.canva.dev/docs/connect/api-reference/)
- [Autofill Guide](https://www.canva.dev/docs/connect/autofill-guide/)

## Development

### Running in Development Mode

Backend with auto-reload:
```bash
cd backend
npm run dev
```

### Testing API Endpoints

You can test the API endpoints using tools like:
- Postman
- cURL
- Insomnia

Example:
```bash
# Check server health
curl http://localhost:3000/health

# Get API documentation
curl http://localhost:3000/
```

## Future Enhancements

Potential improvements for this POC:

- [ ] Asset upload functionality
- [ ] Design editing through API
- [ ] Webhook integration for real-time updates
- [ ] Batch operations for designs
- [ ] Advanced filtering and search
- [ ] Design comments API integration
- [ ] Multi-page export support
- [ ] Custom export settings
- [ ] Folder organization features
- [ ] User profile management

## License

This is a proof-of-concept application for educational and demonstration purposes.

## Support

For Canva API issues:
- [Canva Developer Documentation](https://www.canva.dev/docs/connect/)
- [Canva Developer Community](https://www.canva.dev/community/)

For this POC:
- Open an issue in the repository
- Contact the development team

---

**Note**: This is a demonstration application. For production use, implement proper error handling, security measures, rate limiting, and user management.
