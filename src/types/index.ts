import { Request } from 'express';
import { User } from '@prisma/client';

// ============================================
// AUTH TYPES
// ============================================

export interface AuthRequest extends Request {
  user?: User;
}

export interface JWTPayload {
  userId: string;
  email: string;
  role: string;
}

export interface TokenResponse {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

// ============================================
// BUDGET TYPES
// ============================================

export interface CreateBudgetInput {
  name: string;
  clientName?: string;
  clientEmail?: string;
  clientPhone?: string;
  projectDescription?: string;
  projectType?: string;
  items?: CreateBudgetItemInput[];
}

export interface CreateBudgetItemInput {
  description: string;
  quantity: number;
  unitPrice: number;
  unit?: string;
  category?: string;
  notes?: string;
}

export interface UpdateBudgetInput {
  name?: string;
  clientName?: string;
  clientEmail?: string;
  clientPhone?: string;
  projectDescription?: string;
  status?: string;
}

export interface BudgetCalculation {
  subtotal: number;
  taxAmount: number;
  total: number;
}

// ============================================
// CHAT TYPES
// ============================================

export interface ChatMessageInput {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export interface ChatContext {
  budgetId?: string;
  sessionId?: string;
  currentBudgetData?: any;
}

export interface ToolCall {
  name: string;
  arguments: Record<string, any>;
}

export interface ToolResult {
  success: boolean;
  data?: any;
  error?: string;
}

// ============================================
// FILE ANALYSIS TYPES
// ============================================

export interface CADFileAnalysis {
  filename: string;
  fileType: 'DXF' | 'STL' | 'STEP';
  dimensions?: {
    width: number;
    height: number;
    depth?: number;
    units: string;
  };
  complexity?: number;
  estimatedTime?: number;
  materialEstimate?: number;
  entities?: any[];
  warnings?: string[];
}

// ============================================
// PROVIDER TYPES
// ============================================

export interface ProviderSearchCriteria {
  service: string;
  location?: string;
  priceRange?: {
    min?: number;
    max?: number;
  };
  rating?: number;
}

export interface ProviderSuggestion {
  name: string;
  category: string;
  rating?: number;
  priceRange?: string;
  services?: string[];
  contact?: {
    email?: string;
    phone?: string;
    website?: string;
  };
}

// ============================================
// ERP INTEGRATION TYPES
// ============================================

export interface ERPExportData {
  budgetId: string;
  provider: 'holded' | 'quickbooks' | 'custom';
  format?: 'json' | 'xml' | 'pdf';
}

export interface HoldedInvoiceData {
  contactId?: string;
  contactName: string;
  contactEmail?: string;
  date: string;
  dueDate?: string;
  items: Array<{
    name: string;
    units: number;
    price: number;
    tax?: number;
  }>;
  notes?: string;
}

// ============================================
// API RESPONSE TYPES
// ============================================

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
  meta?: {
    page?: number;
    limit?: number;
    total?: number;
  };
}

export interface PaginationParams {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

// ============================================
// AGENT TYPES
// ============================================

export interface AgentContext {
  userId: string;
  budgetId?: string;
  sessionId?: string;
  conversationHistory: ChatMessageInput[];
}

export interface AgentToolDefinition {
  name: string;
  description: string;
  parameters: {
    type: 'object';
    properties: Record<string, any>;
    required: string[];
  };
  execute: (args: any, context: AgentContext) => Promise<ToolResult>;
}

export interface AgentResponse {
  message: string;
  toolCalls?: ToolCall[];
  toolResults?: ToolResult[];
  shouldContinue?: boolean;
}

// ============================================
// PRICING TYPES
// ============================================

export interface PricingEstimate {
  service: string;
  priceMin: number;
  priceAverage: number;
  priceMax: number;
  currency: string;
  factors: string[];
  recommendation?: string;
}

export interface MaterialPricing {
  material: string;
  pricePerUnit: number;
  unit: string;
  availability: 'high' | 'medium' | 'low';
  leadTime?: string;
}

// ============================================
// TEMPLATE TYPES
// ============================================

export interface ServiceTemplate {
  name: string;
  serviceType: string;
  pricingModel: 'per_unit' | 'per_hour' | 'per_minute' | 'per_gram' | 'fixed';
  basePrice: number;
  unit: string;
  materials?: string[];
  specifications?: Record<string, any>;
}

export const LASER_CUTTING_TEMPLATE: ServiceTemplate = {
  name: 'Corte Láser',
  serviceType: 'laser_cutting',
  pricingModel: 'per_minute',
  basePrice: 0.80,
  unit: 'min',
  materials: ['acero', 'madera', 'acrílico'],
};

export const PRINTING_3D_TEMPLATE: ServiceTemplate = {
  name: 'Impresión 3D',
  serviceType: '3d_printing',
  pricingModel: 'per_gram',
  basePrice: 0.50,
  unit: 'g',
  materials: ['PLA', 'ABS', 'PETG', 'TPU'],
};

export const CNC_MILLING_TEMPLATE: ServiceTemplate = {
  name: 'Fresado CNC',
  serviceType: 'cnc_milling',
  pricingModel: 'per_hour',
  basePrice: 45,
  unit: 'h',
  materials: ['aluminio', 'acero', 'plásticos'],
};
