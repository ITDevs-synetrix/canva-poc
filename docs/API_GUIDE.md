# Canva POC API Guide

This guide provides detailed information about the Canva Connect APIs used in this POC.

## Table of Contents

1. [Authentication Flow](#authentication-flow)
2. [API Endpoints](#api-endpoints)
3. [Code Examples](#code-examples)
4. [Error Handling](#error-handling)
5. [Best Practices](#best-practices)

## Authentication Flow

### OAuth 2.0 with PKCE

The application uses OAuth 2.0 Authorization Code flow with PKCE (Proof Key for Code Exchange) for enhanced security.

#### Flow Steps:

1. **Generate Code Verifier & Challenge**
   ```javascript
   const codeVerifier = crypto.randomBytes(32).toString('base64url');
   const codeChallenge = crypto.createHash('sha256')
       .update(codeVerifier)
       .digest('base64url');
   ```

2. **Redirect to Authorization URL**
   ```
   https://www.canva.com/api/oauth/authorize?
     client_id=YOUR_CLIENT_ID&
     redirect_uri=YOUR_REDIRECT_URI&
     response_type=code&
     scope=design:meta:read design:content:read&
     state=RANDOM_STATE&
     code_challenge=CODE_CHALLENGE&
     code_challenge_method=S256
   ```

3. **Handle Callback & Exchange Code**
   ```javascript
   POST https://api.canva.com/rest/v1/oauth/token
   Headers:
     Authorization: Basic base64(client_id:client_secret)
   Body:
     grant_type: authorization_code
     code: AUTHORIZATION_CODE
     redirect_uri: YOUR_REDIRECT_URI
     code_verifier: CODE_VERIFIER
   ```

4. **Store Access Token**
   - Access tokens expire in 4 hours
   - Use refresh tokens to get new access tokens

### Required Scopes

| Scope | Description |
|-------|-------------|
| `design:meta:read` | Read design metadata |
| `design:content:read` | Read design content |
| `design:content:write` | Modify design content |
| `asset:read` | Read assets |
| `asset:write` | Upload and manage assets |
| `brandtemplate:meta:read` | Read brand template metadata |
| `brandtemplate:content:read` | Read brand template content |
| `folder:read` | Read folders |
| `profile:read` | Read user profile |

## API Endpoints

### Designs

#### List Designs
```
GET /api/designs
Query Parameters:
  - query (optional): Search query
  - ownership (optional): "owned" | "shared"
  - sort_by (optional): "relevance" | "modified_descending"
  - continuation (optional): Pagination token

Response:
{
  "items": [
    {
      "id": "design_id",
      "title": "My Design",
      "thumbnail": {
        "url": "https://..."
      },
      "urls": {
        "edit_url": "https://..."
      },
      "updated_at": "2024-03-10T..."
    }
  ],
  "continuation": "next_page_token"
}
```

#### Get Design
```
GET /api/designs/:id

Response:
{
  "design": {
    "id": "design_id",
    "title": "My Design",
    "thumbnail": {...},
    "urls": {...},
    "updated_at": "..."
  }
}
```

### Brand Templates

#### List Brand Templates
```
GET /api/templates
Query Parameters:
  - query (optional): Search query
  - continuation (optional): Pagination token

Response:
{
  "items": [
    {
      "id": "template_id",
      "name": "Template Name",
      "thumbnail": {
        "url": "https://..."
      }
    }
  ]
}
```

#### Get Template Dataset
```
GET /api/templates/:id/dataset

Response:
{
  "dataset": [
    {
      "name": "field_name",
      "type": "text" | "image"
    }
  ]
}
```

### Autofill

#### Create Autofill Job
```
POST /api/autofill
Body:
{
  "brand_template_id": "template_id",
  "title": "New Design Title",
  "data": {
    "field_name": "value",
    "another_field": "another_value"
  }
}

Response:
{
  "job": {
    "id": "job_id",
    "status": "in_progress"
  }
}
```

#### Get Autofill Job Status
```
GET /api/autofill/:id

Response:
{
  "job": {
    "id": "job_id",
    "status": "success" | "in_progress" | "failed",
    "result": {
      "design": {
        "id": "design_id",
        "url": "https://..."
      }
    }
  }
}
```

### Export

#### Create Export Job
```
POST /api/exports
Body:
{
  "design_id": "design_id",
  "format": "pdf" | "png" | "jpg" | "pptx" | "gif" | "mp4",
  "pages": [1, 2, 3] // optional
}

Response:
{
  "job": {
    "id": "export_id",
    "status": "in_progress"
  }
}
```

#### Get Export Job Status
```
GET /api/exports/:id

Response:
{
  "job": {
    "id": "export_id",
    "status": "success",
    "result": {
      "urls": [
        {
          "url": "https://download-url",
          "page": 1
        }
      ]
    }
  }
}
```

## Code Examples

### Frontend: Create Autofilled Design

```javascript
// Select template and get dataset
const dataset = await api.getTemplateDataset(templateId);

// Prepare autofill data
const autofillData = {
  brand_template_id: templateId,
  title: "Personalized Design",
  data: {
    "customer_name": "John Doe",
    "event_date": "March 15, 2024"
  }
};

// Create autofill job
const job = await api.createAutofill(autofillData);

// Poll for completion
const result = await api.pollJob(
  (id) => api.getAutofillJob(id),
  job.job.id
);

console.log("Design created:", result.job.result.design.url);
```

### Backend: Make Canva API Request

```javascript
async makeApiRequest(method, endpoint, accessToken, data = null) {
  const config = {
    method,
    url: `https://api.canva.com/rest/v1${endpoint}`,
    headers: {
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json'
    }
  };

  if (data) {
    config.data = data;
  }

  const response = await axios(config);
  return response.data;
}
```

## Error Handling

### Common Errors

| Status Code | Error | Solution |
|-------------|-------|----------|
| 401 | Unauthorized | Check access token, may need to refresh |
| 403 | Forbidden | Verify scopes are granted |
| 404 | Not Found | Resource doesn't exist |
| 429 | Too Many Requests | Implement rate limiting |
| 500 | Internal Server Error | Retry with exponential backoff |

### Error Response Format

```json
{
  "error": {
    "code": "INVALID_REQUEST",
    "message": "Description of the error"
  }
}
```

### Handling Token Expiration

```javascript
try {
  const data = await api.getDesigns();
} catch (error) {
  if (error.status === 401) {
    // Token expired, refresh it
    await api.refreshToken();
    // Retry the request
    const data = await api.getDesigns();
  }
}
```

## Best Practices

### 1. Token Management

- Store tokens securely
- Implement automatic token refresh
- Clear tokens on logout

```javascript
// Check if token is about to expire
const tokenExpiresAt = session.tokenObtainedAt + (session.expiresIn * 1000);
const now = Date.now();
const bufferTime = 5 * 60 * 1000; // 5 minutes

if (now >= tokenExpiresAt - bufferTime) {
  await refreshAccessToken();
}
```

### 2. Async Job Polling

- Use exponential backoff
- Set maximum retry limit
- Handle timeouts gracefully

```javascript
async pollJob(getJobFn, jobId, maxAttempts = 30, interval = 2000) {
  let attempts = 0;

  while (attempts < maxAttempts) {
    const job = await getJobFn(jobId);

    if (job.job.status === 'success') {
      return job;
    } else if (job.job.status === 'failed') {
      throw new Error('Job failed');
    }

    await sleep(interval);
    attempts++;
  }

  throw new Error('Job timeout');
}
```

### 3. Error Handling

- Always catch and log errors
- Provide user-friendly error messages
- Implement retry logic for transient errors

### 4. Rate Limiting

Canva APIs have rate limits. Implement:
- Request queuing
- Rate limit tracking
- Exponential backoff on 429 errors

### 5. Security

- Use HTTPS in production
- Validate all user inputs
- Implement CSRF protection
- Store secrets in environment variables

## Additional Resources

- [Canva Connect API Documentation](https://www.canva.dev/docs/connect/)
- [OAuth 2.0 with PKCE](https://oauth.net/2/pkce/)
- [Canva Developer Community](https://www.canva.dev/community/)

## Tips

1. **Use the Dataset Endpoint**: Before autofilling, always get the template dataset to know what fields are available

2. **Handle Async Jobs**: Autofill and export operations are asynchronous. Always poll for completion

3. **Pagination**: When listing designs or templates, use the continuation token for pagination

4. **Thumbnails**: Design and template thumbnails are temporary URLs. Don't cache them long-term

5. **Enterprise Required**: All Connect APIs require a Canva Enterprise account

6. **Testing**: Use Canva's sandbox environment for testing (if available)
