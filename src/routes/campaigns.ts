import { Router, Request, Response } from 'express';
import { asyncHandler } from '../middleware/errorHandler.js';

const router = Router();

// Placeholder campaign routes - will be implemented in Phase 5
router.get('/', asyncHandler(async (req: Request, res: Response) => {
  res.status(501).json({
    success: false,
    message: 'Get campaigns endpoint - Coming soon in Phase 5',
  });
}));

router.post('/', asyncHandler(async (req: Request, res: Response) => {
  res.status(501).json({
    success: false,
    message: 'Create campaign endpoint - Coming soon in Phase 5',
  });
}));

router.get('/:id', asyncHandler(async (req: Request, res: Response) => {
  res.status(501).json({
    success: false,
    message: 'Get campaign by ID endpoint - Coming soon in Phase 5',
  });
}));

router.put('/:id', asyncHandler(async (req: Request, res: Response) => {
  res.status(501).json({
    success: false,
    message: 'Update campaign endpoint - Coming soon in Phase 5',
  });
}));

router.delete('/:id', asyncHandler(async (req: Request, res: Response) => {
  res.status(501).json({
    success: false,
    message: 'Delete campaign endpoint - Coming soon in Phase 5',
  });
}));

router.get('/:id/performance', asyncHandler(async (req: Request, res: Response) => {
  res.status(501).json({
    success: false,
    message: 'Get campaign performance endpoint - Coming soon in Phase 5',
  });
}));

export { router as campaignRoutes };
