import { z } from 'zod';
import { tool } from 'ai';
import { prisma } from '../../database/client';
import { BudgetService } from '../../services/budget.service';
import { logger } from '../../utils/logger';

/**
 * Tool: Add item to budget
 */
export const addBudgetItemTool = tool({
  description: 'Add a new item to a budget with description, quantity, and unit price',
  parameters: z.object({
    budgetId: z.string().describe('The ID of the budget to add the item to'),
    description: z.string().describe('Description of the budget item or service'),
    quantity: z.number().positive().describe('Quantity of the item'),
    unitPrice: z.number().nonnegative().describe('Unit price in euros'),
    unit: z.string().optional().describe('Unit of measurement (e.g., hours, pieces, kg)'),
    category: z.string().optional().describe('Category of the item'),
  }),
  execute: async ({ budgetId, description, quantity, unitPrice, unit, category }) => {
    try {
      const budget = await BudgetService.addItem(budgetId, {
        description,
        quantity,
        unitPrice,
        unit,
        category,
      });

      if (!budget) {
        return {
          success: false,
          error: 'Budget not found',
        };
      }

      return {
        success: true,
        data: {
          budgetId: budget.id,
          itemAdded: {
            description,
            quantity,
            unitPrice,
            subtotal: quantity * unitPrice,
          },
          newTotal: budget.total,
        },
        message: `Added "${description}" to budget. New total: €${budget.total.toFixed(2)}`,
      };
    } catch (error: any) {
      logger.error('Error adding budget item:', error);
      return {
        success: false,
        error: error.message,
      };
    }
  },
});

/**
 * Tool: Update budget details
 */
export const updateBudgetTool = tool({
  description: 'Update budget information such as client name, description, or project details',
  parameters: z.object({
    budgetId: z.string().describe('The ID of the budget to update'),
    clientName: z.string().optional().describe('Client name'),
    clientEmail: z.string().email().optional().describe('Client email'),
    projectDescription: z.string().optional().describe('Description of the project'),
    projectType: z.string().optional().describe('Type of project (e.g., laser cutting, 3D printing)'),
  }),
  execute: async ({ budgetId, ...updates }) => {
    try {
      const budget = await BudgetService.update(budgetId, updates);

      if (!budget) {
        return {
          success: false,
          error: 'Budget not found',
        };
      }

      return {
        success: true,
        data: budget,
        message: 'Budget updated successfully',
      };
    } catch (error: any) {
      logger.error('Error updating budget:', error);
      return {
        success: false,
        error: error.message,
      };
    }
  },
});

/**
 * Tool: Get budget details
 */
export const getBudgetTool = tool({
  description: 'Get current budget details including all items and totals',
  parameters: z.object({
    budgetId: z.string().describe('The ID of the budget to retrieve'),
  }),
  execute: async ({ budgetId }) => {
    try {
      const budget = await prisma.budget.findUnique({
        where: { id: budgetId },
        include: {
          items: {
            orderBy: { position: 'asc' },
          },
        },
      });

      if (!budget) {
        return {
          success: false,
          error: 'Budget not found',
        };
      }

      return {
        success: true,
        data: {
          id: budget.id,
          name: budget.name,
          client: budget.clientName,
          projectDescription: budget.projectDescription,
          items: budget.items.map((item) => ({
            description: item.description,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            subtotal: item.subtotal,
          })),
          subtotal: budget.subtotal,
          tax: budget.taxAmount,
          total: budget.total,
          currency: budget.currency,
        },
      };
    } catch (error: any) {
      logger.error('Error getting budget:', error);
      return {
        success: false,
        error: error.message,
      };
    }
  },
});

/**
 * Tool: Remove item from budget
 */
export const removeBudgetItemTool = tool({
  description: 'Remove an item from a budget',
  parameters: z.object({
    budgetId: z.string().describe('The ID of the budget'),
    itemId: z.string().describe('The ID of the item to remove'),
  }),
  execute: async ({ budgetId, itemId }) => {
    try {
      const budget = await BudgetService.removeItem(budgetId, itemId);

      if (!budget) {
        return {
          success: false,
          error: 'Budget or item not found',
        };
      }

      return {
        success: true,
        data: {
          budgetId: budget.id,
          newTotal: budget.total,
        },
        message: `Item removed. New total: €${budget.total.toFixed(2)}`,
      };
    } catch (error: any) {
      logger.error('Error removing budget item:', error);
      return {
        success: false,
        error: error.message,
      };
    }
  },
});

/**
 * Tool: Calculate custom pricing
 */
export const calculatePricingTool = tool({
  description: 'Calculate pricing for a service based on parameters like time, material, complexity',
  parameters: z.object({
    serviceType: z.enum(['laser_cutting', '3d_printing', 'cnc_milling', 'custom']).describe('Type of service'),
    quantity: z.number().positive().describe('Quantity or amount'),
    material: z.string().optional().describe('Material to be used'),
    complexity: z.enum(['low', 'medium', 'high']).optional().describe('Complexity level'),
  }),
  execute: async ({ serviceType, quantity, material, complexity }) => {
    // Base pricing per service type
    const basePrices: Record<string, number> = {
      laser_cutting: 0.80, // €/min
      '3d_printing': 0.50, // €/g
      cnc_milling: 45, // €/h
      custom: 30, // €/h
    };

    const basePrice = basePrices[serviceType] || 30;

    // Complexity multiplier
    const complexityMultipliers = {
      low: 1,
      medium: 1.3,
      high: 1.6,
    };
    const multiplier = complexity ? complexityMultipliers[complexity] : 1;

    const estimatedPrice = basePrice * quantity * multiplier;

    return {
      success: true,
      data: {
        serviceType,
        quantity,
        material,
        basePrice,
        complexity,
        multiplier,
        estimatedPrice: Math.round(estimatedPrice * 100) / 100,
        currency: 'EUR',
      },
      message: `Estimated price: €${estimatedPrice.toFixed(2)}`,
    };
  },
});
