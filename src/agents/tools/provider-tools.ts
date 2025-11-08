import { z } from 'zod';
import { tool } from 'ai';
import { ProviderService } from '../../services/provider.service';
import { logger } from '../../utils/logger';

/**
 * Tool: Search providers
 */
export const searchProvidersTool = tool({
  description: 'Search for external providers or suppliers based on service requirements',
  parameters: z.object({
    service: z.string().describe('Type of service or product needed'),
    category: z.string().optional().describe('Category of provider'),
    location: z.string().optional().describe('Geographic location preference'),
    minRating: z.number().min(0).max(5).optional().describe('Minimum rating required'),
  }),
  execute: async ({ service, category, location, minRating }) => {
    try {
      const providers = await ProviderService.search({
        service,
        category,
        location,
        rating: minRating,
      });

      return {
        success: true,
        data: {
          count: providers.length,
          providers: providers.map((p) => ({
            name: p.name,
            category: p.category,
            rating: p.rating,
            priceRange: p.priceRange,
            contact: {
              email: p.email,
              phone: p.phone,
              website: p.website,
            },
          })),
        },
        message: `Found ${providers.length} providers matching criteria`,
      };
    } catch (error: any) {
      logger.error('Error searching providers:', error);
      return {
        success: false,
        error: error.message,
      };
    }
  },
});

/**
 * Tool: Get provider recommendations
 */
export const getProviderRecommendationsTool = tool({
  description: 'Get AI-powered recommendations for providers based on project requirements',
  parameters: z.object({
    projectType: z.string().describe('Type of project'),
    requirements: z.string().describe('Specific requirements or needs'),
    budget: z.number().optional().describe('Budget constraint in euros'),
  }),
  execute: async ({ projectType, requirements, budget }) => {
    try {
      const recommendations = await ProviderService.getRecommendations(
        projectType,
        requirements,
        budget
      );

      return {
        success: true,
        data: recommendations,
        message: `Generated ${recommendations.length} provider recommendations`,
      };
    } catch (error: any) {
      logger.error('Error getting provider recommendations:', error);
      return {
        success: false,
        error: error.message,
      };
    }
  },
});
