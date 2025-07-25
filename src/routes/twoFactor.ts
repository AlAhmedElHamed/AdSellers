import { Router, Request, Response } from 'express';
import { asyncHandler } from '../middleware/errorHandler';
import { authenticate } from '../middleware/auth';
import { AuthenticatedRequest } from '../types/auth';
import { logger } from '../utils/logger';

// Lazy load service to avoid circular dependencies
const getTwoFactorService = async () => {
  const { TwoFactorService } = await import('../services/TwoFactorService');
  return TwoFactorService;
};

const router = Router();

// All 2FA routes require authentication
router.use(authenticate as any);

/**
 * @route GET /api/2fa/status
 * @desc Get 2FA status for current user
 * @access Private
 */
router.get('/status', asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const TwoFactorService = await getTwoFactorService();
  const status = await TwoFactorService.get2FAStatus(req.user!.id);
  
  res.json({
    success: true,
    status
  });
}));

/**
 * @route POST /api/2fa/setup
 * @desc Setup 2FA for current user
 * @access Private
 */
router.post('/setup', asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  try {
    const TwoFactorService = await getTwoFactorService();
    const setup = await TwoFactorService.setup2FA(req.user!.id);
    
    res.json({
      success: true,
      message: '2FA setup initiated',
      data: {
        qrCode: setup.qrCode,
        backupCodes: setup.backupCodes,
        // Don't send the secret to the client for security
      }
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: 'Failed to setup 2FA'
    });
  }
}));

/**
 * @route POST /api/2fa/verify-setup
 * @desc Verify 2FA setup with TOTP token
 * @access Private
 */
router.post('/verify-setup', asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { token } = req.body;
  
  if (!token) {
    return res.status(400).json({
      success: false,
      message: '2FA token is required'
    });
  }

  const TwoFactorService = await getTwoFactorService();
  const verified = await TwoFactorService.verify2FASetup(req.user!.id, token);
  
  if (verified) {
    res.json({
      success: true,
      message: '2FA enabled successfully'
    });
  } else {
    res.status(400).json({
      success: false,
      message: 'Invalid 2FA token'
    });
  }
}));

/**
 * @route POST /api/2fa/verify
 * @desc Verify 2FA token during login
 * @access Private
 */
router.post('/verify', asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { token } = req.body;
  
  if (!token) {
    return res.status(400).json({
      success: false,
      message: '2FA token is required'
    });
  }

  const TwoFactorService = await getTwoFactorService();
  const verified = await TwoFactorService.verify2FAToken(req.user!.id, token);
  
  if (verified) {
    res.json({
      success: true,
      message: '2FA token verified'
    });
  } else {
    res.status(400).json({
      success: false,
      message: 'Invalid 2FA token'
    });
  }
}));

/**
 * @route POST /api/2fa/disable
 * @desc Disable 2FA for current user
 * @access Private
 */
router.post('/disable', asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { password } = req.body;
  
  if (!password) {
    return res.status(400).json({
      success: false,
      message: 'Password is required to disable 2FA'
    });
  }

  const TwoFactorService = await getTwoFactorService();
  const disabled = await TwoFactorService.disable2FA(req.user!.id, password);
  
  if (disabled) {
    res.json({
      success: true,
      message: '2FA disabled successfully'
    });
  } else {
    res.status(400).json({
      success: false,
      message: 'Failed to disable 2FA. Invalid password.'
    });
  }
}));

/**
 * @route POST /api/2fa/backup-codes/regenerate
 * @desc Regenerate backup codes
 * @access Private
 */
router.post('/backup-codes/regenerate', asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  try {
    const TwoFactorService = await getTwoFactorService();
    const backupCodes = await TwoFactorService.regenerateBackupCodes(req.user!.id);
    
    res.json({
      success: true,
      message: 'Backup codes regenerated',
      backupCodes
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: 'Failed to regenerate backup codes'
    });
  }
}));

/**
 * @route POST /api/2fa/sms/send
 * @desc Send 2FA code via SMS
 * @access Private
 */
router.post('/sms/send', asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { phoneNumber } = req.body;
  
  if (!phoneNumber) {
    return res.status(400).json({
      success: false,
      message: 'Phone number is required'
    });
  }

  const TwoFactorService = await getTwoFactorService();
  const sent = await TwoFactorService.send2FASMS(req.user!.id, phoneNumber);
  
  if (sent) {
    res.json({
      success: true,
      message: '2FA code sent via SMS'
    });
  } else {
    res.status(400).json({
      success: false,
      message: 'Failed to send SMS code'
    });
  }
}));

/**
 * @route POST /api/2fa/sms/verify
 * @desc Verify SMS 2FA code
 * @access Private
 */
router.post('/sms/verify', asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { code } = req.body;
  
  if (!code) {
    return res.status(400).json({
      success: false,
      message: 'SMS code is required'
    });
  }

  const TwoFactorService = await getTwoFactorService();
  const verified = await TwoFactorService.verify2FASMS(req.user!.id, code);
  
  if (verified) {
    res.json({
      success: true,
      message: 'SMS code verified'
    });
  } else {
    res.status(400).json({
      success: false,
      message: 'Invalid SMS code'
    });
  }
}));

/**
 * @route POST /api/2fa/email/send
 * @desc Send 2FA code via email
 * @access Private
 */
router.post('/email/send', asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const TwoFactorService = await getTwoFactorService();
  const sent = await TwoFactorService.send2FAEmail(req.user!.id);
  
  if (sent) {
    res.json({
      success: true,
      message: '2FA code sent via email'
    });
  } else {
    res.status(400).json({
      success: false,
      message: 'Failed to send email code'
    });
  }
}));

/**
 * @route POST /api/2fa/email/verify
 * @desc Verify email 2FA code
 * @access Private
 */
router.post('/email/verify', asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { code } = req.body;
  
  if (!code) {
    return res.status(400).json({
      success: false,
      message: 'Email code is required'
    });
  }

  const TwoFactorService = await getTwoFactorService();
  const verified = await TwoFactorService.verify2FAEmail(req.user!.id, code);
  
  if (verified) {
    res.json({
      success: true,
      message: 'Email code verified'
    });
  } else {
    res.status(400).json({
      success: false,
      message: 'Invalid email code'
    });
  }
}));

export { router as twoFactorRoutes };
