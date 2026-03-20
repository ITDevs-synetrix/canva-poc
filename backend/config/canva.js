require('dotenv').config();

module.exports = {
  // OAuth Configuration
  clientId: process.env.CANVA_CLIENT_ID,
  clientSecret: process.env.CANVA_CLIENT_SECRET,
  redirectUri: process.env.CANVA_REDIRECT_URI,

  // Canva API Endpoints
  baseUrl: 'https://api.canva.com/rest/v1',
  authUrl: 'https://www.canva.com/api/oauth/authorize',
  tokenUrl: 'https://api.canva.com/rest/v1/oauth/token',

  // OAuth Scopes
  scopes: [
    'design:meta:read',
    'design:content:read',
    'design:content:write',
    'asset:read',
    'asset:write',
    'brandtemplate:meta:read',
    'brandtemplate:content:read',
    'folder:read',
    'profile:read'
  ],

  // API Endpoints
  endpoints: {
    // User
    userProfile: '/users/me/profile',

    // Designs
    listDesigns: '/designs',
    getDesign: '/designs/:design_id',
    createDesign: '/designs',

    // Brand Templates
    listBrandTemplates: '/brand-templates',
    getBrandTemplate: '/brand-templates/:brand_template_id',
    getBrandTemplateDataset: '/brand-templates/:brand_template_id/dataset',

    // Autofill
    createAutofill: '/autofills',
    getAutofillJob: '/autofills/:autofill_job_id',

    // Export
    createExport: '/exports',
    getExportJob: '/exports/:export_id',

    // Assets
    uploadAsset: '/assets',
    getAsset: '/assets/:asset_id',

    // Folders
    listFolders: '/folders',
    getFolder: '/folders/:folder_id'
  }
};
