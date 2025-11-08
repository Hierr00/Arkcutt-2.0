import { Router } from 'express';
import { body, validationResult } from 'express-validator';
import { authenticate } from '../auth/middleware';
import { budgetAgent } from '../agents/budget-agent';
import { prisma } from '../database/client';
import { AuthRequest, ApiResponse } from '../types';
import { logger } from '../utils/logger';

const router = Router();

// All routes require authentication
router.use(authenticate);

/**
 * POST /api/chat
 * Send message to AI assistant (streaming)
 */
router.post(
  '/',
  [
    body('message').notEmpty().withMessage('Message is required'),
    body('budgetId').optional().isString(),
    body('sessionId').optional().isString(),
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
      const { message, budgetId, sessionId } = req.body;

      // Get or create chat session
      let session;
      if (sessionId) {
        session = await prisma.chatSession.findFirst({
          where: {
            id: sessionId,
            userId: req.user!.id,
          },
          include: {
            messages: {
              orderBy: { createdAt: 'asc' },
              take: 20, // Last 20 messages for context
            },
          },
        });
      }

      if (!session) {
        session = await prisma.chatSession.create({
          data: {
            userId: req.user!.id,
            budgetId,
            title: message.substring(0, 50),
          },
          include: {
            messages: true,
          },
        });
      }

      // Save user message
      await prisma.chatMessage.create({
        data: {
          sessionId: session.id,
          role: 'USER',
          content: message,
        },
      });

      // Prepare conversation history
      const conversationHistory = [
        ...session.messages.map((msg) => ({
          role: msg.role.toLowerCase() as 'user' | 'assistant',
          content: msg.content,
        })),
        {
          role: 'user' as const,
          content: message,
        },
      ];

      // Stream response from AI agent
      const result = await budgetAgent.chat(conversationHistory, budgetId);

      // Set up streaming response
      res.setHeader('Content-Type', 'text/event-stream');
      res.setHeader('Cache-Control', 'no-cache');
      res.setHeader('Connection', 'keep-alive');

      let fullResponse = '';

      // Stream the response
      for await (const chunk of result.textStream) {
        fullResponse += chunk;
        res.write(`data: ${JSON.stringify({ chunk })}\n\n`);
      }

      // Save assistant message
      await prisma.chatMessage.create({
        data: {
          sessionId: session.id,
          role: 'ASSISTANT',
          content: fullResponse,
        },
      });

      res.write(`data: ${JSON.stringify({ done: true, sessionId: session.id })}\n\n`);
      res.end();
    } catch (error: any) {
      logger.error('Chat error:', error);

      if (!res.headersSent) {
        res.status(500).json({
          success: false,
          error: error.message,
        });
      } else {
        res.write(`data: ${JSON.stringify({ error: error.message })}\n\n`);
        res.end();
      }
    }
  }
);

/**
 * POST /api/chat/sync
 * Send message to AI assistant (non-streaming)
 */
router.post(
  '/sync',
  [
    body('message').notEmpty().withMessage('Message is required'),
    body('budgetId').optional().isString(),
    body('sessionId').optional().isString(),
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
      const { message, budgetId, sessionId } = req.body;

      // Get or create session
      let session;
      if (sessionId) {
        session = await prisma.chatSession.findFirst({
          where: {
            id: sessionId,
            userId: req.user!.id,
          },
          include: {
            messages: {
              orderBy: { createdAt: 'asc' },
              take: 20,
            },
          },
        });
      }

      if (!session) {
        session = await prisma.chatSession.create({
          data: {
            userId: req.user!.id,
            budgetId,
            title: message.substring(0, 50),
          },
          include: {
            messages: true,
          },
        });
      }

      // Save user message
      await prisma.chatMessage.create({
        data: {
          sessionId: session.id,
          role: 'USER',
          content: message,
        },
      });

      // Prepare conversation history
      const conversationHistory = [
        ...session.messages.map((msg) => ({
          role: msg.role.toLowerCase() as 'user' | 'assistant',
          content: msg.content,
        })),
        {
          role: 'user' as const,
          content: message,
        },
      ];

      // Get response from AI agent
      const result = await budgetAgent.chatSync(conversationHistory, budgetId);

      // Save assistant message
      await prisma.chatMessage.create({
        data: {
          sessionId: session.id,
          role: 'ASSISTANT',
          content: result.text,
        },
      });

      const response: ApiResponse = {
        success: true,
        data: {
          message: result.text,
          sessionId: session.id,
          toolCalls: result.toolCalls,
        },
      };

      res.json(response);
    } catch (error: any) {
      logger.error('Chat sync error:', error);
      res.status(500).json({
        success: false,
        error: error.message,
      });
    }
  }
);

/**
 * GET /api/chat/sessions
 * Get user's chat sessions
 */
router.get('/sessions', async (req: AuthRequest, res) => {
  try {
    const sessions = await prisma.chatSession.findMany({
      where: {
        userId: req.user!.id,
        isActive: true,
      },
      include: {
        budget: {
          select: {
            id: true,
            name: true,
            budgetNumber: true,
          },
        },
        _count: {
          select: { messages: true },
        },
      },
      orderBy: { updatedAt: 'desc' },
      take: 50,
    });

    const response: ApiResponse = {
      success: true,
      data: sessions,
    };

    res.json(response);
  } catch (error: any) {
    logger.error('Get sessions error:', error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

/**
 * GET /api/chat/sessions/:id
 * Get chat session with messages
 */
router.get('/sessions/:id', async (req: AuthRequest, res) => {
  try {
    const session = await prisma.chatSession.findFirst({
      where: {
        id: req.params.id,
        userId: req.user!.id,
      },
      include: {
        messages: {
          orderBy: { createdAt: 'asc' },
        },
        budget: true,
      },
    });

    if (!session) {
      return res.status(404).json({
        success: false,
        error: 'Session not found',
      });
    }

    const response: ApiResponse = {
      success: true,
      data: session,
    };

    res.json(response);
  } catch (error: any) {
    logger.error('Get session error:', error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

/**
 * DELETE /api/chat/sessions/:id
 * Delete chat session
 */
router.delete('/sessions/:id', async (req: AuthRequest, res) => {
  try {
    const session = await prisma.chatSession.findFirst({
      where: {
        id: req.params.id,
        userId: req.user!.id,
      },
    });

    if (!session) {
      return res.status(404).json({
        success: false,
        error: 'Session not found',
      });
    }

    await prisma.chatSession.update({
      where: { id: req.params.id },
      data: { isActive: false },
    });

    const response: ApiResponse = {
      success: true,
      message: 'Session deleted successfully',
    };

    res.json(response);
  } catch (error: any) {
    logger.error('Delete session error:', error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

export default router;
