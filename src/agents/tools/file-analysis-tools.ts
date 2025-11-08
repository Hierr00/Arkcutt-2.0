import { z } from 'zod';
import { tool } from 'ai';
import { FileAnalysisService } from '../../processors/file-analysis.service';
import { logger } from '../../utils/logger';

/**
 * Tool: Analyze CAD file
 */
export const analyzeCADFileTool = tool({
  description: 'Analyze a CAD file (DXF, STL, STEP) to extract dimensions, complexity, and cost estimates',
  parameters: z.object({
    fileId: z.string().describe('The ID of the uploaded file to analyze'),
    serviceType: z.enum(['laser_cutting', '3d_printing', 'cnc_milling']).describe('Type of service requested'),
    material: z.string().optional().describe('Material to be used'),
  }),
  execute: async ({ fileId, serviceType, material }) => {
    try {
      const analysis = await FileAnalysisService.analyzeFile(fileId, serviceType, material);

      return {
        success: true,
        data: analysis,
        message: `File analyzed successfully. Estimated time: ${analysis.estimatedTime} minutes`,
      };
    } catch (error: any) {
      logger.error('Error analyzing CAD file:', error);
      return {
        success: false,
        error: error.message,
      };
    }
  },
});

/**
 * Tool: Get file details
 */
export const getFileDetailsTool = tool({
  description: 'Get details about an uploaded file including type, size, and analysis results',
  parameters: z.object({
    fileId: z.string().describe('The ID of the file'),
  }),
  execute: async ({ fileId }) => {
    try {
      const file = await FileAnalysisService.getFileDetails(fileId);

      if (!file) {
        return {
          success: false,
          error: 'File not found',
        };
      }

      return {
        success: true,
        data: file,
      };
    } catch (error: any) {
      logger.error('Error getting file details:', error);
      return {
        success: false,
        error: error.message,
      };
    }
  },
});
