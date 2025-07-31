<template>
  <div class="support-overview">
    <!-- Page Header -->
    <div class="page-header">
      <div class="header-content">
        <h1>Support Overview</h1>
        <p class="subtitle">Comprehensive view of support operations and metrics</p>
      </div>
      <div class="header-actions">
        <button class="btn btn-primary">
          <i class="fas fa-plus"></i> Create Ticket
        </button>
        <button class="btn btn-outline">
          <i class="fas fa-download"></i> Export Report
        </button>
        <button class="btn btn-icon">
          <i class="fas fa-ellipsis-v"></i>
        </button>
      </div>
    </div>

    <!-- Dashboard Metrics -->
    <div class="metrics-grid">
      <div class="metric-card">
        <div class="metric-icon ticket-icon">
          <i class="fas fa-ticket-alt"></i>
        </div>
        <div class="metric-content">
          <h3 class="metric-value">{{ metrics.openTickets }}</h3>
          <p class="metric-label">Open Tickets</p>
          <div class="metric-trend" :class="metrics.openTicketsTrend.type">
            <i :class="`fas fa-arrow-${metrics.openTicketsTrend.direction}`"></i>
            <span>{{ metrics.openTicketsTrend.value }}%</span>
          </div>
        </div>
      </div>

      <div class="metric-card">
        <div class="metric-icon response-icon">
          <i class="fas fa-clock"></i>
        </div>
        <div class="metric-content">
          <h3 class="metric-value">{{ metrics.avgResponseTime }}</h3>
          <p class="metric-label">Avg. Response Time</p>
          <div class="metric-trend" :class="metrics.avgResponseTimeTrend.type">
            <i :class="`fas fa-arrow-${metrics.avgResponseTimeTrend.direction}`"></i>
            <span>{{ metrics.avgResponseTimeTrend.value }}%</span>
          </div>
        </div>
      </div>

      <div class="metric-card">
        <div class="metric-icon resolution-icon">
          <i class="fas fa-check-circle"></i>
        </div>
        <div class="metric-content">
          <h3 class="metric-value">{{ metrics.avgResolutionTime }}</h3>
          <p class="metric-label">Avg. Resolution Time</p>
          <div class="metric-trend" :class="metrics.avgResolutionTimeTrend.type">
            <i :class="`fas fa-arrow-${metrics.avgResolutionTimeTrend.direction}`"></i>
            <span>{{ metrics.avgResolutionTimeTrend.value }}%</span>
          </div>
        </div>
      </div>

      <div class="metric-card">
        <div class="metric-icon satisfaction-icon">
          <i class="fas fa-smile"></i>
        </div>
        <div class="metric-content">
          <h3 class="metric-value">{{ metrics.customerSatisfaction }}%</h3>
          <p class="metric-label">Customer Satisfaction</p>
          <div class="metric-trend" :class="metrics.customerSatisfactionTrend.type">
            <i :class="`fas fa-arrow-${metrics.customerSatisfactionTrend.direction}`"></i>
            <span>{{ metrics.customerSatisfactionTrend.value }}%</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Main Content Grid -->
    <div class="content-grid">
      <!-- Ticket Status Distribution -->
      <div class="card ticket-distribution">
        <div class="card-header">
          <h2>Ticket Status Distribution</h2>
          <div class="card-actions">
            <button class="btn btn-icon">
              <i class="fas fa-sync-alt"></i>
            </button>
            <button class="btn btn-icon">
              <i class="fas fa-ellipsis-v"></i>
            </button>
          </div>
        </div>
        <div class="card-body">
          <div class="chart-container">
            <!-- Chart would be rendered here -->
            <div class="chart-placeholder">
              <div class="donut-chart">
                <div class="donut-segment" style="--percentage: 45; --color: #4361ee;"></div>
                <div class="donut-segment" style="--percentage: 25; --color: #ff6b6b;"></div>
                <div class="donut-segment" style="--percentage: 15; --color: #ffd166;"></div>
                <div class="donut-segment" style="--percentage: 15; --color: #2ec4b6;"></div>
                <div class="donut-hole">{{ ticketDistribution.total }}</div>
              </div>
            </div>
          </div>
          <div class="chart-legend">
            <div class="legend-item">
              <div class="legend-color" style="background-color: #4361ee;"></div>
              <div class="legend-label">Open ({{ ticketDistribution.open }})</div>
            </div>
            <div class="legend-item">
              <div class="legend-color" style="background-color: #ff6b6b;"></div>
              <div class="legend-label">Urgent ({{ ticketDistribution.urgent }})</div>
            </div>
            <div class="legend-item">
              <div class="legend-color" style="background-color: #ffd166;"></div>
              <div class="legend-label">On Hold ({{ ticketDistribution.onHold }})</div>
            </div>
            <div class="legend-item">
              <div class="legend-color" style="background-color: #2ec4b6;"></div>
              <div class="legend-label">Resolved ({{ ticketDistribution.resolved }})</div>
            </div>
          </div>
        </div>
      </div>

      <!-- Support Team Performance -->
      <div class="card team-performance">
        <div class="card-header">
          <h2>Support Team Performance</h2>
          <div class="card-actions">
            <button class="btn btn-icon">
              <i class="fas fa-sync-alt"></i>
            </button>
            <button class="btn btn-icon">
              <i class="fas fa-ellipsis-v"></i>
            </button>
          </div>
        </div>
        <div class="card-body">
          <div class="performance-list">
            <div v-for="(agent, index) in teamPerformance" :key="index" class="performance-item">
              <div class="agent-info">
                <div class="agent-avatar">
                  <img :src="agent.avatar" :alt="agent.name" />
                </div>
                <div class="agent-details">
                  <h3 class="agent-name">{{ agent.name }}</h3>
                  <p class="agent-role">{{ agent.role }}</p>
                </div>
              </div>
              <div class="performance-metrics">
                <div class="performance-metric">
                  <span class="metric-label">Tickets</span>
                  <span class="metric-value">{{ agent.ticketsResolved }}</span>
                </div>
                <div class="performance-metric">
                  <span class="metric-label">Avg. Time</span>
                  <span class="metric-value">{{ agent.avgResolutionTime }}</span>
                </div>
                <div class="performance-metric">
                  <span class="metric-label">Rating</span>
                  <div class="rating">
                    <i v-for="star in 5" :key="star" 
                       :class="[star <= Math.floor(agent.rating) ? 'fas' : 'far', 'fa-star']"></i>
                    <span>{{ agent.rating }}</span>
                  </div>
                </div>
              </div>
              <div class="performance-bar-container">
                <div class="performance-bar" :style="{ width: `${agent.efficiency}%`, backgroundColor: getEfficiencyColor(agent.efficiency) }"></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Recent Tickets -->
      <div class="card recent-tickets">
        <div class="card-header">
          <h2>Recent Tickets</h2>
          <div class="card-actions">
            <button class="btn btn-link">View All</button>
          </div>
        </div>
        <div class="card-body">
          <div class="tickets-list">
            <div v-for="(ticket, index) in recentTickets" :key="index" class="ticket-item">
              <div class="ticket-header">
                <div class="ticket-id">#{{ ticket.id }}</div>
                <div class="ticket-status" :class="ticket.status.toLowerCase()">
                  {{ ticket.status }}
                </div>
              </div>
              <h3 class="ticket-subject">{{ ticket.subject }}</h3>
              <div class="ticket-meta">
                <div class="ticket-customer">
                  <i class="fas fa-user"></i> {{ ticket.customer }}
                </div>
                <div class="ticket-time">
                  <i class="fas fa-clock"></i> {{ ticket.timeAgo }}
                </div>
              </div>
              <div class="ticket-tags">
                <span v-for="(tag, tagIndex) in ticket.tags" :key="tagIndex" class="ticket-tag">
                  {{ tag }}
                </span>
              </div>
              <div class="ticket-actions">
                <button class="btn btn-sm btn-outline">View</button>
                <button class="btn btn-sm btn-outline">Assign</button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Support Channels -->
      <div class="card support-channels">
        <div class="card-header">
          <h2>Support Channels</h2>
          <div class="card-actions">
            <button class="btn btn-icon">
              <i class="fas fa-sync-alt"></i>
            </button>
            <button class="btn btn-icon">
              <i class="fas fa-ellipsis-v"></i>
            </button>
          </div>
        </div>
        <div class="card-body">
          <div class="channels-chart">
            <!-- Chart would be rendered here -->
            <div class="chart-placeholder">
              <div class="bar-chart">
                <div v-for="(channel, index) in supportChannels" :key="index" class="bar-container">
                  <div class="bar-label">{{ channel.name }}</div>
                  <div class="bar-wrapper">
                    <div class="bar" :style="{ height: `${channel.percentage}%`, backgroundColor: channel.color }"></div>
                  </div>
                  <div class="bar-value">{{ channel.count }}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- SLA Compliance -->
      <div class="card sla-compliance">
        <div class="card-header">
          <h2>SLA Compliance</h2>
          <div class="card-actions">
            <button class="btn btn-icon">
              <i class="fas fa-sync-alt"></i>
            </button>
            <button class="btn btn-icon">
              <i class="fas fa-ellipsis-v"></i>
            </button>
          </div>
        </div>
        <div class="card-body">
          <div class="sla-metrics">
            <div class="sla-metric">
              <div class="sla-gauge">
                <svg viewBox="0 0 120 120" class="gauge">
                  <circle cx="60" cy="60" r="54" class="gauge-background" />
                  <circle cx="60" cy="60" r="54" class="gauge-value" 
                          :style="{ 'stroke-dasharray': `${slaCompliance.firstResponse * 3.39} 339.292` }" />
                  <text x="60" y="60" class="gauge-text">{{ slaCompliance.firstResponse }}%</text>
                </svg>
                <div class="sla-label">First Response</div>
              </div>
            </div>
            <div class="sla-metric">
              <div class="sla-gauge">
                <svg viewBox="0 0 120 120" class="gauge">
                  <circle cx="60" cy="60" r="54" class="gauge-background" />
                  <circle cx="60" cy="60" r="54" class="gauge-value" 
                          :style="{ 'stroke-dasharray': `${slaCompliance.resolution * 3.39} 339.292` }" />
                  <text x="60" y="60" class="gauge-text">{{ slaCompliance.resolution }}%</text>
                </svg>
                <div class="sla-label">Resolution Time</div>
              </div>
            </div>
            <div class="sla-metric">
              <div class="sla-gauge">
                <svg viewBox="0 0 120 120" class="gauge">
                  <circle cx="60" cy="60" r="54" class="gauge-background" />
                  <circle cx="60" cy="60" r="54" class="gauge-value" 
                          :style="{ 'stroke-dasharray': `${slaCompliance.customerUpdates * 3.39} 339.292` }" />
                  <text x="60" y="60" class="gauge-text">{{ slaCompliance.customerUpdates }}%</text>
                </svg>
                <div class="sla-label">Customer Updates</div>
              </div>
            </div>
          </div>
          <div class="sla-details">
            <div class="sla-detail-item">
              <div class="detail-label">SLA Breaches (Last 30 days)</div>
              <div class="detail-value">{{ slaCompliance.breaches }}</div>
            </div>
            <div class="sla-detail-item">
              <div class="detail-label">At Risk Tickets</div>
              <div class="detail-value">{{ slaCompliance.atRisk }}</div>
            </div>
            <div class="sla-detail-item">
              <div class="detail-label">Overall Compliance</div>
              <div class="detail-value">{{ slaCompliance.overall }}%</div>
            </div>
          </div>
        </div>
      </div>

      <!-- Knowledge Base Usage -->
      <div class="card kb-usage">
        <div class="card-header">
          <h2>Knowledge Base Usage</h2>
          <div class="card-actions">
            <button class="btn btn-link">View KB</button>
          </div>
        </div>
        <div class="card-body">
          <div class="kb-metrics">
            <div class="kb-metric">
              <div class="kb-metric-value">{{ kbUsage.totalArticles }}</div>
              <div class="kb-metric-label">Total Articles</div>
            </div>
            <div class="kb-metric">
              <div class="kb-metric-value">{{ kbUsage.viewsThisMonth }}</div>
              <div class="kb-metric-label">Views This Month</div>
            </div>
            <div class="kb-metric">
              <div class="kb-metric-value">{{ kbUsage.helpfulRating }}%</div>
              <div class="kb-metric-label">Helpful Rating</div>
            </div>
          </div>
          <h3 class="section-title">Top Articles</h3>
          <div class="kb-articles">
            <div v-for="(article, index) in kbUsage.topArticles" :key="index" class="kb-article">
              <div class="article-title">{{ article.title }}</div>
              <div class="article-stats">
                <div class="article-views">
                  <i class="fas fa-eye"></i> {{ article.views }}
                </div>
                <div class="article-rating">
                  <i class="fas fa-thumbs-up"></i> {{ article.helpfulPercentage }}%
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';

