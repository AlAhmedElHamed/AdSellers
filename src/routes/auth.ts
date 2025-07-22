import { Router, Request, Response } from 'express';
import { asyncHandler } from '../middleware/errorHandler.js';
import { authenticate, authRateLimit } from '../middleware/auth.js';
import { AuthService } from '../services/AuthService.js';
import { AuthenticatedRequest, LoginRequest, RegisterRequest, PasswordResetRequest, PasswordResetConfirm } from '../types/auth.js';
import { logger } from '../utils/logger.js';

const router = Router();

// Apply rate limiting to authentication routes
router.use(authRateLimit(5, 15 * 60 * 1000)); // 5 attempts per 15 minutes

/**
 * @route POST /api/auth/register
 * @desc Register a new user
 * @access Public
 */
router.post('/register', asyncHandler(async (req: Request, res: Response) => {
  const registerData: RegisterRequest = req.body;
  
  // Basic validation
  if (!registerData.firstName || !registerData.lastName || !registerData.email || !registerData.password) {
    return res.status(400).json({
      success: false,
      message: 'All fields are required',
    });
  }

  if (!registerData.acceptTerms) {
    return res.status(400).json({
      success: false,
      message: 'You must accept the terms and conditions',
    });
  }

  const result = await AuthService.register(registerData);
  
  const statusCode = result.success ? 201 : 400;
  res.status(statusCode).json(result);
}));

/**
 * @route POST /api/auth/login
 * @desc Authenticate user and return token
 * @access Public
 */
router.post('/login', asyncHandler(async (req: Request, res: Response) => {
  const loginData: LoginRequest = req.body;
  
  // Basic validation
  if (!loginData.email || !loginData.password) {
    return res.status(400).json({
      success: false,
      message: 'Email and password are required',
    });
  }

  const result = await AuthService.login(loginData);
  
  const statusCode = result.success ? 200 : (result.requiresTwoFactor ? 202 : 401);
  res.status(statusCode).json(result);
}));

/**
 * @route POST /api/auth/refresh
 * @desc Refresh access token
 * @access Public
 */
router.post('/refresh', asyncHandler(async (req: Request, res: Response) => {
  const { refreshToken } = req.body;
  
  if (!refreshToken) {
    return res.status(400).json({
      success: false,
      message: 'Refresh token is required',
    });
  }

  const result = await AuthService.refreshToken(refreshToken);
  
  const statusCode = result.success ? 200 : 401;
  res.status(statusCode).json(result);
}));

/**
 * @route POST /api/auth/logout
 * @desc Logout user and invalidate token
 * @access Private
 */
router.post('/logout', authenticate, asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const result = await AuthService.logout(req.user!.id, req.token!);
  
  const statusCode = result.success ? 200 : 400;
  res.status(statusCode).json(result);
}));

/**
 * @route POST /api/auth/forgot-password
 * @desc Request password reset
 * @access Public
 */
router.post('/forgot-password', asyncHandler(async (req: Request, res: Response) => {
  const resetData: PasswordResetRequest = req.body;
  
  if (!resetData.email) {
    return res.status(400).json({
      success: false,
      message: 'Email is required',
    });
  }

  const result = await AuthService.requestPasswordReset(resetData);
  
  // Always return 200 to prevent email enumeration
  res.status(200).json(result);
}));

/**
 * @route POST /api/auth/reset-password
 * @desc Reset password with token
 * @access Public
 */
router.post('/reset-password', asyncHandler(async (req: Request, res: Response) => {
  const resetData: PasswordResetConfirm = req.body;
  
  if (!resetData.token || !resetData.password || !resetData.passwordConfirmation) {
    return res.status(400).json({
      success: false,
      message: 'Token, password, and password confirmation are required',
    });
  }

  const result = await AuthService.resetPassword(resetData);
  
  const statusCode = result.success ? 200 : 400;
  res.status(statusCode).json(result);
}));

/**
 * @route GET /api/auth/me
 * @desc Get current user profile
 * @access Private
 */
router.get('/me', authenticate, asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  res.json({
    success: true,
    user: req.user,
  });
}));

// Social OAuth routes
import passport from 'passport';
import { getAvailableProviders, isProviderConfigured } from '../config/passport.js';

/**
 * @route GET /api/auth/providers
 * @desc Get available OAuth providers
 * @access Public
 */
router.get('/providers', asyncHandler(async (req: Request, res: Response) => {
  const providers = getAvailableProviders();
  res.json({
    success: true,
    providers,
    message: `${providers.length} OAuth providers available`
  });
}));

// Facebook OAuth
router.get('/facebook', (req: Request, res: Response, next) => {
  if (!isProviderConfigured('facebook')) {
    return res.status(501).json({
      success: false,
      message: 'Facebook OAuth not configured',
    });
  }
  passport.authenticate('facebook', { scope: ['email'] })(req, res, next);
});

router.get('/facebook/callback', 
  passport.authenticate('facebook', { failureRedirect: '/login?error=oauth_failed' }),
  asyncHandler(async (req: Request, res: Response) => {
    // Successful authentication
    const user = req.user as any;
    if (user) {
      // In a real app, you'd redirect to frontend with token
      res.redirect(`${process.env.FRONTEND_URL}/auth/success?provider=facebook`);
    } else {
      res.redirect('/login?error=oauth_failed');
    }
  })
);

// Google OAuth
router.get('/google', (req: Request, res: Response, next) => {
  if (!isProviderConfigured('google')) {
    return res.status(501).json({
      success: false,
      message: 'Google OAuth not configured',
    });
  }
  passport.authenticate('google', { scope: ['profile', 'email'] })(req, res, next);
});

router.get('/google/callback',
  passport.authenticate('google', { failureRedirect: '/login?error=oauth_failed' }),
  asyncHandler(async (req: Request, res: Response) => {
    // Successful authentication
    const user = req.user as any;
    if (user) {
      res.redirect(`${process.env.FRONTEND_URL}/auth/success?provider=google`);
    } else {
      res.redirect('/login?error=oauth_failed');
    }
  })
);

// LinkedIn OAuth
router.get('/linkedin', (req: Request, res: Response, next) => {
  if (!isProviderConfigured('linkedin')) {
    return res.status(501).json({
      success: false,
      message: 'LinkedIn OAuth not configured',
    });
  }
  passport.authenticate('linkedin')(req, res, next);
});

router.get('/linkedin/callback',
  passport.authenticate('linkedin', { failureRedirect: '/login?error=oauth_failed' }),
  asyncHandler(async (req: Request, res: Response) => {
    // Successful authentication
    const user = req.user as any;
    if (user) {
      res.redirect(`${process.env.FRONTEND_URL}/auth/success?provider=linkedin`);
    } else {
      res.redirect('/login?error=oauth_failed');
    }
  })
);

// Twitter OAuth
router.get('/twitter', (req: Request, res: Response, next) => {
  if (!isProviderConfigured('twitter')) {
    return res.status(501).json({
      success: false,
      message: 'Twitter OAuth not configured',
    });
  }
  passport.authenticate('twitter')(req, res, next);
});

router.get('/twitter/callback',
  passport.authenticate('twitter', { failureRedirect: '/login?error=oauth_failed' }),
  asyncHandler(async (req: Request, res: Response) => {
    // Successful authentication
    const user = req.user as any;
    if (user) {
      res.redirect(`${process.env.FRONTEND_URL}/auth/success?provider=twitter`);
    } else {
      res.redirect('/login?error=oauth_failed');
    }
  })
);

export { router as authRoutes };
