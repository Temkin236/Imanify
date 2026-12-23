/**
 * Configuration Utility
 * Manages and validates environment variables
 */

interface Config {
  // Server
  port: number;
  nodeEnv: 'development' | 'production' | 'test';
  logLevel: 'debug' | 'info' | 'warn' | 'error';

  // CORS
  corsOrigin: string[];
  trustProxyHops: number;

  // API
  alquranApiTimeout: number;
  apiCacheTtlHours: number;

  // AI Providers (Cloud-based, optimized for Ethiopia)
  openrouterApiKey?: string;
  openrouterModel?: string;
  groqApiKey?: string;
  groqModel?: string;
  geminiApiKey?: string;
  geminiModel?: string;

  // Rate Limiting
  rateLimitWindowMs: number;
  rateLimitMaxRequests: number;

  // Database (for future use)
  db?: {
    host: string;
    port: number;
    name: string;
    user: string;
    password: string;
  };

  // Supabase PostgreSQL
  supabaseUrl?: string;
  supabaseAnonKey?: string;
  supabaseServiceRoleKey?: string;

  // Logging
  logFilePath: string;
}

class ConfigManager {
  private static instance: ConfigManager;
  private config: Config;

  private constructor() {
    this.config = this.loadConfig();
    this.validateConfig();
  }

  static getInstance(): ConfigManager {
    if (!ConfigManager.instance) {
      ConfigManager.instance = new ConfigManager();
    }
    return ConfigManager.instance;
  }

  private loadConfig(): Config {
    const corsOrigin = (process.env.CORS_ORIGIN || 'http://localhost:3000,http://localhost:5173')
      .split(',')
      .map(url => url.trim());

    return {
      port: parseInt(process.env.PORT || '3000', 10),
      nodeEnv: (process.env.NODE_ENV || 'development') as 'development' | 'production' | 'test',
      logLevel: (process.env.LOG_LEVEL || 'info') as 'debug' | 'info' | 'warn' | 'error',
      corsOrigin,
      trustProxyHops: parseInt(process.env.TRUST_PROXY_HOPS || '1', 10),
      alquranApiTimeout: parseInt(process.env.ALQURAN_API_TIMEOUT || '5000', 10),
      apiCacheTtlHours: parseInt(process.env.API_CACHE_TTL_HOURS || '24', 10),
      openrouterApiKey: process.env.OPENROUTER_API_KEY,
      openrouterModel: process.env.OPENROUTER_MODEL || 'meta-llama/llama-3.3-70b-instruct:free',
      groqApiKey: process.env.GROQ_API_KEY,
      groqModel: process.env.GROQ_MODEL || 'openai/gpt-oss-120b',
      geminiApiKey: process.env.GEMINI_API_KEY,
      geminiModel: process.env.GEMINI_MODEL || 'gemini-3.8-flash',
      rateLimitWindowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000', 10),
      rateLimitMaxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '1000', 10),
      logFilePath: process.env.LOG_FILE_PATH || './logs/server.log',
      supabaseUrl: process.env.SUPABASE_URL,
      supabaseAnonKey: process.env.SUPABASE_ANON_KEY,
      supabaseServiceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY,
      db: process.env.DB_HOST ? {
        host: process.env.DB_HOST,
        port: parseInt(process.env.DB_PORT || '5432', 10),
        name: process.env.DB_NAME || 'imanify',
        user: process.env.DB_USER || 'postgres',
        password: process.env.DB_PASSWORD || '',
      } : undefined,
    };
  }

  private validateConfig(): void {
    if (this.config.port < 1 || this.config.port > 65535) {
      throw new Error('Invalid PORT: must be between 1 and 65535');
    }

    if (this.config.corsOrigin.length === 0) {
      throw new Error('CORS_ORIGIN must be configured');
    }

    if (this.config.alquranApiTimeout < 1000 || this.config.alquranApiTimeout > 30000) {
      throw new Error('ALQURAN_API_TIMEOUT should be between 1000 and 30000 ms');
    }

    if (this.config.apiCacheTtlHours < 1 || this.config.apiCacheTtlHours > 168) {
      throw new Error('API_CACHE_TTL_HOURS should be between 1 and 168 hours');
    }

    if (!(this.config.trustProxyHops >= 0 && this.config.trustProxyHops <= 10)) {
      throw new Error('TRUST_PROXY_HOPS must be between 0 and 10');
    }

    if (!(this.config.rateLimitWindowMs > 0) || !(this.config.rateLimitMaxRequests > 0)) {
      throw new Error('RATE_LIMIT_WINDOW_MS and RATE_LIMIT_MAX_REQUESTS must be positive numbers');
    }

    if (!['development', 'production', 'test'].includes(this.config.nodeEnv)) {
      throw new Error('NODE_ENV must be development, production, or test');
    }
  }

  getConfig(): Config {
    return this.config;
  }

  get(key: keyof Config): any {
    return this.config[key];
  }

  isDevelopment(): boolean {
    return this.config.nodeEnv === 'development';
  }

  isProduction(): boolean {
    return this.config.nodeEnv === 'production';
  }

  isTest(): boolean {
    return this.config.nodeEnv === 'test';
  }
}

export default ConfigManager.getInstance();