// Mock data for the dashboard
const metrics = ref({
  openTickets: 127,
  openTicketsTrend: { value: 5, direction: 'up', type: 'negative' },
  avgResponseTime: '1h 24m',
  avgResponseTimeTrend: { value: 12, direction: 'down', type: 'positive' },
  avgResolutionTime: '8h 15m',
  avgResolutionTimeTrend: { value: 8, direction: 'down', type: 'positive' },
  customerSatisfaction: 92,
  customerSatisfactionTrend: { value: 3, direction: 'up', type: 'positive' }
});

const ticketDistribution = ref({
  total: 245,
  open: 110,
  urgent: 62,
  onHold: 37,
  resolved: 36
});

const teamPerformance = ref([
  {
    name: 'Alex Johnson',
    role: 'Senior Support Engineer',
    avatar: '/avatars/alex.jpg',
    ticketsResolved: 48,
    avgResolutionTime: '6h 12m',
    rating: 4.8,
    efficiency: 95
  },
  {
    name: 'Sarah Williams',
    role: 'Technical Support Specialist',
    avatar: '/avatars/sarah.jpg',
    ticketsResolved: 42,
    avgResolutionTime: '7h 30m',
    rating: 4.6,
    efficiency: 88
  },
  {
    name: 'Michael Chen',
    role: 'Customer Success Manager',
    avatar: '/avatars/michael.jpg',
    ticketsResolved: 35,
    avgResolutionTime: '8h 45m',
    rating: 4.5,
    efficiency: 82
  },
  {
    name: 'Emily Rodriguez',
    role: 'Support Engineer',
    avatar: '/avatars/emily.jpg',
    ticketsResolved: 31,
    avgResolutionTime: '9h 20m',
    rating: 4.3,
    efficiency: 78
  }
]);

