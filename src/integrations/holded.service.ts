import { config } from '../utils/config';
import { prisma } from '../database/client';
import { logger } from '../utils/logger';
import { HoldedInvoiceData } from '../types';

export class HoldedService {
  private static readonly API_URL = config.erp.holded.apiUrl;
  private static readonly API_KEY = config.erp.holded.apiKey;

  /**
   * Export budget to Holded
   */
  static async exportBudget(
    budgetId: string,
    type: 'invoice' | 'quote',
    contactId?: string
  ) {
    const budget = await prisma.budget.findUnique({
      where: { id: budgetId },
      include: {
        items: true,
      },
    });

    if (!budget) {
      throw new Error('Budget not found');
    }

    // Prepare Holded invoice data
    const invoiceData: HoldedInvoiceData = {
      contactId,
      contactName: budget.clientName || 'Cliente',
      contactEmail: budget.clientEmail,
      date: new Date().toISOString().split('T')[0],
      items: budget.items.map((item) => ({
        name: item.description,
        units: item.quantity,
        price: item.unitPrice,
        tax: budget.taxRate * 100,
      })),
      notes: budget.projectDescription,
    };

    try {
      // Call Holded API
      const response = await this.callHoldedAPI(
        type === 'invoice' ? '/invoices' : '/estimates',
        'POST',
        invoiceData
      );

      logger.info(`Budget ${budgetId} exported to Holded as ${type}`, response);

      return {
        success: true,
        holdedId: response.id,
        type,
        url: response.url,
      };
    } catch (error: any) {
      logger.error('Error exporting to Holded:', error);
      throw new Error(`Failed to export to Holded: ${error.message}`);
    }
  }

  /**
   * Sync budget with Holded
   */
  static async syncBudget(budgetId: string) {
    // Check if budget was already exported
    const budget = await prisma.budget.findUnique({
      where: { id: budgetId },
    });

    if (!budget) {
      throw new Error('Budget not found');
    }

    // This would sync any updates back to Holded
    // Implementation depends on Holded API specifics

    return {
      success: true,
      synced: true,
    };
  }

  /**
   * Get Holded contacts
   */
  static async getContacts(search?: string) {
    try {
      const params = search ? `?search=${encodeURIComponent(search)}` : '';
      const response = await this.callHoldedAPI(`/contacts${params}`, 'GET');

      return response;
    } catch (error: any) {
      logger.error('Error fetching Holded contacts:', error);
      throw new Error(`Failed to fetch contacts: ${error.message}`);
    }
  }

  /**
   * Create Holded contact
   */
  static async createContact(data: {
    name: string;
    email?: string;
    phone?: string;
  }) {
    try {
      const response = await this.callHoldedAPI('/contacts', 'POST', data);

      return response;
    } catch (error: any) {
      logger.error('Error creating Holded contact:', error);
      throw new Error(`Failed to create contact: ${error.message}`);
    }
  }

  /**
   * Call Holded API
   */
  private static async callHoldedAPI(
    endpoint: string,
    method: 'GET' | 'POST' | 'PUT' | 'DELETE',
    data?: any
  ): Promise<any> {
    if (!this.API_KEY) {
      throw new Error('Holded API key not configured');
    }

    const url = `${this.API_URL}${endpoint}`;

    const options: RequestInit = {
      method,
      headers: {
        'Key': this.API_KEY,
        'Content-Type': 'application/json',
      },
    };

    if (data && (method === 'POST' || method === 'PUT')) {
      options.body = JSON.stringify(data);
    }

    const response = await fetch(url, options);

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Holded API error: ${response.status} - ${error}`);
    }

    return response.json();
  }

  /**
   * Test Holded connection
   */
  static async testConnection(): Promise<boolean> {
    try {
      await this.callHoldedAPI('/contacts?limit=1', 'GET');
      return true;
    } catch (error) {
      logger.error('Holded connection test failed:', error);
      return false;
    }
  }
}
