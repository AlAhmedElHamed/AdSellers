import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { aiServiceManager } from '../../services/ai/AIServiceManager';
import { Loader2, TrendingUp, TrendingDown, AlertTriangle, CheckCircle, BarChart3, Target, DollarSign, Clock, Shield } from 'lucide-react';
import { cn } from '@/lib/utils';

// Types for alternative strategy generation
interface AlternativeStrategy {
  id: string;
  priority: string;
  name: string;
  description: string;
  strategy: string;
  recommendations: any[];
  performancePrediction: {
    expectedROI: number;
    riskLevel: 'low' | 'medium' | 'high';
    confidenceScore: number;
    estimatedTimeToProfit: number;
    projectedConversions: number;
    costPerAcquisition: number;
  };
  comparison: {
    vsOriginal: {
      budgetDifference: number;
      timelineDifference: number;
      complexityScore: number;
      riskDifference: number;
    };
  };
  keyDifferences: string[];
  tradeOffs: {
    pros: string[];
    cons: string[];
  };
}

interface ComparisonMatrix {
  criteria: string[];
  scores: {
    id: string;
    priority: string;
    scores: {
      roi: number;
      risk: number;
      timeline: number;
      budget: number;
      complexity: number;
    };
  }[];
}

interface GenerateAlternativeWizardProps {
  originalPlan: any;
  onAlternativeSelected: (alternative: AlternativeStrategy) => void;
  onCancel: () => void;
}

const PRIORITY_OPTIONS = [
  { value: 'aggressive', label: 'More Aggressive', icon: '🚀', description: 'Higher budgets, broader reach, faster scaling' },
  { value: 'conservative', label: 'More Conservative', icon: '🛡️', description: 'Lower risk, proven strategies, gradual growth' },
  { value: 'audience', label: 'Different Audience', icon: '🎯', description: 'Alternative targeting approaches and demographics' },
  { value: 'budget', label: 'Different Budget', icon: '💰', description: 'Scale up/down scenarios with budget optimization' },
  { value: 'platform', label: 'Different Platform Mix', icon: '🔄', description: 'Emphasis shifts across advertising platforms' }
];

const RISK_COLORS = {
  low: 'text-green-600 bg-green-50 border-green-200',
  medium: 'text-yellow-600 bg-yellow-50 border-yellow-200',
  high: 'text-red-600 bg-red-50 border-red-200'
};

const RISK_ICONS = {
  low: Shield,
  medium: AlertTriangle,
  high: AlertTriangle
};

