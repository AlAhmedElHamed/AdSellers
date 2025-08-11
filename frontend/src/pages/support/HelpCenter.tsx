import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Button,
  TextField,
  Grid,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Chip,
  InputAdornment,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Paper,
  Divider,
  Avatar,
} from '@mui/material';
import {
  Search,
  ExpandMore,
  Help,
  QuestionAnswer,
  VideoLibrary,
  Article,
  ContactSupport,
  Phone,
  Email,
  Chat,
  School,
  TrendingUp,
  Campaign,
  Analytics,
  Settings,
} from '@mui/icons-material';
import { useQuery } from '@tanstack/react-query';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { apiClient } from '../../services/api';
import { useAuthStore } from '../../stores/authStore';

const HelpCenter: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const { user } = useAuthStore();

  // Fetch help articles
  const {
    data: helpData,
    isLoading,
    error,
  } = useQuery({
    queryKey: ['help-articles', searchTerm, selectedCategory],
    queryFn: () =>
      apiClient.get('/support/help', {
        params: {
          search: searchTerm,
          category: selectedCategory,
        },
      }).then(res => res.data),
  });

  const articles = helpData?.articles || [];
  const faqs = helpData?.faqs || [];
  const categories = helpData?.categories || [];

  // Sample data
  const sampleCategories = [
    { id: 'getting-started', name: 'Getting Started', icon: <School />, count: 12 },
    { id: 'campaigns', name: 'Campaign Management', icon: <Campaign />, count: 18 },
    { id: 'analytics', name: 'Analytics & Reporting', icon: <Analytics />, count: 15 },
    { id: 'billing', name: 'Billing & Payments', icon: <TrendingUp />, count: 8 },
    { id: 'settings', name: 'Account Settings', icon: <Settings />, count: 10 },
  ];

  const sampleFAQs = [
    {
      id: 1,
      question: 'How do I create my first campaign?',
      answer: 'To create your first campaign, navigate to the Campaigns section and click the "Create Campaign" button. Follow the step-by-step wizard to set up your campaign objectives, targeting, budget, and creative assets.',
      category: 'getting-started',
    },
    {
      id: 2,
      question: 'How can I track campaign performance?',
      answer: 'You can track campaign performance in the Analytics section. View real-time metrics including impressions, clicks, conversions, and ROI. Use the date range selector to analyze performance over specific periods.',
      category: 'analytics',
    },
    {
      id: 3,
      question: 'What payment methods are accepted?',
      answer: 'We accept all major credit cards (Visa, MasterCard, American Express), PayPal, and bank transfers. You can manage your payment methods in the Billing section of your account.',
      category: 'billing',
    },
    {
      id: 4,
      question: 'How do I add team members to my account?',
      answer: 'To add team members, go to Team Management in your dashboard. Click "Invite Member" and enter their email address. You can assign different roles and permissions based on their responsibilities.',
      category: 'settings',
    },
    {
      id: 5,
      question: 'Can I pause or stop a campaign?',
      answer: 'Yes, you can pause or stop campaigns at any time. In the Campaigns section, use the action menu next to each campaign to pause, resume, or stop campaigns. Paused campaigns can be resumed later.',
      category: 'campaigns',
    },
  ];

  const sampleArticles = [
    {
      id: 1,
      title: 'Complete Guide to Campaign Optimization',
      excerpt: 'Learn advanced techniques to optimize your campaigns for better performance and ROI.',
      category: 'campaigns',
      readTime: '8 min read',
      views: 1250,
    },
    {
      id: 2,
      title: 'Understanding Analytics Dashboard',
      excerpt: 'A comprehensive guide to interpreting your campaign analytics and making data-driven decisions.',
      category: 'analytics',
      readTime: '6 min read',
      views: 980,
    },
    {
      id: 3,
      title: 'Setting Up Your First Campaign',
      excerpt: 'Step-by-step tutorial for creating and launching your first advertising campaign.',
      category: 'getting-started',
      readTime: '10 min read',
      views: 2100,
    },
  ];

  const contactOptions = [
    {
      title: 'Live Chat',
      description: 'Get instant help from our support team',
      icon: <Chat />,
      action: 'Start Chat',
      available: true,
    },
    {
      title: 'Email Support',
      description: 'Send us a detailed message',
      icon: <Email />,
      action: 'Send Email',
      available: true,
    },
    {
      title: 'Phone Support',
      description: 'Speak directly with our experts',
      icon: <Phone />,
      action: 'Call Now',
      available: false,
    },
  ];

  const filteredFAQs = selectedCategory === 'all' 
    ? sampleFAQs 
    : sampleFAQs.filter(faq => faq.category === selectedCategory);

  const filteredArticles = selectedCategory === 'all'
    ? sampleArticles
    : sampleArticles.filter(article => article.category === selectedCategory);

  if (isLoading) {
    return <LoadingSpinner />;
  }

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ mb: 4, textAlign: 'center' }}>
        <Typography variant="h3" component="h1" gutterBottom>
          Help Center
        </Typography>
        <Typography variant="h6" color="text.secondary" gutterBottom>
          Find answers to your questions and get the help you need
        </Typography>
        
        {/* Search Bar */}
        <Box sx={{ mt: 3, maxWidth: 600, mx: 'auto' }}>
          <TextField
            fullWidth
            placeholder="Search for help articles, FAQs, and guides..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search />
                </InputAdornment>
              ),
            }}
            sx={{ 
              '& .MuiOutlinedInput-root': {
                borderRadius: 3,
                backgroundColor: 'background.paper',
              }
            }}
          />
        </Box>
      </Box>

      <Grid container spacing={3}>
        {/* Categories */}
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Categories
              </Typography>
              <List>
                <ListItemButton
                  selected={selectedCategory === 'all'}
                  onClick={() => setSelectedCategory('all')}
                >
                  <ListItemIcon>
                    <Help />
                  </ListItemIcon>
                  <ListItemText primary="All Topics" />
                </ListItemButton>
                {sampleCategories.map((category) => (
                  <ListItemButton
                    key={category.id}
                    selected={selectedCategory === category.id}
                    onClick={() => setSelectedCategory(category.id)}
                  >
                    <ListItemIcon>
                      {category.icon}
                    </ListItemIcon>
                    <ListItemText 
                      primary={category.name}
                      secondary={`${category.count} articles`}
                    />
                  </ListItemButton>
                ))}
              </List>
            </CardContent>
          </Card>

          {/* Contact Support */}
          <Card sx={{ mt: 3 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <ContactSupport />
                Contact Support
              </Typography>
              {contactOptions.map((option, index) => (
                <Box key={index} sx={{ mb: 2 }}>
                  <Paper sx={{ p: 2, opacity: option.available ? 1 : 0.6 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1 }}>
                      <Avatar sx={{ bgcolor: 'primary.main', width: 32, height: 32 }}>
                        {option.icon}
                      </Avatar>
                      <Box sx={{ flex: 1 }}>
                        <Typography variant="subtitle2">
                          {option.title}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {option.description}
                        </Typography>
                      </Box>
                    </Box>
                    <Button
                      variant="outlined"
                      size="small"
                      fullWidth
                      disabled={!option.available}
                    >
                      {option.action}
                    </Button>
                  </Paper>
                </Box>
              ))}
            </CardContent>
          </Card>
        </Grid>

        {/* Main Content */}
        <Grid item xs={12} md={9}>
          {/* Popular Articles */}
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Article />
                Popular Articles
              </Typography>
              <Grid container spacing={2}>
                {filteredArticles.map((article) => (
                  <Grid item xs={12} md={6} key={article.id}>
                    <Paper sx={{ p: 2, height: '100%', cursor: 'pointer', '&:hover': { bgcolor: 'action.hover' } }}>
                      <Typography variant="subtitle1" gutterBottom>
                        {article.title}
                      </Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                        {article.excerpt}
                      </Typography>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Chip label={article.readTime} size="small" variant="outlined" />
                        <Typography variant="caption" color="text.secondary">
                          {article.views} views
                        </Typography>
                      </Box>
                    </Paper>
                  </Grid>
                ))}
              </Grid>
            </CardContent>
          </Card>

          {/* FAQs */}
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <QuestionAnswer />
                Frequently Asked Questions
              </Typography>
              {filteredFAQs.map((faq) => (
                <Accordion key={faq.id}>
                  <AccordionSummary expandIcon={<ExpandMore />}>
                    <Typography variant="subtitle1">
                      {faq.question}
                    </Typography>
                  </AccordionSummary>
                  <AccordionDetails>
                    <Typography variant="body2" color="text.secondary">
                      {faq.answer}
                    </Typography>
                  </AccordionDetails>
                </Accordion>
              ))}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default HelpCenter;