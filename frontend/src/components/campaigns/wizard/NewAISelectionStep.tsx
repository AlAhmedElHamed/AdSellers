import React from 'react';
import {
  Box,
  Typography,
  Button,
  Card,
  CardContent,
  Chip,
} from '@mui/material';
import { useFormContext } from 'react-hook-form';
import { Sparkles, Zap, Settings } from 'lucide-react';

interface CampaignModeOption {
  id: string;
  title: string;
  description: string;
  features: string[];
  icon: React.ComponentType<any>;
  recommended?: boolean;
  badge?: string;
}

const NewAISelectionStep: React.FC = () => {
  const { setValue, watch } = useFormContext();
  const selectedMode = watch('aiMode');

  const campaignModes: CampaignModeOption[] = [
    {
      id: 'smart-wizard',
      title: 'Smart Campaign Wizard',
      description: 'AI analyzes your website and creates optimized campaigns with smart decision flows',
      features: [
        'Website analysis & business insights',
        'AI-generated campaign recommendations',
        'Apply All / Customize / Generate Alternative options',
        'Real-time performance predictions',
        'One-click deployment'
      ],
      icon: Sparkles,
      recommended: true,
      badge: 'NEW'
    },
    {
      id: 'ai-generate',
      title: 'AI Generate',
      description: 'Let AI create your entire campaign automatically based on your goals',
      features: [
        'Fully automated campaign creation',
        'AI-optimized targeting and budgets',
        'Smart creative generation',
        'Platform-specific optimization'
      ],
      icon: Zap,
    },
    {
      id: 'manual-ai-suggest',
      title: 'Manual with AI Assist',
      description: 'Create campaigns manually with AI suggestions at each step',
      features: [
        'Step-by-step manual control',
        'AI suggestions and recommendations',
        'Real-time optimization tips',
        'Custom targeting and budgets'
      ],
      icon: Settings,
    }
  ];

  const handleModeSelect = (mode: string) => {
    setValue('aiMode', mode);
    
    if (mode === 'smart-wizard') {
      setValue('useSmartWizard', true);
      setValue('useAIGeneration', true);
      setValue('useAISuggestions', true);
    } else if (mode === 'ai-generate') {
      setValue('useSmartWizard', false);
      setValue('useAIGeneration', true);
      setValue('useAISuggestions', true);
    } else if (mode === 'manual-ai-suggest') {
      setValue('useSmartWizard', false);
      setValue('useAIGeneration', false);
      setValue('useAISuggestions', true);
    }
  };

  return (
    <Box sx={{ py: 4 }}>
      <Box sx={{ textAlign: 'center', mb: 6 }}>
        <Typography variant="h4" fontWeight="bold" sx={{ mb: 2 }}>
          How would you like to create your campaign?
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Choose your preferred approach. Our AI can help you create campaigns faster or guide you through each step.
        </Typography>
      </Box>

      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, maxWidth: 800, mx: 'auto' }}>
        {campaignModes.map((mode) => {
          const Icon = mode.icon;
          const isSelected = selectedMode === mode.id;
          
          return (
            <Card
              key={mode.id}
              sx={{
                cursor: 'pointer',
                border: isSelected ? '2px solid #ff9500' : '2px solid transparent',
                borderRadius: 2,
                transition: 'all 0.2s ease-in-out',
                '&:hover': {
                  borderColor: '#ff9500',
                  transform: 'translateY(-2px)',
                  boxShadow: '0 8px 25px rgba(255, 149, 0, 0.15)',
                },
                bgcolor: isSelected ? 'rgba(255, 149, 0, 0.05)' : 'white',
              }}
              onClick={() => handleModeSelect(mode.id)}
            >
              <CardContent sx={{ p: 4 }}>
                <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 3 }}>
                  <Box
                    sx={{
                      p: 2,
                      borderRadius: 2,
                      bgcolor: isSelected ? '#ff9500' : 'rgba(255, 149, 0, 0.1)',
                      color: isSelected ? 'white' : '#ff9500',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Icon size={24} />
                  </Box>
                  
                  <Box sx={{ flex: 1 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1 }}>
                      <Typography variant="h6" fontWeight="bold">
                        {mode.title}
                      </Typography>
                      {mode.recommended && (
                        <Chip
                          label="RECOMMENDED"
                          size="small"
                          sx={{
                            bgcolor: '#28a745',
                            color: 'white',
                            fontWeight: 'bold',
                            fontSize: '0.7rem',
                          }}
                        />
                      )}
                      {mode.badge && (
                        <Chip
                          label={mode.badge}
                          size="small"
                          sx={{
                            bgcolor: '#ff9500',
                            color: 'white',
                            fontWeight: 'bold',
                            fontSize: '0.7rem',
                          }}
                        />
                      )}
                    </Box>
                    
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                      {mode.description}
                    </Typography>
                    
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                      {mode.features.map((feature, index) => (
                        <Typography
                          key={index}
                          variant="caption"
                          sx={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 0.5,
                            color: 'text.secondary',
                            '&:before': {
                              content: '"✓"',
                              color: '#28a745',
                              fontWeight: 'bold',
                            },
                          }}
                        >
                          {feature}
                        </Typography>
                      ))}
                    </Box>
                  </Box>
                  
                  <Box
                    sx={{
                      width: 20,
                      height: 20,
                      borderRadius: '50%',
                      border: isSelected ? '6px solid #ff9500' : '2px solid #e0e0e0',
                      bgcolor: isSelected ? 'white' : 'transparent',
                      transition: 'all 0.2s ease-in-out',
                    }}
                  />
                </Box>
              </CardContent>
            </Card>
          );
        })}
      </Box>
    </Box>
  );
};

export { NewAISelectionStep };