const recentTickets = ref([
  {
    id: 'T-3842',
    subject: 'Unable to access campaign analytics dashboard',
    customer: 'Acme Corp',
    status: 'Urgent',
    timeAgo: '35 min ago',
    tags: ['Dashboard', 'Analytics', 'Access']
  },
  {
    id: 'T-3841',
    subject: 'Integration with CRM system failing',
    customer: 'Global Media Inc',
    status: 'Open',
    timeAgo: '1h 20m ago',
    tags: ['Integration', 'CRM', 'API']
  },
  {
    id: 'T-3840',
    subject: 'Need help setting up conversion tracking',
    customer: 'Startup Solutions',
    status: 'In Progress',
    timeAgo: '2h 15m ago',
    tags: ['Tracking', 'Conversion', 'Setup']
  },
  {
    id: 'T-3839',
    subject: 'Billing discrepancy on latest invoice',
    customer: 'Tech Innovations',
    status: 'On Hold',
    timeAgo: '3h 40m ago',
    tags: ['Billing', 'Invoice', 'Finance']
  }
]);

const supportChannels = ref([
  { name: 'Email', count: 86, percentage: 80, color: '#4361ee' },
  { name: 'Chat', count: 65, percentage: 60, color: '#3a0ca3' },
  { name: 'Phone', count: 42, percentage: 40, color: '#f72585' },
  { name: 'Portal', count: 38, percentage: 35, color: '#4cc9f0' },
  { name: 'Social', count: 14, percentage: 15, color: '#560bad' }
]);

