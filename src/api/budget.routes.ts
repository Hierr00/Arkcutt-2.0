import { Router } from 'express';
import { body, param, query, validationResult } from 'express-validator';
import { authenticate } from '../auth/middleware';
import { BudgetService } from '../services/budget.service';
import { AuthRequest, ApiResponse } from '../types';
import { logger } from '../utils/logger';

const router = Router();

// All routes require authentication
router.use(authenticate);

/**
 * GET /api/budgets
 * Get all budgets for authenticated user
 */
router.get('/', async (req: AuthRequest, res) => {
  try {
    const { status, search, page, limit } = req.query;

    const result = await BudgetService.getAll(req.user!.id, {
      status: status as string,
      search: search as string,
      page: page ? parseInt(page as string) : undefined,
      limit: limit ? parseInt(limit as string) : undefined,
    });

    const response: ApiResponse = {
      success: true,
      data: result.budgets,
      meta: result.pagination,
    };

    res.json(response);
  } catch (error: any) {
    logger.error('Get budgets error:', error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

/**
 * GET /api/budgets/:id
 * Get budget by ID
 */
router.get('/:id', async (req: AuthRequest, res) => {
  try {
    const budget = await BudgetService.getById(req.params.id);

    if (!budget) {
      return res.status(404).json({
        success: false,
        error: 'Budget not found',
      });
    }

    // Check if user owns the budget
    if (budget.userId !== req.user!.id) {
      return res.status(403).json({
        success: false,
        error: 'Access denied',
      });
    }

    const response: ApiResponse = {
      success: true,
      data: budget,
    };

    res.json(response);
  } catch (error: any) {
    logger.error('Get budget error:', error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

/**
 * POST /api/budgets
 * Create new budget
 */
router.post(
  '/',
  [
    body('name').notEmpty().withMessage('Budget name is required'),
    body('clientName').optional().isString(),
    body('clientEmail').optional().isEmail(),
    body('projectDescription').optional().isString(),
    body('items').optional().isArray(),
  ],
  async (req: AuthRequest, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: errors.array()[0].msg,
      });
    }

    try {
      const budget = await BudgetService.create(req.user!.id, req.body);

      const response: ApiResponse = {
        success: true,
        data: budget,
        message: 'Budget created successfully',
      };

      res.status(201).json(response);
    } catch (error: any) {
      logger.error('Create budget error:', error);
      res.status(500).json({
        success: false,
        error: error.message,
      });
    }
  }
);

/**
 * PUT /api/budgets/:id
 * Update budget
 */
router.put('/:id', async (req: AuthRequest, res) => {
  try {
    const budget = await BudgetService.getById(req.params.id);

    if (!budget) {
      return res.status(404).json({
        success: false,
        error: 'Budget not found',
      });
    }

    if (budget.userId !== req.user!.id) {
      return res.status(403).json({
        success: false,
        error: 'Access denied',
      });
    }

    const updated = await BudgetService.update(req.params.id, req.body);

    const response: ApiResponse = {
      success: true,
      data: updated,
      message: 'Budget updated successfully',
    };

    res.json(response);
  } catch (error: any) {
    logger.error('Update budget error:', error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

/**
 * DELETE /api/budgets/:id
 * Delete budget
 */
router.delete('/:id', async (req: AuthRequest, res) => {
  try {
    const budget = await BudgetService.getById(req.params.id);

    if (!budget) {
      return res.status(404).json({
        success: false,
        error: 'Budget not found',
      });
    }

    if (budget.userId !== req.user!.id) {
      return res.status(403).json({
        success: false,
        error: 'Access denied',
      });
    }

    await BudgetService.delete(req.params.id);

    const response: ApiResponse = {
      success: true,
      message: 'Budget deleted successfully',
    };

    res.json(response);
  } catch (error: any) {
    logger.error('Delete budget error:', error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

/**
 * POST /api/budgets/:id/items
 * Add item to budget
 */
router.post(
  '/:id/items',
  [
    body('description').notEmpty().withMessage('Description is required'),
    body('quantity').isFloat({ gt: 0 }).withMessage('Quantity must be greater than 0'),
    body('unitPrice').isFloat({ gte: 0 }).withMessage('Unit price must be positive'),
  ],
  async (req: AuthRequest, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: errors.array()[0].msg,
      });
    }

    try {
      const budget = await BudgetService.getById(req.params.id);

      if (!budget || budget.userId !== req.user!.id) {
        return res.status(404).json({
          success: false,
          error: 'Budget not found',
        });
      }

      const updated = await BudgetService.addItem(req.params.id, req.body);

      const response: ApiResponse = {
        success: true,
        data: updated,
        message: 'Item added successfully',
      };

      res.json(response);
    } catch (error: any) {
      logger.error('Add item error:', error);
      res.status(500).json({
        success: false,
        error: error.message,
      });
    }
  }
);

/**
 * DELETE /api/budgets/:id/items/:itemId
 * Remove item from budget
 */
router.delete('/:id/items/:itemId', async (req: AuthRequest, res) => {
  try {
    const budget = await BudgetService.getById(req.params.id);

    if (!budget || budget.userId !== req.user!.id) {
      return res.status(404).json({
        success: false,
        error: 'Budget not found',
      });
    }

    const updated = await BudgetService.removeItem(req.params.id, req.params.itemId);

    const response: ApiResponse = {
      success: true,
      data: updated,
      message: 'Item removed successfully',
    };

    res.json(response);
  } catch (error: any) {
    logger.error('Remove item error:', error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

/**
 * POST /api/budgets/:id/duplicate
 * Duplicate budget
 */
router.post('/:id/duplicate', async (req: AuthRequest, res) => {
  try {
    const budget = await BudgetService.getById(req.params.id);

    if (!budget || budget.userId !== req.user!.id) {
      return res.status(404).json({
        success: false,
        error: 'Budget not found',
      });
    }

    const duplicate = await BudgetService.duplicate(req.user!.id, req.params.id);

    const response: ApiResponse = {
      success: true,
      data: duplicate,
      message: 'Budget duplicated successfully',
    };

    res.status(201).json(response);
  } catch (error: any) {
    logger.error('Duplicate budget error:', error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

export default router;
