import dotenv from 'dotenv';
import path from 'path';

dotenv.config();

export const config = {
  // Application
  nodeEnv: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT || '3000', 10),
  apiVersion: process.env.API_VERSION || 'v1',

  // Database
  databaseUrl: process.env.DATABASE_URL || '',

  // Redis
  redisUrl: process.env.REDIS_URL || 'redis://localhost:6379',

  // JWT
  jwt: {
    secret: process.env.JWT_SECRET || 'change-this-secret-in-production',
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
    refreshExpiresIn: process.env.REFRESH_TOKEN_EXPIRES_IN || '30d',
  },

  // AI Models
  ai: {
    openaiApiKey: process.env.OPENAI_API_KEY || '',
    anthropicApiKey: process.env.ANTHROPIC_API_KEY || '',
    provider: process.env.AI_MODEL_PROVIDER || 'openai',
    model: process.env.AI_MODEL || 'gpt-4o-mini',
    temperature: parseFloat(process.env.AI_TEMPERATURE || '0.7'),
    maxTokens: parseInt(process.env.AI_MAX_TOKENS || '4000', 10),
  },

  // File Upload
  upload: {
    maxFileSize: parseInt(process.env.MAX_FILE_SIZE || '10485760', 10), // 10MB
    uploadDir: process.env.UPLOAD_DIR || path.join(__dirname, '../../uploads'),
    allowedFileTypes: (process.env.ALLOWED_FILE_TYPES || '.dxf,.stl,.step,.stp,.pdf,.jpg,.jpeg,.png').split(','),
  },

  // Budget Settings
  budget: {
    defaultTaxRate: parseFloat(process.env.DEFAULT_TAX_RATE || '0.21'),
    defaultCurrency: process.env.DEFAULT_CURRENCY || 'EUR',
    defaultValidityDays: parseInt(process.env.DEFAULT_VALIDITY_DAYS || '30', 10),
  },

  // ERP Integrations
  erp: {
    holded: {
      apiKey: process.env.HOLDED_API_KEY || '',
      apiUrl: process.env.HOLDED_API_URL || 'https://api.holded.com/api',
    },
  },

  // CORS
  cors: {
    origin: (process.env.CORS_ORIGIN || 'http://localhost:5173').split(','),
    credentials: true,
  },

  // Rate Limiting
  rateLimit: {
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000', 10), // 15 minutes
    maxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100', 10),
  },

  // Production checks
  isProduction: process.env.NODE_ENV === 'production',
  isDevelopment: process.env.NODE_ENV === 'development',
} as const;

// Validate critical config
export function validateConfig() {
  const errors: string[] = [];

  if (!config.databaseUrl) {
    errors.push('DATABASE_URL is required');
  }

  if (!config.ai.openaiApiKey && !config.ai.anthropicApiKey) {
    errors.push('At least one AI API key (OPENAI_API_KEY or ANTHROPIC_API_KEY) is required');
  }

  if (config.isProduction && config.jwt.secret === 'change-this-secret-in-production') {
    errors.push('JWT_SECRET must be changed in production');
  }

  if (errors.length > 0) {
    throw new Error(`Configuration errors:\n${errors.join('\n')}`);
  }
}
