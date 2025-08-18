import React, { useState, useRef, useEffect } from 'react';
import {
  Box,
  Grid,
  Typography,
  Card,
  CardContent,
  Button,
  TextField,
  IconButton,
  Avatar,
  Chip,
  Paper,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Divider,
  Tab,
  Tabs,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  SelectChangeEvent,
  CircularProgress,
  Alert,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  LinearProgress,
} from '@mui/material';
import {
  Send,
  SmartToy,
  Person,
  TrendingUp,
  Lightbulb,
  Assessment,
  Campaign,
  AttachMoney,
  Speed,
  ExpandMore,
  Refresh,
  Download,
  Share,
  BookmarkBorder,
  ThumbUp,
  ThumbDown,
  ContentCopy,
  AutoAwesome,
  Psychology,
  Insights,
  Timeline,
  BarChart,
  PieChart,
  ShowChart,
} from '@mui/icons-material';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import StatsCard from '../../components/common/StatsCard';
import { apiClient } from '../../services/api';
import { useAuthStore } from '../../stores/authStore';

interface Message {
  id: string;
  type: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  suggestions?: Suggestion[];
  insights?: Insight[];
  attachments?: Attachment[];
}

interface Suggestion {
  id: string;
  type: 'optimization' | 'budget' | 'targeting' | 'creative' | 'keyword';
  title: string;
  description: string;
  impact: 'high' | 'medium' | 'low';
  effort: 'low' | 'medium' | 'high';
  estimatedImprovement: string;
  actionable: boolean;
}

interface Insight {
  id: string;
  type: 'performance' | 'trend' | 'anomaly' | 'opportunity';
  title: string;
  description: string;
  data: any;
  confidence: number;
  priority: 'high' | 'medium' | 'low';
}

interface Attachment {
  id: string;
  type: 'chart' | 'report' | 'recommendation';
  title: string;
  url: string;
  preview?: string;
}

interface AIAnalysis {
  campaignHealth: {
    score: number;
    status: 'excellent' | 'good' | 'needs_attention' | 'critical';
    factors: {
      performance: number;
      budget_utilization: number;
      targeting_efficiency: number;
      creative_performance: number;
    };
  };
  recommendations: Suggestion[];
  insights: Insight[];
  quickActions: QuickAction[];
}

interface QuickAction {
  id: string;
  title: string;
  description: string;
  action: string;
  icon: string;
  category: 'optimization' | 'analysis' | 'reporting';
}

