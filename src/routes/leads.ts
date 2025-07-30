import { Router, Response, Request } from 'express';
import { asyncHandler } from '../middleware/errorHandler';
import { authenticate } from '../middleware/auth';
import leadService from '../services/LeadService';
import { validateRequest } from '../utils/zodValidation';
import { z } from 'zod';
import { TypedRequestUser, isAuthenticated } from '../middleware/authTypes';

const router = Router();

// Schema for lead creation
const createLeadSchema = z.object({
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  email: z.string().email('Invalid email format'),
  phone: z.string().optional(),
  status: z.string().optional(),
  source: z.string().optional(),
  notes: z.string().optional(),
  campaignId: z.string().optional(),
  teamId: z.string().optional(),
});

// Schema for lead update
const updateLeadSchema = z.object({
  firstName: z.string().min(1, 'First name is required').optional(),
  lastName: z.string().min(1, 'Last name is required').optional(),
  email: z.string().email('Invalid email format').optional(),
  phone: z.string().optional(),
  status: z.string().optional(),
  source: z.string().optional(),
  notes: z.string().optional(),
  score: z.number().min(0).max(100).optional(),
  grade: z.string().optional(),
  teamId: z.string().optional(),
});

// Schema for lead scoring
const scoreLeadSchema = z.object({
  score: z.number().min(0).max(100, 'Score must be between 0 and 100'),
});

// Schema for lead form creation
const createLeadFormSchema = z.object({
  name: z.string().min(3, 'Form name must be at least 3 characters'),
  description: z.string().optional(),
  fields: z.string().min(2, 'Form fields are required'), // JSON string of form fields
  settings: z.string().optional(), // JSON string of form settings
  status: z.string().optional(),
  campaignId: z.string().optional(),
  teamId: z.string().optional(),
});

// Get all leads
router.get('/', authenticate, asyncHandler(async (req: TypedRequestUser, res: Response) => {
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 10;
  
  // Extract filter parameters
  const filters: any = {};
  
  // Always filter by the current user
  filters.userId = req.user.id;
  
  // Optional filters
  if (req.query.teamId) filters.teamId = req.query.teamId as string;
  if (req.query.campaignId) filters.campaignId = req.query.campaignId as string;
  if (req.query.status) filters.status = req.query.status as string;
  if (req.query.source) filters.source = req.query.source as string;
  if (req.query.grade) filters.grade = req.query.grade as string;
  if (req.query.minScore) filters.minScore = parseInt(req.query.minScore as string);
  if (req.query.maxScore) filters.maxScore = parseInt(req.query.maxScore as string);
  if (req.query.startDate) filters.startDate = new Date(req.query.startDate as string);
  if (req.query.endDate) filters.endDate = new Date(req.query.endDate as string);
  
  const result = await leadService.getAllLeads(filters, page, limit);
  
  res.status(200).json({
    success: true,
    data: result.leads,
    pagination: {
      total: result.total,
      page: result.page,
      limit: result.limit,
      pages: Math.ceil(result.total / result.limit)
    }
  });
}));

// Create a new lead
router.post('/', authenticate, validateRequest(createLeadSchema), asyncHandler(async (req: TypedRequestUser, res: Response) => {
  const leadData = {
    ...req.body,
    userId: req.user.id
  };
  
  const lead = await leadService.createLead(leadData);
  
  res.status(201).json({
    success: true,
    data: lead
  });
}));

// Get lead by ID
router.get('/:id', authenticate, asyncHandler(async (req: TypedRequestUser, res: Response) => {
  const { id } = req.params;
  const lead = await leadService.getLeadById(id, req.user.id);
  
  res.status(200).json({
    success: true,
    data: lead
  });
}));

// Update lead
router.put('/:id', authenticate, validateRequest(updateLeadSchema), asyncHandler(async (req: TypedRequestUser, res: Response) => {
  const { id } = req.params;
  const lead = await leadService.updateLead(id, req.user.id, req.body);
  
  res.status(200).json({
    success: true,
    data: lead
  });
}));

// Score lead
router.post('/:id/score', authenticate, validateRequest(scoreLeadSchema), asyncHandler(async (req: TypedRequestUser, res: Response) => {
  const { id } = req.params;
  const { score } = req.body;
  
  const lead = await leadService.scoreLead(id, req.user.id, score);
  
  res.status(200).json({
    success: true,
    data: lead
  });
}));

// Get all lead forms
// Note: This needs to be after the /:id routes to avoid conflict with the path parameter
router.get('/forms', authenticate, asyncHandler(async (req: TypedRequestUser, res: Response) => {
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 10;
  const teamId = req.query.teamId as string | undefined;
  
  const result = await leadService.getAllLeadForms(req.user.id, teamId, page, limit);
  
  res.status(200).json({
    success: true,
    data: result.forms,
    pagination: {
      total: result.total,
      page: result.page,
      limit: result.limit,
      pages: Math.ceil(result.total / result.limit)
    }
  });
}));

// Create a new lead form
router.post('/forms', authenticate, validateRequest(createLeadFormSchema), asyncHandler(async (req: TypedRequestUser, res: Response) => {
  const formData = {
    ...req.body,
    userId: req.user.id
  };
  
  const form = await leadService.createLeadForm(formData);
  
  res.status(201).json({
    success: true,
    data: form
  });
}));

export { router as leadRoutes };
