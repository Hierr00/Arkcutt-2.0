import { z } from 'zod';
import { tool } from 'ai';
import { HoldedService } from '../../integrations/holded.service';
import { logger } from '../../utils/logger';

/**
 * Tool: Export to Holded
 */
export const exportToHoldedTool = tool({
  description: 'Export a budget to Holded ERP as an invoice or quote',
  parameters: z.object({
    budgetId: z.string().describe('The ID of the budget to export'),
    type: z.enum(['invoice', 'quote']).describe('Type of document to create in Holded'),
    contactId: z.string().optional().describe('Holded contact ID if known'),
  }),
  execute: async ({ budgetId, type, contactId }) => {
    try {
      const result = await HoldedService.exportBudget(budgetId, type, contactId);

      return {
        success: true,
        data: result,
        message: `Budget exported to Holded as ${type} successfully`,
      };
    } catch (error: any) {
      logger.error('Error exporting to Holded:', error);
      return {
        success: false,
        error: error.message,
      };
    }
  },
});

/**
 * Tool: Sync with ERP
 */
export const syncWithERPTool = tool({
  description: 'Synchronize budget data with connected ERP system',
  parameters: z.object({
    budgetId: z.string().describe('The ID of the budget to sync'),
    erpProvider: z.enum(['holded', 'quickbooks']).describe('ERP provider'),
  }),
  execute: async ({ budgetId, erpProvider }) => {
    try {
      let result;

      if (erpProvider === 'holded') {
        result = await HoldedService.syncBudget(budgetId);
      } else {
        return {
          success: false,
          error: 'ERP provider not supported yet',
        };
      }

      return {
        success: true,
        data: result,
        message: `Budget synced with ${erpProvider} successfully`,
      };
    } catch (error: any) {
      logger.error('Error syncing with ERP:', error);
      return {
        success: false,
        error: error.message,
      };
    }
  },
});
