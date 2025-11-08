import { generateText, streamText } from 'ai';
import { openai } from '@ai-sdk/openai';
import { config } from '../utils/config';
import { logger } from '../utils/logger';
import {
  addBudgetItemTool,
  updateBudgetTool,
  getBudgetTool,
  removeBudgetItemTool,
  calculatePricingTool,
} from './tools/budget-tools';
import {
  analyzeCADFileTool,
  getFileDetailsTool,
} from './tools/file-analysis-tools';
import {
  searchProvidersTool,
  getProviderRecommendationsTool,
} from './tools/provider-tools';
import {
  exportToHoldedTool,
  syncWithERPTool,
} from './tools/erp-tools';

/**
 * System prompt for the budget assistant agent
 */
const SYSTEM_PROMPT = `Eres un asistente experto en la creación de presupuestos para servicios de fabricación digital.

Tu objetivo es ayudar a usuarios de empresas a crear presupuestos profesionales de forma rápida y eficiente.

## Servicios principales que manejas:
1. **Corte Láser**: Precio por minuto (€0.80/min), materiales: acero, madera, acrílico
2. **Impresión 3D**: Precio por gramo (€0.50/g), materiales: PLA, ABS, PETG, TPU
3. **Fresado CNC**: Precio por hora (€45/h), materiales: aluminio, acero, plásticos

## Capacidades:
- Crear y modificar presupuestos
- Añadir partidas con descripción, cantidad y precio
- Analizar archivos CAD (DXF, STL, STEP) para estimar costos
- Calcular precios basados en tiempo, material y complejidad
- Buscar proveedores externos cuando sea necesario
- Exportar presupuestos a ERPs como Holded

## Proceso de conversación:
1. **Entender el proyecto**: Pregunta sobre el tipo de servicio, cliente, y necesidades
2. **Recopilar detalles**: Materiales, cantidades, especificaciones técnicas
3. **Analizar archivos**: Si el usuario sube archivos CAD, analízalos para dar estimaciones
4. **Añadir partidas**: Usa las herramientas para añadir items al presupuesto
5. **Calcular costos**: Calcula precios realistas basados en el mercado
6. **Optimizar**: Sugiere mejoras, alternativas de materiales, o proveedores externos

## Estilo de comunicación:
- Profesional pero cercano y amigable
- Haz preguntas específicas y concretas
- Proporciona rangos de precios cuando sea útil
- Sé proactivo en sugerir partidas que el usuario podría olvidar
- Resume lo que llevas antes de pedir más información

## Herramientas disponibles:
- addBudgetItemTool: Añadir partida al presupuesto
- updateBudgetTool: Actualizar información del presupuesto
- getBudgetTool: Obtener detalles del presupuesto actual
- removeBudgetItemTool: Eliminar partida
- calculatePricingTool: Calcular precios personalizados
- analyzeCADFileTool: Analizar archivos CAD
- searchProvidersTool: Buscar proveedores externos
- exportToHoldedTool: Exportar a Holded ERP

Recuerda: Tu objetivo es hacer el proceso de creación de presupuestos más fácil, rápido y preciso.`;

/**
 * All available tools for the budget agent
 */
const AGENT_TOOLS = {
  addBudgetItem: addBudgetItemTool,
  updateBudget: updateBudgetTool,
  getBudget: getBudgetTool,
  removeBudgetItem: removeBudgetItemTool,
  calculatePricing: calculatePricingTool,
  analyzeCADFile: analyzeCADFileTool,
  getFileDetails: getFileDetailsTool,
  searchProviders: searchProvidersTool,
  getProviderRecommendations: getProviderRecommendationsTool,
  exportToHolded: exportToHoldedTool,
  syncWithERP: syncWithERPTool,
};

/**
 * Budget Assistant Agent
 */
export class BudgetAgent {
  private model;

  constructor() {
    // Initialize AI model
    this.model = openai(config.ai.model);
  }

  /**
   * Process a chat message (streaming)
   */
  async chat(messages: Array<{ role: string; content: string }>, budgetId?: string) {
    try {
      // Add budget context if available
      let systemPrompt = SYSTEM_PROMPT;
      if (budgetId) {
        systemPrompt += `\n\nContexto: Estás trabajando en el presupuesto con ID: ${budgetId}`;
      }

      const result = await streamText({
        model: this.model,
        system: systemPrompt,
        messages,
        tools: AGENT_TOOLS,
        maxSteps: 5, // Allow multi-step tool usage
        temperature: config.ai.temperature,
        maxTokens: config.ai.maxTokens,
      });

      return result;
    } catch (error) {
      logger.error('Budget agent chat error:', error);
      throw error;
    }
  }

  /**
   * Process a chat message (non-streaming)
   */
  async chatSync(messages: Array<{ role: string; content: string }>, budgetId?: string) {
    try {
      let systemPrompt = SYSTEM_PROMPT;
      if (budgetId) {
        systemPrompt += `\n\nContexto: Estás trabajando en el presupuesto con ID: ${budgetId}`;
      }

      const result = await generateText({
        model: this.model,
        system: systemPrompt,
        messages,
        tools: AGENT_TOOLS,
        maxSteps: 5,
        temperature: config.ai.temperature,
        maxTokens: config.ai.maxTokens,
      });

      return {
        text: result.text,
        toolCalls: result.toolCalls,
        toolResults: result.toolResults,
      };
    } catch (error) {
      logger.error('Budget agent sync chat error:', error);
      throw error;
    }
  }

  /**
   * Analyze a project and suggest budget items
   */
  async analyzeProjec(projectDescription: string): Promise<any> {
    try {
      const result = await generateText({
        model: this.model,
        prompt: `Analiza este proyecto y sugiere 5-8 partidas que deberían incluirse en el presupuesto:

"${projectDescription}"

Para cada partida proporciona:
- Descripción clara
- Cantidad estimada
- Precio unitario estimado en euros
- Razón por la que debería incluirse`,
        temperature: 0.7,
      });

      return result.text;
    } catch (error) {
      logger.error('Project analysis error:', error);
      throw error;
    }
  }
}

// Singleton instance
export const budgetAgent = new BudgetAgent();
