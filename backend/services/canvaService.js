const axios = require('axios');
const crypto = require('crypto');
const canvaConfig = require('../config/canva');

class CanvaService {
  constructor() {
    this.config = canvaConfig;
  }

  /**
   * Generate authorization URL for OAuth flow
   */
  getAuthorizationUrl(state) {
    const codeVerifier = this.generateCodeVerifier();
    const codeChallenge = this.generateCodeChallenge(codeVerifier);

    const params = new URLSearchParams({
      client_id: this.config.clientId,
      redirect_uri: this.config.redirectUri,
      response_type: 'code',
      scope: this.config.scopes.join(' '),
      state: state,
      code_challenge: codeChallenge,
      code_challenge_method: 'S256'
    });

    return {
      url: `${this.config.authUrl}?${params.toString()}`,
      codeVerifier
    };
  }

  /**
   * Exchange authorization code for access token
   */
  async getAccessToken(code, codeVerifier) {
    try {
      const response = await axios.post(
        this.config.tokenUrl,
        {
          grant_type: 'authorization_code',
          code: code,
          redirect_uri: this.config.redirectUri,
          code_verifier: codeVerifier
        },
        {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded'
          },
          auth: {
            username: this.config.clientId,
            password: this.config.clientSecret
          }
        }
      );

      return response.data;
    } catch (error) {
      console.error('Error getting access token:', error.response?.data || error.message);
      throw new Error('Failed to get access token');
    }
  }

  /**
   * Refresh access token
   */
  async refreshAccessToken(refreshToken) {
    try {
      const response = await axios.post(
        this.config.tokenUrl,
        {
          grant_type: 'refresh_token',
          refresh_token: refreshToken
        },
        {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded'
          },
          auth: {
            username: this.config.clientId,
            password: this.config.clientSecret
          }
        }
      );

      return response.data;
    } catch (error) {
      console.error('Error refreshing token:', error.response?.data || error.message);
      throw new Error('Failed to refresh access token');
    }
  }

  /**
   * Get user profile
   */
  async getUserProfile(accessToken) {
    return this.makeApiRequest('GET', this.config.endpoints.userProfile, accessToken);
  }

  /**
   * List user's designs
   */
  async listDesigns(accessToken, query = {}) {
    const params = new URLSearchParams(query).toString();
    const url = params ? `${this.config.endpoints.listDesigns}?${params}` : this.config.endpoints.listDesigns;
    return this.makeApiRequest('GET', url, accessToken);
  }

  /**
   * Get specific design
   */
  async getDesign(accessToken, designId) {
    const url = this.config.endpoints.getDesign.replace(':design_id', designId);
    return this.makeApiRequest('GET', url, accessToken);
  }

  /**
   * Create a new design
   */
  async createDesign(accessToken, designData) {
    return this.makeApiRequest('POST', this.config.endpoints.createDesign, accessToken, designData);
  }

  /**
   * List brand templates
   */
  async listBrandTemplates(accessToken, query = {}) {
    const params = new URLSearchParams(query).toString();
    const url = params ? `${this.config.endpoints.listBrandTemplates}?${params}` : this.config.endpoints.listBrandTemplates;
    return this.makeApiRequest('GET', url, accessToken);
  }

  /**
   * Get brand template details
   */
  async getBrandTemplate(accessToken, templateId) {
    const url = this.config.endpoints.getBrandTemplate.replace(':brand_template_id', templateId);
    return this.makeApiRequest('GET', url, accessToken);
  }

  /**
   * Get brand template dataset
   */
  async getBrandTemplateDataset(accessToken, templateId) {
    const url = this.config.endpoints.getBrandTemplateDataset.replace(':brand_template_id', templateId);
    return this.makeApiRequest('GET', url, accessToken);
  }

  /**
   * Create autofill job
   */
  async createAutofill(accessToken, autofillData) {
    return this.makeApiRequest('POST', this.config.endpoints.createAutofill, accessToken, autofillData);
  }

  /**
   * Get autofill job status
   */
  async getAutofillJob(accessToken, jobId) {
    const url = this.config.endpoints.getAutofillJob.replace(':autofill_job_id', jobId);
    return this.makeApiRequest('GET', url, accessToken);
  }

  /**
   * Create export job
   */
  async createExport(accessToken, exportData) {
    return this.makeApiRequest('POST', this.config.endpoints.createExport, accessToken, exportData);
  }

  /**
   * Get export job status
   */
  async getExportJob(accessToken, exportId) {
    const url = this.config.endpoints.getExportJob.replace(':export_id', exportId);
    return this.makeApiRequest('GET', url, accessToken);
  }

  /**
   * List folders
   */
  async listFolders(accessToken) {
    return this.makeApiRequest('GET', this.config.endpoints.listFolders, accessToken);
  }

  /**
   * Get folder details
   */
  async getFolder(accessToken, folderId) {
    const url = this.config.endpoints.getFolder.replace(':folder_id', folderId);
    return this.makeApiRequest('GET', url, accessToken);
  }

  /**
   * Make API request to Canva
   */
  async makeApiRequest(method, endpoint, accessToken, data = null) {
    try {
      const config = {
        method,
        url: `${this.config.baseUrl}${endpoint}`,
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
    } catch (error) {
      console.error('Canva API Error:', error.response?.data || error.message);
      throw {
        status: error.response?.status || 500,
        message: error.response?.data?.message || 'Canva API request failed',
        details: error.response?.data
      };
    }
  }

  /**
   * Generate code verifier for PKCE
   */
  generateCodeVerifier() {
    return crypto.randomBytes(32).toString('base64url');
  }

  /**
   * Generate code challenge from verifier
   */
  generateCodeChallenge(verifier) {
    return crypto
      .createHash('sha256')
      .update(verifier)
      .digest('base64url');
  }
}

module.exports = new CanvaService();