const slaCompliance = ref({
  firstResponse: 94,
  resolution: 88,
  customerUpdates: 92,
  breaches: 7,
  atRisk: 12,
  overall: 91
});

const kbUsage = ref({
  totalArticles: 248,
  viewsThisMonth: 3842,
  helpfulRating: 87,
  topArticles: [
    { title: 'How to set up conversion tracking', views: 342, helpfulPercentage: 92 },
    { title: 'Troubleshooting API integration issues', views: 287, helpfulPercentage: 88 },
    { title: 'Understanding campaign performance metrics', views: 253, helpfulPercentage: 90 },
    { title: 'Common billing questions answered', views: 198, helpfulPercentage: 85 }
  ]
});

// Helper function to determine color based on efficiency percentage
function getEfficiencyColor(efficiency) {
  if (efficiency >= 90) return '#2ec4b6';
  if (efficiency >= 75) return '#4361ee';
  if (efficiency >= 60) return '#ff9f1c';
  return '#ff6b6b';
}
</script>

<style scoped>
.support-overview {
  padding: 24px;
  background-color: #f8f9fa;
  min-height: 100vh;
}

/* Page Header */
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.header-content h1 {
  margin: 0 0 8px;
  font-size: 28px;
  font-weight: 600;
  color: #2c3e50;
}

