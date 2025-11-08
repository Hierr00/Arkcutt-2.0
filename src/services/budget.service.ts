import { nanoid } from 'nanoid';
import { prisma } from '../database/client';
import { config } from '../utils/config';
import { CreateBudgetInput, CreateBudgetItemInput, UpdateBudgetInput, BudgetCalculation } from '../types';

export class BudgetService {
  /**
   * Generate unique budget number
   */
  private static async generateBudgetNumber(): Promise<string> {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');

    // Count budgets from this month
    const count = await prisma.budget.count({
      where: {
        createdAt: {
          gte: new Date(year, date.getMonth(), 1),
        },
      },
    });

    return `PRE-${year}${month}-${String(count + 1).padStart(4, '0')}`;
  }

  /**
   * Calculate budget totals
   */
  private static calculateTotals(
    items: Array<{ quantity: number; unitPrice: number; discount?: number }>,
    taxRate: number = config.budget.defaultTaxRate
  ): BudgetCalculation {
    const subtotal = items.reduce((sum, item) => {
      const itemSubtotal = item.quantity * item.unitPrice;
      const discount = item.discount || 0;
      return sum + (itemSubtotal * (1 - discount / 100));
    }, 0);

    const taxAmount = subtotal * taxRate;
    const total = subtotal + taxAmount;

    return {
      subtotal: Math.round(subtotal * 100) / 100,
      taxAmount: Math.round(taxAmount * 100) / 100,
      total: Math.round(total * 100) / 100,
    };
  }

  /**
   * Create new budget
   */
  static async create(userId: string, data: CreateBudgetInput) {
    const budgetNumber = await this.generateBudgetNumber();

    // Calculate validity date
    const validUntil = new Date();
    validUntil.setDate(validUntil.getDate() + config.budget.defaultValidityDays);

    // Create budget with items
    const budget = await prisma.budget.create({
      data: {
        budgetNumber,
        name: data.name,
        userId,
        clientName: data.clientName,
        clientEmail: data.clientEmail,
        clientPhone: data.clientPhone,
        projectDescription: data.projectDescription,
        projectType: data.projectType,
        validUntil,
        subtotal: 0,
        taxAmount: 0,
        total: 0,
      },
    });

    // Add items if provided
    if (data.items && data.items.length > 0) {
      for (const item of data.items) {
        await this.addItem(budget.id, item);
      }

      // Recalculate totals
      return this.recalculateTotals(budget.id);
    }

    return budget;
  }

  /**
   * Get budget by ID
   */
  static async getById(budgetId: string) {
    return prisma.budget.findUnique({
      where: { id: budgetId },
      include: {
        items: {
          orderBy: { position: 'asc' },
        },
        files: true,
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });
  }

  /**
   * Get all budgets for a user
   */
  static async getAll(userId: string, filters?: {
    status?: string;
    search?: string;
    page?: number;
    limit?: number;
  }) {
    const page = filters?.page || 1;
    const limit = filters?.limit || 20;
    const skip = (page - 1) * limit;

    const where: any = { userId };

    if (filters?.status) {
      where.status = filters.status;
    }

    if (filters?.search) {
      where.OR = [
        { name: { contains: filters.search, mode: 'insensitive' } },
        { clientName: { contains: filters.search, mode: 'insensitive' } },
        { budgetNumber: { contains: filters.search, mode: 'insensitive' } },
      ];
    }

    const [budgets, total] = await Promise.all([
      prisma.budget.findMany({
        where,
        include: {
          items: true,
          _count: {
            select: { items: true },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.budget.count({ where }),
    ]);

    return {
      budgets,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Update budget
   */
  static async update(budgetId: string, data: UpdateBudgetInput) {
    return prisma.budget.update({
      where: { id: budgetId },
      data,
      include: {
        items: true,
      },
    });
  }

  /**
   * Delete budget
   */
  static async delete(budgetId: string) {
    return prisma.budget.delete({
      where: { id: budgetId },
    });
  }

  /**
   * Add item to budget
   */
  static async addItem(budgetId: string, item: CreateBudgetItemInput) {
    // Get current items count for position
    const itemsCount = await prisma.budgetItem.count({
      where: { budgetId },
    });

    const subtotal = item.quantity * item.unitPrice;

    await prisma.budgetItem.create({
      data: {
        budgetId,
        description: item.description,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        unit: item.unit || 'unidad',
        category: item.category,
        notes: item.notes,
        subtotal,
        position: itemsCount,
      },
    });

    return this.recalculateTotals(budgetId);
  }

  /**
   * Update item
   */
  static async updateItem(
    itemId: string,
    data: Partial<CreateBudgetItemInput>
  ) {
    const item = await prisma.budgetItem.findUnique({
      where: { id: itemId },
    });

    if (!item) {
      throw new Error('Item not found');
    }

    const quantity = data.quantity ?? item.quantity;
    const unitPrice = data.unitPrice ?? item.unitPrice;
    const subtotal = quantity * unitPrice;

    await prisma.budgetItem.update({
      where: { id: itemId },
      data: {
        ...data,
        subtotal,
      },
    });

    return this.recalculateTotals(item.budgetId);
  }

  /**
   * Remove item
   */
  static async removeItem(budgetId: string, itemId: string) {
    await prisma.budgetItem.delete({
      where: { id: itemId },
    });

    return this.recalculateTotals(budgetId);
  }

  /**
   * Recalculate budget totals
   */
  private static async recalculateTotals(budgetId: string) {
    const budget = await prisma.budget.findUnique({
      where: { id: budgetId },
      include: { items: true },
    });

    if (!budget) {
      throw new Error('Budget not found');
    }

    const totals = this.calculateTotals(budget.items, budget.taxRate);

    return prisma.budget.update({
      where: { id: budgetId },
      data: {
        subtotal: totals.subtotal,
        taxAmount: totals.taxAmount,
        total: totals.total,
      },
      include: {
        items: true,
      },
    });
  }

  /**
   * Update budget status
   */
  static async updateStatus(budgetId: string, status: string) {
    const updateData: any = { status };

    if (status === 'SENT' && !updateData.sentAt) {
      updateData.sentAt = new Date();
    }

    if (status === 'APPROVED' && !updateData.approvedAt) {
      updateData.approvedAt = new Date();
    }

    return prisma.budget.update({
      where: { id: budgetId },
      data: updateData,
      include: {
        items: true,
      },
    });
  }

  /**
   * Duplicate budget
   */
  static async duplicate(userId: string, budgetId: string) {
    const original = await this.getById(budgetId);

    if (!original) {
      throw new Error('Budget not found');
    }

    const budgetNumber = await this.generateBudgetNumber();

    // Create new budget
    const duplicate = await prisma.budget.create({
      data: {
        budgetNumber,
        name: `${original.name} (Copia)`,
        userId,
        clientName: original.clientName,
        clientEmail: original.clientEmail,
        clientPhone: original.clientPhone,
        projectDescription: original.projectDescription,
        projectType: original.projectType,
        taxRate: original.taxRate,
        validUntil: new Date(Date.now() + config.budget.defaultValidityDays * 24 * 60 * 60 * 1000),
        subtotal: 0,
        taxAmount: 0,
        total: 0,
      },
    });

    // Copy items
    for (const item of original.items) {
      await prisma.budgetItem.create({
        data: {
          budgetId: duplicate.id,
          description: item.description,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          unit: item.unit,
          category: item.category,
          notes: item.notes,
          subtotal: item.subtotal,
          position: item.position,
        },
      });
    }

    return this.recalculateTotals(duplicate.id);
  }
}
