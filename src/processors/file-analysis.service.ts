import { prisma } from '../database/client';
import { CADFileAnalysis } from '../types';
import { logger } from '../utils/logger';

export class FileAnalysisService {
  /**
   * Analyze CAD file and estimate costs
   */
  static async analyzeFile(
    fileId: string,
    serviceType: string,
    material?: string
  ): Promise<CADFileAnalysis> {
    const file = await prisma.budgetFile.findUnique({
      where: { id: fileId },
    });

    if (!file) {
      throw new Error('File not found');
    }

    // This is a simplified analysis
    // In production, you would use actual CAD parsing libraries
    const analysis = await this.performAnalysis(file, serviceType, material);

    // Save analysis data
    await prisma.budgetFile.update({
      where: { id: fileId },
      data: {
        analysisData: analysis as any,
      },
    });

    return analysis;
  }

  /**
   * Perform actual file analysis
   */
  private static async performAnalysis(
    file: any,
    serviceType: string,
    material?: string
  ): Promise<CADFileAnalysis> {
    const fileType = this.getFileType(file.filename);

    // Simplified analysis - in production, parse actual CAD files
    const analysis: CADFileAnalysis = {
      filename: file.originalName,
      fileType,
      dimensions: {
        width: 100,
        height: 100,
        depth: 10,
        units: 'mm',
      },
      complexity: 3,
      warnings: [],
    };

    // Estimate time and cost based on service type
    switch (serviceType) {
      case 'laser_cutting':
        analysis.estimatedTime = this.estimateLaserTime(analysis.dimensions!, analysis.complexity);
        analysis.materialEstimate = this.estimateMaterialArea(analysis.dimensions!);
        break;

      case '3d_printing':
        analysis.estimatedTime = this.estimate3DPrintTime(analysis.dimensions!, analysis.complexity);
        analysis.materialEstimate = this.estimateMaterialWeight(analysis.dimensions!, material);
        break;

      case 'cnc_milling':
        analysis.estimatedTime = this.estimateCNCTime(analysis.dimensions!, analysis.complexity);
        analysis.materialEstimate = this.estimateMaterialVolume(analysis.dimensions!);
        break;
    }

    return analysis;
  }

  /**
   * Get file type from filename
   */
  private static getFileType(filename: string): 'DXF' | 'STL' | 'STEP' {
    const ext = filename.split('.').pop()?.toUpperCase();
    if (ext === 'DXF') return 'DXF';
    if (ext === 'STL') return 'STL';
    if (ext === 'STEP' || ext === 'STP') return 'STEP';
    return 'DXF'; // default
  }

  /**
   * Estimate laser cutting time (minutes)
   */
  private static estimateLaserTime(
    dimensions: { width: number; height: number; units: string },
    complexity: number
  ): number {
    const perimeter = 2 * (dimensions.width + dimensions.height);
    const baseTime = perimeter / 100; // 100mm per minute
    const complexityFactor = 1 + (complexity / 10);
    return Math.round(baseTime * complexityFactor * 10) / 10;
  }

  /**
   * Estimate 3D printing time (minutes)
   */
  private static estimate3DPrintTime(
    dimensions: { width: number; height: number; depth?: number; units: string },
    complexity: number
  ): number {
    const depth = dimensions.depth || 10;
    const volume = dimensions.width * dimensions.height * depth;
    const layerHeight = 0.2; // mm
    const layers = depth / layerHeight;
    const timePerLayer = 1; // minutes
    return Math.round(layers * timePerLayer);
  }

  /**
   * Estimate CNC milling time (hours)
   */
  private static estimateCNCTime(
    dimensions: { width: number; height: number; depth?: number; units: string },
    complexity: number
  ): number {
    const volume = dimensions.width * dimensions.height * (dimensions.depth || 10);
    const removalRate = 1000; // mm³/min
    const timeMinutes = volume / removalRate;
    const complexityFactor = 1 + (complexity / 5);
    return Math.round(timeMinutes * complexityFactor / 60 * 10) / 10;
  }

  /**
   * Estimate material area (mm²)
   */
  private static estimateMaterialArea(
    dimensions: { width: number; height: number; units: string }
  ): number {
    return dimensions.width * dimensions.height;
  }

  /**
   * Estimate material weight (grams)
   */
  private static estimateMaterialWeight(
    dimensions: { width: number; height: number; depth?: number; units: string },
    material?: string
  ): number {
    const volume = dimensions.width * dimensions.height * (dimensions.depth || 10);
    const density = this.getMaterialDensity(material || 'PLA');
    return Math.round(volume * density / 1000); // Convert to grams
  }

  /**
   * Estimate material volume (mm³)
   */
  private static estimateMaterialVolume(
    dimensions: { width: number; height: number; depth?: number; units: string }
  ): number {
    return dimensions.width * dimensions.height * (dimensions.depth || 10);
  }

  /**
   * Get material density (g/cm³)
   */
  private static getMaterialDensity(material: string): number {
    const densities: Record<string, number> = {
      PLA: 1.24,
      ABS: 1.04,
      PETG: 1.27,
      TPU: 1.21,
    };
    return densities[material.toUpperCase()] || 1.2;
  }

  /**
   * Get file details
   */
  static async getFileDetails(fileId: string) {
    return prisma.budgetFile.findUnique({
      where: { id: fileId },
    });
  }
}