.subtitle {
  margin: 0;
  color: #6c757d;
  font-size: 16px;
}

.header-actions {
  display: flex;
  gap: 12px;
}

/* Metrics Grid */
.metrics-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 24px;
  margin-bottom: 24px;
}

.metric-card {
  background-color: #fff;
  border-radius: 8px;
  padding: 20px;
  display: flex;
  align-items: center;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
}

.metric-icon {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 16px;
  font-size: 20px;
  color: #fff;
}

.ticket-icon {
  background-color: #4361ee;
}

.response-icon {
  background-color: #ff9f1c;
}

.resolution-icon {
  background-color: #2ec4b6;
}

.satisfaction-icon {
  background-color: #f72585;
}

.metric-content {
  flex: 1;
}

.metric-value {
  margin: 0 0 4px;
  font-size: 24px;
  font-weight: 600;
  color: #2c3e50;
}

.metric-label {
  margin: 0 0 8px;
  color: #6c757d;
  font-size: 14px;
}

.metric-trend {
  display: flex;
  align-items: center;
  font-size: 12px;
  font-weight: 500;
}

.metric-trend.positive {
  color: #2ec4b6;
}

.metric-trend.negative {
  color: #ff6b6b;
}

.metric-trend i {
  margin-right: 4px;
}

/* Content Grid */
.content-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  grid-template-rows: auto;
  gap: 24px;
}

.card {
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  overflow: hidden;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  border-bottom: 1px solid #e9ecef;
}

.card-header h2 {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  color: #2c3e50;
}

.card-actions {
  display: flex;
  gap: 8px;
}

.card-body {
  padding: 20px;
}

/* Ticket Distribution Card */
.ticket-distribution {
  grid-column: 1;
  grid-row: 1 / span 2;
}

