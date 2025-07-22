import passport from 'passport';
import { Strategy as FacebookStrategy } from 'passport-facebook';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import { Strategy as LinkedInStrategy } from 'passport-linkedin-oauth2';
import { Strategy as TwitterStrategy } from 'passport-twitter';
import { PrismaClient } from '@prisma/client';
import { config } from './index.js';
import { logger } from '../utils/logger.js';
import { AuthService } from '../services/AuthService.js';
import { SocialAuthProfile } from '../types/auth.js';

const prisma = new PrismaClient();

/**
 * Initialize Passport.js with OAuth strategies
 */
export function initializePassport(): void {
  // Serialize user for session
  passport.serializeUser((user: any, done) => {
    done(null, user.id);
  });

  // Deserialize user from session
  passport.deserializeUser(async (id: string, done) => {
    try {
      const user = await prisma.user.findUnique({
        where: { id },
        include: {
          roles: {
            include: {
              permissions: true
            }
          },
          teamMembers: {
            include: {
              team: true
            }
          }
        }
      });
      done(null, user);
    } catch (error) {
      logger.error('User deserialization failed', error);
      done(error, null);
    }
  });

  // Facebook OAuth Strategy
  if (config.oauth.facebook.clientId && config.oauth.facebook.clientSecret) {
    passport.use(new FacebookStrategy({
      clientID: config.oauth.facebook.clientId,
      clientSecret: config.oauth.facebook.clientSecret,
      callbackURL: config.oauth.facebook.callbackURL,
      profileFields: ['id', 'emails', 'name', 'picture.type(large)']
    }, async (accessToken: string, refreshToken: string, profile: any, done: any) => {
      try {
        const socialProfile: SocialAuthProfile = {
          provider: 'facebook',
          providerId: profile.id,
          email: profile.emails?.[0]?.value || '',
          firstName: profile.name?.givenName || '',
          lastName: profile.name?.familyName || '',
          avatar: profile.photos?.[0]?.value,
          accessToken,
          refreshToken
        };

        const result = await AuthService.socialAuth(socialProfile);
        
        if (result.success && result.user) {
          logger.info('Facebook OAuth successful', { userId: result.user.id });
          done(null, result.user);
        } else {
          logger.warn('Facebook OAuth failed', { error: result.message });
          done(new Error(result.message), null);
        }
      } catch (error) {
        logger.error('Facebook OAuth error', error);
        done(error, null);
      }
    }));
  }

  // Google OAuth Strategy
  if (config.oauth.google.clientId && config.oauth.google.clientSecret) {
    passport.use(new GoogleStrategy({
      clientID: config.oauth.google.clientId,
      clientSecret: config.oauth.google.clientSecret,
      callbackURL: config.oauth.google.callbackURL,
      scope: ['profile', 'email']
    }, async (accessToken: string, refreshToken: string, profile: any, done: any) => {
      try {
        const socialProfile: SocialAuthProfile = {
          provider: 'google',
          providerId: profile.id,
          email: profile.emails?.[0]?.value || '',
          firstName: profile.name?.givenName || '',
          lastName: profile.name?.familyName || '',
          avatar: profile.photos?.[0]?.value,
          accessToken,
          refreshToken
        };

        const result = await AuthService.socialAuth(socialProfile);
        
        if (result.success && result.user) {
          logger.info('Google OAuth successful', { userId: result.user.id });
          done(null, result.user);
        } else {
          logger.warn('Google OAuth failed', { error: result.message });
          done(new Error(result.message), null);
        }
      } catch (error) {
        logger.error('Google OAuth error', error);
        done(error, null);
      }
    }));
  }

  // LinkedIn OAuth Strategy
  if (config.oauth.linkedin.clientId && config.oauth.linkedin.clientSecret) {
    passport.use(new LinkedInStrategy({
      clientID: config.oauth.linkedin.clientId,
      clientSecret: config.oauth.linkedin.clientSecret,
      callbackURL: config.oauth.linkedin.callbackURL,
      scope: ['r_emailaddress', 'r_liteprofile']
    }, async (accessToken: string, refreshToken: string, profile: any, done: any) => {
      try {
        const socialProfile: SocialAuthProfile = {
          provider: 'linkedin',
          providerId: profile.id,
          email: profile.emails?.[0]?.value || '',
          firstName: profile.name?.givenName || '',
          lastName: profile.name?.familyName || '',
          avatar: profile.photos?.[0]?.value,
          accessToken,
          refreshToken
        };

        const result = await AuthService.socialAuth(socialProfile);
        
        if (result.success && result.user) {
          logger.info('LinkedIn OAuth successful', { userId: result.user.id });
          done(null, result.user);
        } else {
          logger.warn('LinkedIn OAuth failed', { error: result.message });
          done(new Error(result.message), null);
        }
      } catch (error) {
        logger.error('LinkedIn OAuth error', error);
        done(error, null);
      }
    }));
  }

  // Twitter OAuth Strategy
  if (config.oauth.twitter.clientId && config.oauth.twitter.clientSecret) {
    passport.use(new TwitterStrategy({
      consumerKey: config.oauth.twitter.clientId,
      consumerSecret: config.oauth.twitter.clientSecret,
      callbackURL: config.oauth.twitter.callbackURL,
      includeEmail: true
    }, async (token: string, tokenSecret: string, profile: any, done: any) => {
      try {
        const socialProfile: SocialAuthProfile = {
          provider: 'twitter',
          providerId: profile.id,
          email: profile.emails?.[0]?.value || '',
          firstName: profile.displayName?.split(' ')[0] || '',
          lastName: profile.displayName?.split(' ').slice(1).join(' ') || '',
          avatar: profile.photos?.[0]?.value,
          accessToken: token,
          refreshToken: tokenSecret
        };

        const result = await AuthService.socialAuth(socialProfile);
        
        if (result.success && result.user) {
          logger.info('Twitter OAuth successful', { userId: result.user.id });
          done(null, result.user);
        } else {
          logger.warn('Twitter OAuth failed', { error: result.message });
          done(new Error(result.message), null);
        }
      } catch (error) {
        logger.error('Twitter OAuth error', error);
        done(error, null);
      }
    }));
  }

  logger.info('Passport.js OAuth strategies initialized');
}

/**
 * Get available OAuth providers
 */
export function getAvailableProviders(): string[] {
  const providers: string[] = [];
  
  if (config.oauth.facebook.clientId) providers.push('facebook');
  if (config.oauth.google.clientId) providers.push('google');
  if (config.oauth.linkedin.clientId) providers.push('linkedin');
  if (config.oauth.twitter.clientId) providers.push('twitter');
  
  return providers;
}

/**
 * Check if OAuth provider is configured
 */
export function isProviderConfigured(provider: string): boolean {
  switch (provider) {
    case 'facebook':
      return !!(config.oauth.facebook.clientId && config.oauth.facebook.clientSecret);
    case 'google':
      return !!(config.oauth.google.clientId && config.oauth.google.clientSecret);
    case 'linkedin':
      return !!(config.oauth.linkedin.clientId && config.oauth.linkedin.clientSecret);
    case 'twitter':
      return !!(config.oauth.twitter.clientId && config.oauth.twitter.clientSecret);
    default:
      return false;
  }
}

/**
 * Get OAuth provider configuration
 */
export function getProviderConfig(provider: string) {
  switch (provider) {
    case 'facebook':
      return config.oauth.facebook;
    case 'google':
      return config.oauth.google;
    case 'linkedin':
      return config.oauth.linkedin;
    case 'twitter':
      return config.oauth.twitter;
    default:
      return null;
  }
}
