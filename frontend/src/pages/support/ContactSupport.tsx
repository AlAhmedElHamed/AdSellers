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
  Avatar,
  Chip,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert,
} from '@mui/material';
import {
  ContactSupport,
  Phone,
  Email,
  Chat,
  Schedule,
  Send,
  CheckCircle,
} from '@mui/icons-material';

const ContactSupportPage: React.FC = () => {
  const [formData, setFormData] = useState({
    subject: '',
    category: '',
    priority: 'medium',
    message: '',
    email: '',
    name: '',
  });
  const [submitted, setSubmitted] = useState(false);

  const handleInputChange = (field: string) => (event: any) => {
    setFormData({
      ...formData,
      [field]: event.target.value,
    });
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    // Here you would typically send the form data to your API
    console.log('Support ticket submitted:', formData);
    setSubmitted(true);
  };

  const contactMethods = [
    {
      title: 'Live Chat',
      description: 'Get instant help from our support team',
      icon: <Chat />,
      availability: 'Available 24/7',
      action: 'Start Chat',
      available: true,
      color: 'primary',
    },
    {
      title: 'Email Support',
      description: 'Send us a detailed message',
      icon: <Email />,
      availability: 'Response within 24 hours',
      action: 'Send Email',
      available: true,
      color: 'secondary',
    },
    {
      title: 'Phone Support',
      description: 'Speak directly with our team',
      icon: <Phone />,
      availability: 'Mon-Fri, 9AM-6PM EST',
      action: 'Call Now',
      available: true,
      color: 'success',
    },
    {
      title: 'Schedule Call',
      description: 'Book a dedicated support session',
      icon: <Schedule />,
      availability: 'Available slots this week',
      action: 'Book Call',
      available: true,
      color: 'info',
    },
  ];

  const categories = [
    'Technical Issue',
    'Billing Question',
    'Account Management',
    'Campaign Support',
    'Analytics Help',
    'Feature Request',
    'General Inquiry',
  ];

  if (submitted) {
    return (
      <Box sx={{ p: 3 }}>
        <Card sx={{ maxWidth: 600, mx: 'auto', textAlign: 'center' }}>
          <CardContent sx={{ p: 4 }}>
            <CheckCircle sx={{ fontSize: 64, color: 'success.main', mb: 2 }} />
            <Typography variant="h4" gutterBottom>
              Support Ticket Submitted
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
              Thank you for contacting us! We've received your support request and will get back to you within 24 hours.
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              Ticket ID: #SUP-{Date.now().toString().slice(-6)}
            </Typography>
            <Button
              variant="contained"
              onClick={() => setSubmitted(false)}
              sx={{ mr: 2 }}
            >
              Submit Another Ticket
            </Button>
            <Button variant="outlined">
              View My Tickets
            </Button>
          </CardContent>
        </Card>
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <ContactSupport />
        Contact Support
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
        Need help? Choose your preferred way to get in touch with our support team.
      </Typography>

      <Grid container spacing={3}>
        {/* Contact Methods */}
        <Grid size={{ xs: 12, md: 4 }}>
          <Typography variant="h6" gutterBottom>
            Contact Methods
          </Typography>
          {contactMethods.map((method, index) => (
            <Card key={index} sx={{ mb: 2 }}>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                  <Avatar sx={{ bgcolor: `${method.color}.main` }}>
                    {method.icon}
                  </Avatar>
                  <Box sx={{ flex: 1 }}>
                    <Typography variant="subtitle1">
                      {method.title}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {method.description}
                    </Typography>
                  </Box>
                </Box>
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 2 }}>
                  {method.availability}
                </Typography>
                <Button
                  variant="outlined"
                  size="small"
                  fullWidth
                  disabled={!method.available}
                  color={method.color as any}
                >
                  {method.action}
                </Button>
              </CardContent>
            </Card>
          ))}
        </Grid>

        {/* Support Form */}
        <Grid size={{ xs: 12, md: 8 }}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Submit a Support Ticket
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                Fill out the form below and we'll get back to you as soon as possible.
              </Typography>

              <form onSubmit={handleSubmit}>
                <Grid container spacing={2}>
                  <Grid size={{ xs: 12, md: 6 }}>
                    <TextField
                      fullWidth
                      label="Your Name"
                      value={formData.name}
                      onChange={handleInputChange('name')}
                      required
                    />
                  </Grid>
                  <Grid size={{ xs: 12, md: 6 }}>
                    <TextField
                      fullWidth
                      label="Email Address"
                      type="email"
                      value={formData.email}
                      onChange={handleInputChange('email')}
                      required
                    />
                  </Grid>
                  <Grid size={{ xs: 12, md: 6 }}>
                    <FormControl fullWidth required>
                      <InputLabel>Category</InputLabel>
                      <Select
                        value={formData.category}
                        onChange={handleInputChange('category')}
                        label="Category"
                      >
                        {categories.map((category) => (
                          <MenuItem key={category} value={category}>
                            {category}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </Grid>
                  <Grid size={{ xs: 12, md: 6 }}>
                    <FormControl fullWidth>
                      <InputLabel>Priority</InputLabel>
                      <Select
                        value={formData.priority}
                        onChange={handleInputChange('priority')}
                        label="Priority"
                      >
                        <MenuItem value="low">Low</MenuItem>
                        <MenuItem value="medium">Medium</MenuItem>
                        <MenuItem value="high">High</MenuItem>
                        <MenuItem value="urgent">Urgent</MenuItem>
                      </Select>
                    </FormControl>
                  </Grid>
                  <Grid size={{ xs: 12 }}>
                    <TextField
                      fullWidth
                      label="Subject"
                      value={formData.subject}
                      onChange={handleInputChange('subject')}
                      required
                    />
                  </Grid>
                  <Grid size={{ xs: 12 }}>
                    <TextField
                      fullWidth
                      label="Message"
                      multiline
                      rows={6}
                      value={formData.message}
                      onChange={handleInputChange('message')}
                      placeholder="Please describe your issue or question in detail..."
                      required
                    />
                  </Grid>
                  <Grid size={{ xs: 12 }}>
                    <Alert severity="info" sx={{ mb: 2 }}>
                      <Typography variant="body2">
                        <strong>Before submitting:</strong> Please check our Help Center for common solutions, 
                        or try our live chat for immediate assistance.
                      </Typography>
                    </Alert>
                  </Grid>
                  <Grid size={{ xs: 12 }}>
                    <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
                      <Button variant="outlined">
                        Save as Draft
                      </Button>
                      <Button
                        type="submit"
                        variant="contained"
                        startIcon={<Send />}
                      >
                        Submit Ticket
                      </Button>
                    </Box>
                  </Grid>
                </Grid>
              </form>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Quick Tips */}
      <Card sx={{ mt: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Quick Tips for Faster Support
          </Typography>
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, md: 4 }}>
              <Paper sx={{ p: 2, textAlign: 'center' }}>
                <Typography variant="subtitle2" gutterBottom>
                  Be Specific
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Include error messages, screenshots, and step-by-step details
                </Typography>
              </Paper>
            </Grid>
            <Grid size={{ xs: 12, md: 4 }}>
              <Paper sx={{ p: 2, textAlign: 'center' }}>
                <Typography variant="subtitle2" gutterBottom>
                  Check Documentation
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Many questions are answered in our Help Center and guides
                </Typography>
              </Paper>
            </Grid>
            <Grid size={{ xs: 12, md: 4 }}>
              <Paper sx={{ p: 2, textAlign: 'center' }}>
                <Typography variant="subtitle2" gutterBottom>
                  Choose Right Priority
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Use "Urgent" only for critical issues affecting your business
                </Typography>
              </Paper>
            </Grid>
          </Grid>
        </CardContent>
      </Card>
    </Box>
  );
};

export default ContactSupportPage;
