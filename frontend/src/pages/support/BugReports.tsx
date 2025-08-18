import React, { useState } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Button,
  TextField,
  Grid,
  Paper,
  Chip,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert,
  Stepper,
  Step,
  StepLabel,
  StepContent,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Divider,
} from '@mui/material';
import {
  BugReport,
  Send,
  CheckCircle,
  Warning,
  Info,
  Error,
  Upload,
  Computer,
  Web,
  Smartphone,
} from '@mui/icons-material';

const BugReportsPage: React.FC = () => {
  const [activeStep, setActiveStep] = useState(0);
  const [bugData, setBugData] = useState({
    title: '',
    description: '',
    stepsToReproduce: '',
    expectedBehavior: '',
    actualBehavior: '',
    severity: 'medium',
    category: '',
    browser: '',
    operatingSystem: '',
    deviceType: 'desktop',
    attachments: [] as File[],
  });
  const [submitted, setSubmitted] = useState(false);

  const handleInputChange = (field: string) => (event: any) => {
    setBugData({
      ...bugData,
      [field]: event.target.value,
    });
  };

  const handleNext = () => {
    setActiveStep((prevActiveStep) => prevActiveStep + 1);
  };

  const handleBack = () => {
    setActiveStep((prevActiveStep) => prevActiveStep - 1);
  };

  const handleSubmit = () => {
    // Here you would typically send the bug report to your API
    console.log('Bug report submitted:', bugData);
    setSubmitted(true);
  };

  const severityOptions = [
    { value: 'low', label: 'Low', color: 'info', description: 'Minor issue, workaround available' },
    { value: 'medium', label: 'Medium', color: 'warning', description: 'Moderate impact on functionality' },
    { value: 'high', label: 'High', color: 'error', description: 'Significant impact, no workaround' },
    { value: 'critical', label: 'Critical', color: 'error', description: 'System unusable, data loss risk' },
  ];

  const categoryOptions = [
    'User Interface',
    'Authentication',
    'Campaign Management',
    'Analytics & Reporting',
    'Billing & Payments',
    'API Integration',
    'Performance',
    'Data Export/Import',
    'Mobile App',
    'Other',
  ];

  const steps = [
    {
      label: 'Bug Details',
      description: 'Describe the bug and its impact',
    },
    {
      label: 'Reproduction Steps',
      description: 'Help us reproduce the issue',
    },
    {
      label: 'Environment Info',
      description: 'Technical details about your setup',
    },
    {
      label: 'Review & Submit',
      description: 'Review your report before submitting',
    },
  ];

  if (submitted) {
    return (
      <Box sx={{ p: 3 }}>
        <Card sx={{ maxWidth: 600, mx: 'auto', textAlign: 'center' }}>
          <CardContent sx={{ p: 4 }}>
            <CheckCircle sx={{ fontSize: 64, color: 'success.main', mb: 2 }} />
            <Typography variant="h4" gutterBottom>
              Bug Report Submitted
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
              Thank you for reporting this bug! Our development team will investigate and provide updates.
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              Bug Report ID: #BUG-{Date.now().toString().slice(-6)}
            </Typography>
            <Button
              variant="contained"
              onClick={() => {
                setSubmitted(false);
                setActiveStep(0);
                setBugData({
                  title: '',
                  description: '',
                  stepsToReproduce: '',
                  expectedBehavior: '',
                  actualBehavior: '',
                  severity: 'medium',
                  category: '',
                  browser: '',
                  operatingSystem: '',
                  deviceType: 'desktop',
                  attachments: [],
                });
              }}
              sx={{ mr: 2 }}
            >
              Report Another Bug
            </Button>
            <Button variant="outlined">
              View My Reports
            </Button>
          </CardContent>
        </Card>
      </Box>
    );
  }

  const renderStepContent = (step: number) => {
    switch (step) {
      case 0:
        return (
          <Grid container spacing={2}>
            <Grid size={{ xs: 12 }}>
              <TextField
                fullWidth
                label="Bug Title"
                value={bugData.title}
                onChange={handleInputChange('title')}
                placeholder="Brief, descriptive title of the bug"
                required
              />
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <FormControl fullWidth required>
                <InputLabel>Category</InputLabel>
                <Select
                  value={bugData.category}
                  onChange={handleInputChange('category')}
                  label="Category"
                >
                  {categoryOptions.map((category) => (
                    <MenuItem key={category} value={category}>
                      {category}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <FormControl fullWidth required>
                <InputLabel>Severity</InputLabel>
                <Select
                  value={bugData.severity}
                  onChange={handleInputChange('severity')}
                  label="Severity"
                >
                  {severityOptions.map((option) => (
                    <MenuItem key={option.value} value={option.value}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Chip
                          size="small"
                          label={option.label}
                          color={option.color as any}
                        />
                        <Typography variant="body2">
                          {option.description}
                        </Typography>
                      </Box>
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField
                fullWidth
                label="Bug Description"
                multiline
                rows={4}
                value={bugData.description}
                onChange={handleInputChange('description')}
                placeholder="Detailed description of the bug and its impact"
                required
              />
            </Grid>
          </Grid>
        );

      case 1:
        return (
          <Grid container spacing={2}>
            <Grid size={{ xs: 12 }}>
              <TextField
                fullWidth
                label="Steps to Reproduce"
                multiline
                rows={4}
                value={bugData.stepsToReproduce}
                onChange={handleInputChange('stepsToReproduce')}
                placeholder="1. Go to... &#10;2. Click on... &#10;3. Enter... &#10;4. Observe..."
                required
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField
                fullWidth
                label="Expected Behavior"
                multiline
                rows={3}
                value={bugData.expectedBehavior}
                onChange={handleInputChange('expectedBehavior')}
                placeholder="What should happen?"
                required
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField
                fullWidth
                label="Actual Behavior"
                multiline
                rows={3}
                value={bugData.actualBehavior}
                onChange={handleInputChange('actualBehavior')}
                placeholder="What actually happens?"
                required
              />
            </Grid>
          </Grid>
        );

      case 2:
        return (
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, md: 4 }}>
              <FormControl fullWidth>
                <InputLabel>Device Type</InputLabel>
                <Select
                  value={bugData.deviceType}
                  onChange={handleInputChange('deviceType')}
                  label="Device Type"
                >
                  <MenuItem value="desktop">
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Computer />
                      Desktop
                    </Box>
                  </MenuItem>
                  <MenuItem value="tablet">
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Web />
                      Tablet
                    </Box>
                  </MenuItem>
                  <MenuItem value="mobile">
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Smartphone />
                      Mobile
                    </Box>
                  </MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid size={{ xs: 12, md: 4 }}>
              <TextField
                fullWidth
                label="Browser"
                value={bugData.browser}
                onChange={handleInputChange('browser')}
                placeholder="e.g., Chrome 120, Firefox 121"
              />
            </Grid>
            <Grid size={{ xs: 12, md: 4 }}>
              <TextField
                fullWidth
                label="Operating System"
                value={bugData.operatingSystem}
                onChange={handleInputChange('operatingSystem')}
                placeholder="e.g., Windows 11, macOS 14"
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <Paper sx={{ p: 2, border: '2px dashed', borderColor: 'divider' }}>
                <Box sx={{ textAlign: 'center' }}>
                  <Upload sx={{ fontSize: 48, color: 'text.secondary', mb: 1 }} />
                  <Typography variant="body1" gutterBottom>
                    Attach Screenshots or Files
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                    Drop files here or click to browse (Max 10MB per file)
                  </Typography>
                  <Button variant="outlined" component="label">
                    Choose Files
                    <input type="file" hidden multiple accept="image/*,.pdf,.txt,.log" />
                  </Button>
                </Box>
              </Paper>
            </Grid>
          </Grid>
        );

      case 3:
        return (
          <Box>
            <Alert severity="info" sx={{ mb: 3 }}>
              Please review your bug report before submitting. Our development team will investigate and provide updates.
            </Alert>
            <Paper sx={{ p: 2, mb: 2 }}>
              <Typography variant="h6" gutterBottom>
                {bugData.title}
              </Typography>
              <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
                <Chip label={bugData.category} size="small" />
                <Chip
                  label={bugData.severity}
                  size="small"
                  color={severityOptions.find(s => s.value === bugData.severity)?.color as any}
                />
              </Box>
              <Typography variant="body2" paragraph>
                {bugData.description}
              </Typography>
              <Divider sx={{ my: 2 }} />
              <Typography variant="subtitle2" gutterBottom>
                Steps to Reproduce:
              </Typography>
              <Typography variant="body2" paragraph sx={{ whiteSpace: 'pre-line' }}>
                {bugData.stepsToReproduce}
              </Typography>
              <Typography variant="subtitle2" gutterBottom>
                Environment:
              </Typography>
              <Typography variant="body2">
                {bugData.deviceType} • {bugData.browser} • {bugData.operatingSystem}
              </Typography>
            </Paper>
          </Box>
        );

      default:
        return null;
    }
  };

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <BugReport />
        Report a Bug
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
        Help us improve the platform by reporting bugs and issues you encounter.
      </Typography>

      <Grid container spacing={3}>
        {/* Bug Reporting Guidelines */}
        <Grid size={{ xs: 12, md: 4 }}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Reporting Guidelines
              </Typography>
              <List dense>
                <ListItem>
                  <ListItemIcon>
                    <Info color="primary" />
                  </ListItemIcon>
                  <ListItemText
                    primary="Be Specific"
                    secondary="Include exact error messages and detailed steps"
                  />
                </ListItem>
                <ListItem>
                  <ListItemIcon>
                    <Warning color="warning" />
                  </ListItemIcon>
                  <ListItemText
                    primary="Check for Duplicates"
                    secondary="Search existing reports before submitting"
                  />
                </ListItem>
                <ListItem>
                  <ListItemIcon>
                    <Upload color="info" />
                  </ListItemIcon>
                  <ListItemText
                    primary="Include Screenshots"
                    secondary="Visual evidence helps us understand the issue"
                  />
                </ListItem>
                <ListItem>
                  <ListItemIcon>
                    <Computer color="success" />
                  </ListItemIcon>
                  <ListItemText
                    primary="Environment Details"
                    secondary="Browser, OS, and device information"
                  />
                </ListItem>
              </List>
            </CardContent>
          </Card>
        </Grid>

        {/* Bug Report Form */}
        <Grid size={{ xs: 12, md: 8 }}>
          <Card>
            <CardContent>
              <Stepper activeStep={activeStep} orientation="vertical">
                {steps.map((step, index) => (
                  <Step key={step.label}>
                    <StepLabel>
                      <Typography variant="subtitle1">{step.label}</Typography>
                      <Typography variant="body2" color="text.secondary">
                        {step.description}
                      </Typography>
                    </StepLabel>
                    <StepContent>
                      <Box sx={{ mb: 2 }}>
                        {renderStepContent(index)}
                      </Box>
                      <Box sx={{ display: 'flex', gap: 1 }}>
                        <Button
                          disabled={index === 0}
                          onClick={handleBack}
                        >
                          Back
                        </Button>
                        {index === steps.length - 1 ? (
                          <Button
                            variant="contained"
                            onClick={handleSubmit}
                            startIcon={<Send />}
                          >
                            Submit Bug Report
                          </Button>
                        ) : (
                          <Button
                            variant="contained"
                            onClick={handleNext}
                          >
                            Next
                          </Button>
                        )}
                      </Box>
                    </StepContent>
                  </Step>
                ))}
              </Stepper>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default BugReportsPage;