const AIAssistant: React.FC = () => {
  const { user } = useAuthStore();
  const queryClient = useQueryClient();
  const [currentTab, setCurrentTab] = useState(0);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [selectedCampaign, setSelectedCampaign] = useState('');
  const [analysisType, setAnalysisType] = useState('general');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Fetch AI analysis data
  const { data: aiAnalysis, isLoading } = useQuery({
    queryKey: ['ai-analysis', selectedCampaign, analysisType],
    queryFn: async (): Promise<AIAnalysis> => {
      const response = await apiClient.get('/ai/analysis', {
        params: {
          campaign_id: selectedCampaign,
          analysis_type: analysisType,
        },
      });
      return response.data.data;
    },
    staleTime: 5 * 60 * 1000,
  });

  // Send message mutation
  const sendMessageMutation = useMutation({
    mutationFn: async (message: string) => {
      const response = await apiClient.post('/ai/chat', {
        message,
        campaign_id: selectedCampaign,
        context: {
          analysis_type: analysisType,
          user_role: user?.role,
        },
      });
      return response.data;
    },
    onSuccess: (data) => {
      const assistantMessage: Message = {
        id: Date.now().toString(),
        type: 'assistant',
        content: data.response,
        timestamp: new Date(),
        suggestions: data.suggestions,
        insights: data.insights,
        attachments: data.attachments,
      };
      setMessages(prev => [...prev, assistantMessage]);
      setIsTyping(false);
    },
    onError: () => {
      setIsTyping(false);
    },
  });

  const handleSendMessage = () => {
    if (!inputMessage.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      type: 'user',
      content: inputMessage,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setIsTyping(true);
    sendMessageMutation.mutate(inputMessage);
    setInputMessage('');
  };

  const handleQuickAction = (action: QuickAction) => {
    setInputMessage(action.description);
    handleSendMessage();
  };

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setCurrentTab(newValue);
  };

  const getImpactColor = (impact: string) => {
    switch (impact) {
      case 'high': return 'error';
      case 'medium': return 'warning';
      case 'low': return 'success';
      default: return 'default';
    }
  };

  const getHealthColor = (status: string) => {
    switch (status) {
      case 'excellent': return 'success';
      case 'good': return 'info';
      case 'needs_attention': return 'warning';
      case 'critical': return 'error';
      default: return 'default';
    }
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  if (isLoading) {
    return <LoadingSpinner variant="circular" size="large" message="Loading AI Assistant..." />;
  }

  return (
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box>
          <Typography variant="h4" gutterBottom>
            <AutoAwesome sx={{ mr: 1, verticalAlign: 'middle' }} />
            AI Assistant
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Get intelligent insights and optimization recommendations for your campaigns.
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <FormControl size="small" sx={{ minWidth: 200 }}>
            <InputLabel>Campaign</InputLabel>
            <Select
              value={selectedCampaign}
              label="Campaign"
              onChange={(e: SelectChangeEvent) => setSelectedCampaign(e.target.value)}
            >
              <MenuItem value="">All Campaigns</MenuItem>
              <MenuItem value="campaign1">Summer Sale 2024</MenuItem>
              <MenuItem value="campaign2">Brand Awareness Q1</MenuItem>
              <MenuItem value="campaign3">Product Launch</MenuItem>
            </Select>
          </FormControl>
          <FormControl size="small" sx={{ minWidth: 150 }}>
            <InputLabel>Analysis Type</InputLabel>
            <Select
              value={analysisType}
              label="Analysis Type"
              onChange={(e: SelectChangeEvent) => setAnalysisType(e.target.value)}
            >
              <MenuItem value="general">General</MenuItem>
              <MenuItem value="performance">Performance</MenuItem>
              <MenuItem value="optimization">Optimization</MenuItem>
              <MenuItem value="budget">Budget</MenuItem>
              <MenuItem value="targeting">Targeting</MenuItem>
            </Select>
          </FormControl>
        </Box>
      </Box>

      <Grid container spacing={3}>
        {/* AI Analysis Overview */}
        <Grid size={{ xs: 12, lg: 4 }}>
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                <Psychology sx={{ mr: 1, verticalAlign: 'middle' }} />
                Campaign Health Score
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <Box sx={{ position: 'relative', display: 'inline-flex' }}>
                  <CircularProgress
                    variant="determinate"
                    value={aiAnalysis?.campaignHealth.score || 0}
                    size={80}
                    thickness={4}
                    color={getHealthColor(aiAnalysis?.campaignHealth.status || 'good') as any}
                  />
                  <Box
                    sx={{
                      top: 0,
                      left: 0,
                      bottom: 0,
                      right: 0,
                      position: 'absolute',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Typography variant="h6" component="div">
                      {aiAnalysis?.campaignHealth.score || 0}
                    </Typography>
                  </Box>
                </Box>
                <Box sx={{ ml: 2 }}>
                  <Chip
                    label={aiAnalysis?.campaignHealth.status?.replace('_', ' ') || 'Good'}
                    color={getHealthColor(aiAnalysis?.campaignHealth.status || 'good') as any}
                    size="small"
                  />
                </Box>
              </Box>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                Health Factors:
              </Typography>
              <Box sx={{ mt: 2 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="body2">Performance</Typography>
                  <Typography variant="body2">
                    {aiAnalysis?.campaignHealth.factors.performance || 0}%
                  </Typography>
                </Box>
                <LinearProgress
                  variant="determinate"
                  value={aiAnalysis?.campaignHealth.factors.performance || 0}
                  sx={{ mb: 2 }}
                />
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="body2">Budget Utilization</Typography>
                  <Typography variant="body2">
                    {aiAnalysis?.campaignHealth.factors.budget_utilization || 0}%
                  </Typography>
                </Box>
                <LinearProgress
                  variant="determinate"
                  value={aiAnalysis?.campaignHealth.factors.budget_utilization || 0}
                  sx={{ mb: 2 }}
                />
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="body2">Targeting Efficiency</Typography>
                  <Typography variant="body2">
                    {aiAnalysis?.campaignHealth.factors.targeting_efficiency || 0}%
                  </Typography>
                </Box>
                <LinearProgress
                  variant="determinate"
                  value={aiAnalysis?.campaignHealth.factors.targeting_efficiency || 0}
                  sx={{ mb: 2 }}
                />
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="body2">Creative Performance</Typography>
                  <Typography variant="body2">
                    {aiAnalysis?.campaignHealth.factors.creative_performance || 0}%
                  </Typography>
                </Box>
                <LinearProgress
                  variant="determinate"
                  value={aiAnalysis?.campaignHealth.factors.creative_performance || 0}
                />
              </Box>
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                <Lightbulb sx={{ mr: 1, verticalAlign: 'middle' }} />
                Quick Actions
              </Typography>
              <List dense>
                {aiAnalysis?.quickActions?.map((action) => (
                  <ListItem
                    key={action.id}
                    component="button"
                    onClick={() => handleQuickAction(action)}
                    sx={{ borderRadius: 1, mb: 1 }}
                  >
                    <ListItemIcon>
                      {action.icon === 'trending_up' && <TrendingUp />}
                      {action.icon === 'assessment' && <Assessment />}
                      {action.icon === 'campaign' && <Campaign />}
                      {action.icon === 'attach_money' && <AttachMoney />}
                    </ListItemIcon>
                    <ListItemText
                      primary={action.title}
                      secondary={action.description}
                    />
                  </ListItem>
                ))}
              </List>
            </CardContent>
          </Card>
        </Grid>

        {/* Main Content */}
        <Grid size={{ xs: 12, lg: 8 }}>
          <Card sx={{ height: '70vh', display: 'flex', flexDirection: 'column' }}>
            <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
              <Tabs value={currentTab} onChange={handleTabChange}>
                <Tab label="Chat Assistant" />
                <Tab label="Recommendations" />
                <Tab label="Insights" />
              </Tabs>
            </Box>

            {currentTab === 0 && (
              <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
                {/* Messages */}
                <Box sx={{ flex: 1, overflow: 'auto', p: 2 }}>
                  {messages.length === 0 && (
                    <Box sx={{ textAlign: 'center', py: 4 }}>
                      <SmartToy sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
                      <Typography variant="h6" color="text.secondary" gutterBottom>
                        Welcome to AI Assistant
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Ask me anything about your campaigns, performance, or optimization strategies.
                      </Typography>
                    </Box>
                  )}
                  {messages.map((message) => (
                    <Box
                      key={message.id}
                      sx={{
                        display: 'flex',
                        mb: 2,
                        justifyContent: message.type === 'user' ? 'flex-end' : 'flex-start',
                      }}
                    >
                      <Box sx={{ display: 'flex', maxWidth: '80%' }}>
                        {message.type === 'assistant' && (
                          <Avatar sx={{ mr: 1, bgcolor: 'primary.main' }}>
                            <SmartToy />
                          </Avatar>
                        )}
                        <Paper
                          sx={{
                            p: 2,
                            bgcolor: message.type === 'user' ? 'primary.main' : 'grey.100',
                            color: message.type === 'user' ? 'white' : 'text.primary',
                          }}
                        >
                          <Typography variant="body2">{message.content}</Typography>
                          {message.suggestions && message.suggestions.length > 0 && (
                            <Box sx={{ mt: 2 }}>
                              <Typography variant="caption" gutterBottom>
                                Suggestions:
                              </Typography>
                              {message.suggestions.map((suggestion) => (
                                <Chip
                                  key={suggestion.id}
                                  label={suggestion.title}
                                  size="small"
                                  color={getImpactColor(suggestion.impact) as any}
                                  sx={{ mr: 1, mb: 1 }}
                                />
                              ))}
                            </Box>
                          )}
                        </Paper>
                        {message.type === 'user' && (
                          <Avatar sx={{ ml: 1, bgcolor: 'secondary.main' }}>
                            <Person />
                          </Avatar>
                        )}
                      </Box>
                    </Box>
                  ))}
                  {isTyping && (
                    <Box sx={{ display: 'flex', mb: 2 }}>
                      <Avatar sx={{ mr: 1, bgcolor: 'primary.main' }}>
                        <SmartToy />
                      </Avatar>
                      <Paper sx={{ p: 2, bgcolor: 'grey.100' }}>
                        <Typography variant="body2">AI is typing...</Typography>
                        <Box sx={{ display: 'flex', gap: 0.5, mt: 1 }}>
                          <Box
                            sx={{
                              width: 8,
                              height: 8,
                              borderRadius: '50%',
                              bgcolor: 'primary.main',
                              animation: 'pulse 1.5s ease-in-out infinite',
                            }}
                          />
                          <Box
                            sx={{
                              width: 8,
                              height: 8,
                              borderRadius: '50%',
                              bgcolor: 'primary.main',
                              animation: 'pulse 1.5s ease-in-out infinite 0.2s',
                            }}
                          />
                          <Box
                            sx={{
                              width: 8,
                              height: 8,
                              borderRadius: '50%',
                              bgcolor: 'primary.main',
                              animation: 'pulse 1.5s ease-in-out infinite 0.4s',
                            }}
                          />
                        </Box>
                      </Paper>
                    </Box>
                  )}
                  <div ref={messagesEndRef} />
                </Box>

                {/* Input */}
                <Box sx={{ p: 2, borderTop: 1, borderColor: 'divider' }}>
                  <Box sx={{ display: 'flex', gap: 1 }}>
                    <TextField
                      fullWidth
                      placeholder="Ask me about your campaigns..."
                      value={inputMessage}
                      onChange={(e) => setInputMessage(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                      disabled={sendMessageMutation.isPending}
                    />
                    <IconButton
                      color="primary"
                      onClick={handleSendMessage}
                      disabled={!inputMessage.trim() || sendMessageMutation.isPending}
                    >
                      <Send />
                    </IconButton>
                  </Box>
                </Box>
              </Box>
            )}

            {currentTab === 1 && (
              <Box sx={{ p: 2, overflow: 'auto' }}>
                <Typography variant="h6" gutterBottom>
                  AI Recommendations
                </Typography>
                {aiAnalysis?.recommendations?.map((recommendation) => (
                  <Accordion key={recommendation.id}>
                    <AccordionSummary expandIcon={<ExpandMore />}>
                      <Box sx={{ display: 'flex', alignItems: 'center', width: '100%' }}>
                        <Typography variant="subtitle1" sx={{ flexGrow: 1 }}>
                          {recommendation.title}
                        </Typography>
                        <Chip
                          label={`${recommendation.impact} impact`}
                          color={getImpactColor(recommendation.impact) as any}
                          size="small"
                          sx={{ mr: 1 }}
                        />
                        <Chip
                          label={`${recommendation.effort} effort`}
                          variant="outlined"
                          size="small"
                        />
                      </Box>
                    </AccordionSummary>
                    <AccordionDetails>
                      <Typography variant="body2" paragraph>
                        {recommendation.description}
                      </Typography>
                      <Alert severity="info" sx={{ mb: 2 }}>
                        <Typography variant="body2">
                          <strong>Estimated Improvement:</strong> {recommendation.estimatedImprovement}
                        </Typography>
                      </Alert>
                      {recommendation.actionable && (
                        <Button variant="contained" size="small">
                          Apply Recommendation
                        </Button>
                      )}
                    </AccordionDetails>
                  </Accordion>
                ))}
              </Box>
            )}

            {currentTab === 2 && (
              <Box sx={{ p: 2, overflow: 'auto' }}>
                <Typography variant="h6" gutterBottom>
                  AI Insights
                </Typography>
                <Grid container spacing={2}>
                  {aiAnalysis?.insights?.map((insight) => (
                    <Grid item xs={12} md={6} key={insight.id}>
                      <Card variant="outlined">
                        <CardContent>
                          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', mb: 2 }}>
                            <Typography variant="subtitle1" fontWeight="medium">
                              {insight.title}
                            </Typography>
                            <Chip
                              label={`${insight.confidence}% confidence`}
                              color={insight.confidence > 80 ? 'success' : insight.confidence > 60 ? 'warning' : 'error'}
                              size="small"
                            />
                          </Box>
                          <Typography variant="body2" color="text.secondary" paragraph>
                            {insight.description}
                          </Typography>
                          <Box sx={{ display: 'flex', gap: 1 }}>
                            <Chip
                              label={insight.type}
                              variant="outlined"
                              size="small"
                            />
                            <Chip
                              label={`${insight.priority} priority`}
                              color={insight.priority === 'high' ? 'error' : insight.priority === 'medium' ? 'warning' : 'success'}
                              size="small"
                            />
                          </Box>
                        </CardContent>
                      </Card>
                    </Grid>
                  ))}
                </Grid>
              </Box>
            )}
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default AIAssistant;