.chart-container {
  height: 240px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 16px;
}

.chart-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.donut-chart {
  position: relative;
  width: 180px;
  height: 180px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.donut-segment {
  position: absolute;
  width: 100%;
  height: 100%;
  border-radius: 50%;
  clip-path: polygon(50% 0%, 100% 0%, 100% 100%, 50% 100%);
  transform-origin: center left;
  transform: rotate(calc(var(--start-angle, 0deg) + 90deg));
}

.donut-segment:nth-child(1) {
  --start-angle: 0deg;
  background-color: var(--color);
  clip-path: polygon(50% 0%, 100% 0%, 100% 100%, 50% 100%);
  transform: rotate(0deg);
}

.donut-segment:nth-child(2) {
  --start-angle: calc(3.6deg * 45);
  background-color: var(--color);
  clip-path: polygon(50% 0%, 100% 0%, 100% 100%, 50% 100%);
  transform: rotate(calc(3.6deg * 45));
}

.donut-segment:nth-child(3) {
  --start-angle: calc(3.6deg * (45 + 25));
  background-color: var(--color);
  clip-path: polygon(50% 0%, 100% 0%, 100% 100%, 50% 100%);
  transform: rotate(calc(3.6deg * (45 + 25)));
}

.donut-segment:nth-child(4) {
  --start-angle: calc(3.6deg * (45 + 25 + 15));
  background-color: var(--color);
  clip-path: polygon(50% 0%, 100% 0%, 100% 100%, 50% 100%);
  transform: rotate(calc(3.6deg * (45 + 25 + 15)));
}

.donut-hole {
  position: absolute;
  width: 60%;
  height: 60%;
  background-color: #fff;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  font-weight: 600;
  color: #2c3e50;
}

.chart-legend {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  justify-content: center;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 8px;
}

.legend-color {
  width: 12px;
  height: 12px;
  border-radius: 2px;
}

.legend-label {
  font-size: 14px;
  color: #495057;
}

/* Team Performance Card */
.team-performance {
  grid-column: 2 / span 2;
  grid-row: 1;
}

.performance-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.performance-item {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.agent-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.agent-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  overflow: hidden;
  background-color: #e9ecef;
}

.agent-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.agent-details {
  flex: 1;
}

.agent-name {
  margin: 0 0 4px;
  font-size: 16px;
  font-weight: 500;
  color: #2c3e50;
}

.agent-role {
  margin: 0;
  font-size: 14px;
  color: #6c757d;
}

.performance-metrics {
  display: flex;
  gap: 24px;
}

.performance-metric {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.metric-label {
  font-size: 12px;
  color: #6c757d;
}

.metric-value {
  font-size: 14px;
  font-weight: 500;
  color: #2c3e50;
}

.rating {
  display: flex;
  align-items: center;
  gap: 4px;
  color: #ffc107;
}

.rating span {
  margin-left: 4px;
  color: #2c3e50;
}

.performance-bar-container {
  height: 6px;
  background-color: #e9ecef;
  border-radius: 3px;
  overflow: hidden;
}

.performance-bar {
  height: 100%;
  border-radius: 3px;
  transition: width 0.3s ease;
}

/* Recent Tickets Card */
.recent-tickets {
  grid-column: 1;
  grid-row: 3 / span 2;
}

.tickets-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.ticket-item {
  padding: 16px;
  border: 1px solid #e9ecef;
  border-radius: 8px;
  transition: all 0.3s ease;
}

.ticket-item:hover {
  border-color: #4361ee;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
}

.ticket-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.ticket-id {
  font-size: 14px;
  color: #6c757d;
  font-weight: 500;
}

.ticket-status {
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 500;
  text-transform: uppercase;
}

.ticket-status.open {
  background-color: rgba(67, 97, 238, 0.1);
  color: #4361ee;
}

.ticket-status.urgent {
  background-color: rgba(255, 107, 107, 0.1);
  color: #ff6b6b;
}

.ticket-status.in-progress {
  background-color: rgba(255, 159, 28, 0.1);
  color: #ff9f1c;
}

.ticket-status.on-hold {
  background-color: rgba(108, 117, 125, 0.1);
  color: #6c757d;
}

.ticket-subject {
  margin: 0 0 12px;
  font-size: 16px;
  font-weight: 500;
  color: #2c3e50;
  line-height: 1.4;
}

.ticket-meta {
  display: flex;
  gap: 16px;
  margin-bottom: 12px;
  font-size: 14px;
  color: #6c757d;
}

.ticket-meta i {
  margin-right: 4px;
}

.ticket-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 12px;
}

.ticket-tag {
  padding: 4px 8px;
  background-color: #f8f9fa;
  border-radius: 4px;
  font-size: 12px;
  color: #495057;
}

.ticket-actions {
  display: flex;
  gap: 8px;
}

.btn-sm {
  padding: 6px 12px;
  font-size: 14px;
}

/* Support Channels Card */
.support-channels {
  grid-column: 2;
  grid-row: 2;
}

.bar-chart {
  height: 200px;
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  padding-top: 20px;
}

.bar-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
  max-width: 60px;
}