export const GenerateAlternativeWizard: React.FC<GenerateAlternativeWizardProps> = ({
  originalPlan,
  onAlternativeSelected,
  onCancel
}) => {
  const [currentStep, setCurrentStep] = useState(1);
  const [selectedPriorities, setSelectedPriorities] = useState<string[]>([]);
  const [alternatives, setAlternatives] = useState<AlternativeStrategy[]>([]);
  const [comparisonMatrix, setComparisonMatrix] = useState<ComparisonMatrix | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedAlternative, setSelectedAlternative] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState('overview');

  const generateAlternatives = async () => {
    if (selectedPriorities.length === 0) {
      setError('Please select at least one priority focus');
      return;
    }

    setIsGenerating(true);
    setError(null);

    try {
      const result = await aiServiceManager.generateAlternativeStrategies(
        originalPlan,
        selectedPriorities
      );

      setAlternatives(result.alternatives);
      setComparisonMatrix(result.comparison.matrix);
      setCurrentStep(2);
    } catch (err: any) {
      setError(err.message || 'Failed to generate alternative strategies');
    } finally {
      setIsGenerating(false);
    }
  };

  const handlePriorityToggle = (priority: string) => {
    setSelectedPriorities(prev => 
      prev.includes(priority)
        ? prev.filter(p => p !== priority)
        : [...prev, priority]
    );
  };

  const formatPercentage = (value: number) => {
    return `${(value * 100).toFixed(1)}%`;
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value);
  };

  const getRiskIcon = (riskLevel: 'low' | 'medium' | 'high') => {
    const Icon = RISK_ICONS[riskLevel];
    return <Icon className="w-4 h-4" />;
  };

  const renderStep1 = () => (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Generate Alternative Strategies</h2>
        <p className="text-gray-600 max-w-2xl mx-auto">
          Select your priority focus areas to generate alternative campaign strategies. 
          AI will create distinct approaches optimized for your chosen priorities.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {PRIORITY_OPTIONS.map((option) => (
          <Card 
            key={option.value}
            className={cn(
              "cursor-pointer transition-all duration-200 hover:shadow-md",
              selectedPriorities.includes(option.value)
                ? "ring-2 ring-blue-500 bg-blue-50"
                : "hover:bg-gray-50"
            )}
            onClick={() => handlePriorityToggle(option.value)}
          >
            <CardContent className="p-4">
              <div className="flex items-start space-x-3">
                <div className="text-2xl">{option.icon}</div>
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900 mb-1">{option.label}</h3>
                  <p className="text-sm text-gray-600">{option.description}</p>
                </div>
                {selectedPriorities.includes(option.value) && (
                  <CheckCircle className="w-5 h-5 text-blue-500" />
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {selectedPriorities.length > 0 && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h4 className="font-medium text-blue-900 mb-2">Selected Priorities:</h4>
          <div className="flex flex-wrap gap-2">
            {selectedPriorities.map(priority => {
              const option = PRIORITY_OPTIONS.find(opt => opt.value === priority);
              return (
                <Badge key={priority} variant="secondary" className="bg-blue-100 text-blue-800">
                  {option?.icon} {option?.label}
                </Badge>
              );
            })}
          </div>
        </div>
      )}

      {error && (
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <div className="flex justify-between pt-4">
        <Button variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button 
          onClick={generateAlternatives}
          disabled={selectedPriorities.length === 0 || isGenerating}
        >
          {isGenerating ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Generating Alternatives...
            </>
          ) : (
            'Generate Alternatives'
          )}
        </Button>
      </div>
    </div>
  );

  const renderAlternativeCard = (alternative: AlternativeStrategy) => {
    const isSelected = selectedAlternative === alternative.id;
    const RiskIcon = RISK_ICONS[alternative.performancePrediction.riskLevel];

    return (
      <Card 
        key={alternative.id}
        className={cn(
          "cursor-pointer transition-all duration-200",
          isSelected ? "ring-2 ring-blue-500 bg-blue-50" : "hover:shadow-md"
        )}
        onClick={() => setSelectedAlternative(alternative.id)}
      >
        <CardHeader>
          <div className="flex items-start justify-between">
            <div>
              <CardTitle className="text-lg">{alternative.priority.charAt(0).toUpperCase() + alternative.priority.slice(1)} Strategy</CardTitle>
              <CardDescription className="mt-1">{alternative.description}</CardDescription>
            </div>
            <Badge className={cn("border", RISK_COLORS[alternative.performancePrediction.riskLevel])}>
              <RiskIcon className="w-3 h-3 mr-1" />
              {alternative.performancePrediction.riskLevel.toUpperCase()} RISK
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div className="flex items-center space-x-2">
              <TrendingUp className="w-4 h-4 text-green-600" />
              <div>
                <p className="text-sm text-gray-600">Expected ROI</p>
                <p className="font-semibold text-green-600">{formatPercentage(alternative.performancePrediction.expectedROI)}</p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Target className="w-4 h-4 text-blue-600" />
              <div>
                <p className="text-sm text-gray-600">Confidence</p>
                <p className="font-semibold text-blue-600">{formatPercentage(alternative.performancePrediction.confidenceScore)}</p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <DollarSign className="w-4 h-4 text-purple-600" />
              <div>
                <p className="text-sm text-gray-600">Cost per Acquisition</p>
                <p className="font-semibold text-purple-600">{formatCurrency(alternative.performancePrediction.costPerAcquisition)}</p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Clock className="w-4 h-4 text-orange-600" />
              <div>
                <p className="text-sm text-gray-600">Time to Profit</p>
                <p className="font-semibold text-orange-600">{alternative.performancePrediction.estimatedTimeToProfit} days</p>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <div>
              <h4 className="font-medium text-gray-900 mb-2">Key Differences vs Original:</h4>
              <ul className="text-sm text-gray-600 space-y-1">
                {alternative.keyDifferences?.slice(0, 3).map((diff, index) => (
                  <li key={index} className="flex items-start space-x-2">
                    <span className="text-blue-500 mt-1">•</span>
                    <span>{diff}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <h5 className="font-medium text-green-700 mb-1">Pros:</h5>
                <ul className="text-xs text-gray-600 space-y-1">
                  {alternative.tradeOffs?.pros?.slice(0, 2).map((pro, index) => (
                    <li key={index}>• {pro}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h5 className="font-medium text-red-700 mb-1">Cons:</h5>
                <ul className="text-xs text-gray-600 space-y-1">
                  {alternative.tradeOffs?.cons?.slice(0, 2).map((con, index) => (
                    <li key={index}>• {con}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {isSelected && (
            <div className="mt-4 pt-4 border-t">
              <Button 
                className="w-full"
                onClick={() => onAlternativeSelected(alternative)}
              >
                Select This Strategy
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    );
  };

  const renderComparisonMatrix = () => {
    if (!comparisonMatrix) return null;

    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <BarChart3 className="w-5 h-5" />
            <span>Strategy Comparison Matrix</span>
          </CardTitle>
          <CardDescription>
            Compare all alternatives across key performance criteria
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-2 px-3 font-medium text-gray-900">Strategy</th>
                  {comparisonMatrix.criteria.map(criterion => (
                    <th key={criterion} className="text-center py-2 px-3 font-medium text-gray-900">
                      {criterion}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {comparisonMatrix.scores.map(score => {
                  const alternative = alternatives.find(alt => alt.id === score.id);
                  return (
                    <tr key={score.id} className="border-b hover:bg-gray-50">
                      <td className="py-3 px-3">
                        <div className="font-medium text-gray-900">
                          {score.priority.charAt(0).toUpperCase() + score.priority.slice(1)}
                        </div>
                        <div className="text-sm text-gray-600">
                          {alternative?.performancePrediction.riskLevel} risk
                        </div>
                      </td>
                      <td className="text-center py-3 px-3">
                        <div className="flex items-center justify-center">
                          <div className="w-16 bg-gray-200 rounded-full h-2 mr-2">
                            <div 
                              className="bg-green-500 h-2 rounded-full" 
                              style={{ width: `${score.scores.roi * 100}%` }}
                            />
                          </div>
                          <span className="text-sm font-medium">{Math.round(score.scores.roi * 100)}</span>
                        </div>
                      </td>
                      <td className="text-center py-3 px-3">
                        <div className="flex items-center justify-center">
                          <div className="w-16 bg-gray-200 rounded-full h-2 mr-2">
                            <div 
                              className="bg-blue-500 h-2 rounded-full" 
                              style={{ width: `${score.scores.risk * 100}%` }}
                            />
                          </div>
                          <span className="text-sm font-medium">{Math.round(score.scores.risk * 100)}</span>
                        </div>
                      </td>
                      <td className="text-center py-3 px-3">
                        <div className="flex items-center justify-center">
                          <div className="w-16 bg-gray-200 rounded-full h-2 mr-2">
                            <div 
                              className="bg-purple-500 h-2 rounded-full" 
                              style={{ width: `${score.scores.timeline * 100}%` }}
                            />
                          </div>
                          <span className="text-sm font-medium">{Math.round(score.scores.timeline * 100)}</span>
                        </div>
                      </td>
                      <td className="text-center py-3 px-3">
                        <div className="flex items-center justify-center">
                          <div className="w-16 bg-gray-200 rounded-full h-2 mr-2">
                            <div 
                              className="bg-orange-500 h-2 rounded-full" 
                              style={{ width: `${score.scores.budget * 100}%` }}
                            />
                          </div>
                          <span className="text-sm font-medium">{Math.round(score.scores.budget * 100)}</span>
                        </div>
                      </td>
                      <td className="text-center py-3 px-3">
                        <div className="flex items-center justify-center">
                          <div className="w-16 bg-gray-200 rounded-full h-2 mr-2">
                            <div 
                              className="bg-red-500 h-2 rounded-full" 
                              style={{ width: `${score.scores.complexity * 100}%` }}
                            />
                          </div>
                          <span className="text-sm font-medium">{Math.round(score.scores.complexity * 100)}</span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    );
  };

  const renderStep2 = () => (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Alternative Strategies Generated</h2>
        <p className="text-gray-600">
          Review and compare the generated alternative strategies. Select the one that best fits your goals.
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="overview">Strategy Overview</TabsTrigger>
          <TabsTrigger value="comparison">Detailed Comparison</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            {alternatives.map(renderAlternativeCard)}
          </div>
        </TabsContent>

        <TabsContent value="comparison" className="space-y-4">
          {renderComparisonMatrix()}
        </TabsContent>
      </Tabs>

      <div className="flex justify-between pt-4">
        <Button variant="outline" onClick={() => setCurrentStep(1)}>
          Back to Priorities
        </Button>
        <div className="space-x-2">
          <Button variant="outline" onClick={onCancel}>
            Cancel
          </Button>
          <Button 
            onClick={generateAlternatives}
            variant="outline"
          >
            Generate More
          </Button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto p-6">
      <div className="mb-8">
        <div className="flex items-center space-x-4 mb-4">
          <div className={cn(
            "w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium",
            currentStep >= 1 ? "bg-blue-500 text-white" : "bg-gray-200 text-gray-600"
          )}>
            1
          </div>
          <div className="flex-1 h-1 bg-gray-200 rounded">
            <div 
              className={cn(
                "h-1 bg-blue-500 rounded transition-all duration-300",
                currentStep >= 2 ? "w-full" : "w-0"
              )}
            />
          </div>
          <div className={cn(
            "w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium",
            currentStep >= 2 ? "bg-blue-500 text-white" : "bg-gray-200 text-gray-600"
          )}>
            2
          </div>
        </div>
        <div className="flex justify-between text-sm text-gray-600">
          <span>Select Priorities</span>
          <span>Review & Select</span>
        </div>
      </div>

      {currentStep === 1 && renderStep1()}
      {currentStep === 2 && renderStep2()}
    </div>
  );
};

export default GenerateAlternativeWizard;