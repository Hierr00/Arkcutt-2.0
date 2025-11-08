import { prisma } from '../database/client';
import { ProviderSearchCriteria } from '../types';

export class ProviderService {
  /**
   * Search providers
   */
  static async search(criteria: ProviderSearchCriteria) {
    const where: any = {
      isActive: true,
    };

    // Filter by service/category
    if (criteria.service || criteria.category) {
      where.OR = [];

      if (criteria.service) {
        where.OR.push(
          { category: { contains: criteria.service, mode: 'insensitive' } },
          { description: { contains: criteria.service, mode: 'insensitive' } }
        );
      }

      if (criteria.category) {
        where.OR.push(
          { category: { equals: criteria.category, mode: 'insensitive' } }
        );
      }
    }

    // Filter by rating
    if (criteria.rating) {
      where.rating = {
        gte: criteria.rating,
      };
    }

    const providers = await prisma.provider.findMany({
      where,
      orderBy: [
        { rating: 'desc' },
        { reviewCount: 'desc' },
      ],
      take: 20,
    });

    return providers;
  }

  /**
   * Get provider by ID
   */
  static async getById(providerId: string) {
    return prisma.provider.findUnique({
      where: { id: providerId },
    });
  }

  /**
   * Get AI-powered recommendations
   */
  static async getRecommendations(
    projectType: string,
    requirements: string,
    budget?: number
  ) {
    // This would use AI to analyze requirements and suggest providers
    // For now, return relevant providers
    const providers = await this.search({
      service: projectType,
    });

    return providers.slice(0, 5).map((p) => ({
      name: p.name,
      category: p.category,
      rating: p.rating,
      priceRange: p.priceRange,
      reason: `Especializado en ${p.category}`,
      contact: {
        email: p.email,
        phone: p.phone,
        website: p.website,
      },
    }));
  }

  /**
   * Create provider
   */
  static async create(data: {
    name: string;
    category: string;
    description?: string;
    email?: string;
    phone?: string;
    website?: string;
    services?: any;
  }) {
    return prisma.provider.create({
      data,
    });
  }

  /**
   * Update provider
   */
  static async update(providerId: string, data: any) {
    return prisma.provider.update({
      where: { id: providerId },
      data,
    });
  }
}