.bar-wrapper {
  width: 40px;
  height: 150px;
  display: flex;
  align-items: flex-end;
  margin-bottom: 8px;
}

.bar {
  width: 100%;
  border-radius: 4px 4px 0 0;
  transition: height 0.3s ease;
}

.bar-label {
  font-size: 12px;
  color: #6c757d;
  margin-bottom: 8px;
  text-align: center;
}

.bar-value {
  font-size: 14px;
  font-weight: 500;
  color: #2c3e50;
}

/* SLA Compliance Card */
.sla-compliance {
  grid-column: 3;
  grid-row: 2;
}

.sla-metrics {
  display: flex;
  justify-content: space-between;
  margin-bottom: 24px;
}

.sla-metric {
  text-align: center;
}

.sla-gauge {
  width: 80px;
  height: 80px;
  margin: 0 auto 8px;
  position: relative;
}

.gauge {
  width: 100%;
  height: 100%;
  transform: rotate(-90deg);
}

.gauge-background {
  fill: none;
  stroke: #e9ecef;
  stroke-width: 12;
}

.gauge-value {
  fill: none;
  stroke: #4361ee;
  stroke-width: 12;
  stroke-linecap: round;
  transition: stroke-dasharray 0.3s ease;
}

.gauge-text {
  fill: #2c3e50;
  font-size: 16px;
  font-weight: 600;
  text-anchor: middle;
  dominant-baseline: middle;
  transform: rotate(90deg);
}

.sla-label {
  font-size: 14px;
  color: #6c757d;
}

.sla-details {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.sla-detail-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 0;
  border-bottom: 1px solid #e9ecef;
}

.sla-detail-item:last-child {
  border-bottom: none;
}

.detail-label {
  font-size: 14px;
  color: #6c757d;
}

.detail-value {
  font-size: 14px;
  font-weight: 500;
  color: #2c3e50;
}

/* Knowledge Base Usage Card */
.kb-usage {
  grid-column: 2 / span 2;
  grid-row: 3;
}

.kb-metrics {
  display: flex;
  justify-content: space-between;
  margin-bottom: 24px;
}

.kb-metric {
  text-align: center;
  padding: 16px;
  background-color: #f8f9fa;
  border-radius: 8px;
  flex: 1;
  margin: 0 8px;
}

.kb-metric:first-child {
  margin-left: 0;
}

.kb-metric:last-child {
  margin-right: 0;
}

.kb-metric-value {
  font-size: 24px;
  font-weight: 600;
  color: #2c3e50;
  margin-bottom: 8px;
}

.kb-metric-label {
  font-size: 14px;
  color: #6c757d;
}

.section-title {
  margin: 0 0 16px;
  font-size: 16px;
  font-weight: 500;
  color: #2c3e50;
}

.kb-articles {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.kb-article {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  background-color: #f8f9fa;
  border-radius: 8px;
  transition: all 0.3s ease;
}

.kb-article:hover {
  background-color: #e9ecef;
}

.article-title {
  font-size: 14px;
  font-weight: 500;
  color: #2c3e50;
}

.article-stats {
  display: flex;
  gap: 16px;
  font-size: 14px;
  color: #6c757d;
}

.article-stats i {
  margin-right: 4px;
}

/* Button Styles */
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 8px 16px;
  border-radius: 4px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
  border: none;
}

.btn i {
  margin-right: 8px;
}

.btn-primary {
  background-color: #4361ee;
  color: #fff;
}

.btn-primary:hover {
  background-color: #3a56d4;
}

.btn-outline {
  background-color: transparent;
  border: 1px solid #ced4da;
  color: #495057;
}

.btn-outline:hover {
  background-color: #f8f9fa;
}

.btn-link {
  background-color: transparent;
  color: #4361ee;
  padding: 0;
  text-decoration: none;
}

.btn-link:hover {
  text-decoration: underline;
}

.btn-icon {
  width: 32px;
  height: 32px;
  padding: 0;
  border-radius: 4px;
  background-color: transparent;
  color: #6c757d;
}

.btn-icon:hover {
  background-color: #f8f9fa;
  color: #4361ee;
}

/* Responsive Adjustments */
@media (max-width: 1200px) {
  .content-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .ticket-distribution {
    grid-column: 1;
    grid-row: 1;
  }
  
  .team-performance {
    grid-column: 2;
    grid-row: 1;
  }
  
  .recent-tickets {
    grid-column: 1;
    grid-row: 2;
  }
  
  .support-channels {
    grid-column: 2;
    grid-row: 2;
  }
  
  .sla-compliance {
    grid-column: 1;
    grid-row: 3;
  }
  
  .kb-usage {
    grid-column: 2;
    grid-row: 3;
  }
}

@media (max-width: 992px) {
  .metrics-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 16px;
  }
  
  .content-grid {
    grid-template-columns: 1fr;
  }
  
  .ticket-distribution,
  .team-performance,
  .recent-tickets,
  .support-channels,
  .sla-compliance,
  .kb-usage {
    grid-column: 1;
  }
  
  .ticket-distribution {
    grid-row: 1;
  }
  
  .team-performance {
    grid-row: 2;
  }
  
  .recent-tickets {
    grid-row: 3;
  }
  
  .support-channels {
    grid-row: 4;
  }
  
  .sla-compliance {
    grid-row: 5;
  }
  
  .kb-usage {
    grid-row: 6;
  }
}

@media (max-width: 768px) {
  .page-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
  }
  
  .header-actions {
    width: 100%;
    justify-content: flex-start;
  }
  
  .metrics-grid {
    grid-template-columns: 1fr;
  }
  
  .performance-metrics {
    flex-wrap: wrap;
    gap: 16px;
  }
  
  .sla-metrics {
    flex-direction: column;
    gap: 24px;
    align-items: center;
  }
  
  .kb-metrics {
    flex-direction: column;
    gap: 16px;
  }
  
  .kb-metric {
    margin: 0;
  }
}

@media (max-width: 576px) {
  .support-overview {
    padding: 16px;
  }
  
  .header-content h1 {
    font-size: 24px;
  }
  
  .subtitle {
    font-size: 14px;
  }
  
  .header-actions {
    flex-wrap: wrap;
  }
  
  .card-header {
    padding: 12px 16px;
  }
  
  .card-body {
    padding: 16px;
  }
  
  .ticket-item {
    padding: 12px;
  }
  
  .ticket-meta {
    flex-direction: column;
    gap: 8px;
  }
  
  .article-stats {
    flex-direction: column;
    gap: 4px;
    align-items: flex-end;
  }
}
</style>


