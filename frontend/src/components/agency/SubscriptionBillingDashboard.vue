<template>
  <div class="subscription-billing-dashboard">
    <div class="dashboard-header">
      <div class="header-left">
        <h2 class="text-xl font-bold">Subscription & Billing Dashboard</h2>
        <p class="text-sm text-gray-500">Manage your agency's subscriptions, billing, and payment history</p>
      </div>
      <div class="header-right">
        <div class="time-filter">
          <select v-model="selectedTimeframe" class="select-input" @change="refreshData">
            <option value="last30days">Last 30 Days</option>
            <option value="last90days">Last 90 Days</option>
            <option value="lastYear">Last Year</option>
            <option value="custom">Custom Range</option>
          </select>
          <div v-if="selectedTimeframe === 'custom'" class="date-range-picker">
            <input type="date" v-model="customDateRange.start" class="date-input" @change="refreshData" />
            <span class="mx-2">to</span>
            <input type="date" v-model="customDateRange.end" class="date-input" @change="refreshData" />
          </div>
        </div>
        <button class="btn-primary" @click="exportBillingData">
          <i class="fas fa-download mr-2"></i>Export
        </button>
      </div>
    </div>

    <div class="dashboard-content">
      <!-- Subscription Summary Cards -->
      <div class="summary-cards">
        <div class="summary-card" :class="getStatusClass(subscriptionSummary.status)">
          <div class="card-icon">
            <i class="fas fa-calendar-check"></i>
          </div>
          <div class="card-content">
            <h3 class="card-title">Subscription Status</h3>
            <p class="card-value">{{ subscriptionSummary.status }}</p>
            <p class="card-subtitle">{{ subscriptionSummary.planName }}</p>
          </div>
        </div>

        <div class="summary-card">
          <div class="card-icon">
            <i class="fas fa-credit-card"></i>
          </div>
          <div class="card-content">
            <h3 class="card-title">Current Billing Cycle</h3>
            <p class="card-value">{{ formatCurrency(subscriptionSummary.currentBillingAmount) }}</p>
            <p class="card-subtitle">Next billing: {{ subscriptionSummary.nextBillingDate }}</p>
          </div>
        </div>

        <div class="summary-card">
          <div class="card-icon">
            <i class="fas fa-users"></i>
          </div>
          <div class="card-content">
            <h3 class="card-title">Active Seats</h3>
            <p class="card-value">{{ subscriptionSummary.activeSeats }} / {{ subscriptionSummary.totalSeats }}</p>
            <p class="card-subtitle">{{ getSeatsUtilizationText() }}</p>
          </div>
        </div>

        <div class="summary-card">
          <div class="card-icon">
            <i class="fas fa-chart-line"></i>
          </div>
          <div class="card-content">
            <h3 class="card-title">Usage Trend</h3>
            <p class="card-value">{{ subscriptionSummary.usageTrend }}</p>
            <p class="card-subtitle">{{ subscriptionSummary.usageTrendDescription }}</p>
          </div>
        </div>
      </div>

      <!-- Subscription Details -->
      <div class="subscription-details card">
        <div class="card-header">
          <h3 class="text-lg font-semibold">Subscription Details</h3>
          <div class="header-actions">
            <button class="btn-outline" @click="showUpgradeOptions = true">
              <i class="fas fa-arrow-up mr-1"></i>Upgrade
            </button>
            <button class="btn-outline" @click="showManageSubscriptionModal = true">
              <i class="fas fa-cog mr-1"></i>Manage
            </button>
          </div>
        </div>
        <div class="card-body">
          <div class="subscription-info">
            <div class="info-row">
              <span class="info-label">Plan</span>
              <span class="info-value">{{ subscriptionDetails.planName }}</span>
            </div>
            <div class="info-row">
              <span class="info-label">Billing Cycle</span>
              <span class="info-value">{{ subscriptionDetails.billingCycle }}</span>
            </div>
            <div class="info-row">
              <span class="info-label">Start Date</span>
              <span class="info-value">{{ subscriptionDetails.startDate }}</span>
            </div>
            <div class="info-row">
              <span class="info-label">Renewal Date</span>
              <span class="info-value">{{ subscriptionDetails.renewalDate }}</span>
            </div>
            <div class="info-row">
              <span class="info-label">Auto-Renewal</span>
              <span class="info-value">
                <span class="toggle-switch">
                  <input type="checkbox" id="autoRenewal" v-model="subscriptionDetails.autoRenewal" @change="updateAutoRenewal" />
                  <label for="autoRenewal"></label>
                </span>
                {{ subscriptionDetails.autoRenewal ? 'Enabled' : 'Disabled' }}
              </span>
            </div>
          </div>

          <div class="plan-features">
            <h4 class="text-md font-semibold mb-3">Plan Features</h4>
            <ul class="feature-list">
              <li v-for="(feature, index) in subscriptionDetails.features" :key="index" class="feature-item">
                <i class="fas fa-check text-green-500 mr-2"></i>
                {{ feature }}
              </li>
            </ul>
          </div>
        </div>
      </div>

      <!-- Billing History -->
      <div class="billing-history card">
        <div class="card-header">
          <h3 class="text-lg font-semibold">Billing History</h3>
          <div class="header-actions">
            <div class="search-box">
              <i class="fas fa-search search-icon"></i>
              <input type="text" v-model="searchQuery" placeholder="Search invoices..." class="search-input" />
            </div>
          </div>
        </div>
        <div class="card-body">
          <table class="billing-table">
            <thead>
              <tr>
                <th @click="sortTable('date')">Date
                  <i class="fas" :class="getSortIconClass('date')"></i>
                </th>
                <th @click="sortTable('invoiceNumber')">Invoice #
                  <i class="fas" :class="getSortIconClass('invoiceNumber')"></i>
                </th>
                <th @click="sortTable('description')">Description
                  <i class="fas" :class="getSortIconClass('description')"></i>
                </th>
                <th @click="sortTable('amount')">Amount
                  <i class="fas" :class="getSortIconClass('amount')"></i>
                </th>
                <th @click="sortTable('status')">Status
                  <i class="fas" :class="getSortIconClass('status')"></i>
                </th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(invoice, index) in filteredInvoices" :key="index">
                <td>{{ invoice.date }}</td>
                <td>{{ invoice.invoiceNumber }}</td>
                <td>{{ invoice.description }}</td>
                <td>{{ formatCurrency(invoice.amount) }}</td>
                <td>
                  <span class="status-badge" :class="getInvoiceStatusClass(invoice.status)">
                    {{ invoice.status }}
                  </span>
                </td>
                <td class="actions-cell">
                  <button class="action-btn" @click="viewInvoice(invoice)">
                    <i class="fas fa-eye"></i>
                  </button>
                  <button class="action-btn" @click="downloadInvoice(invoice)">
                    <i class="fas fa-download"></i>
                  </button>
                </td>
              </tr>
              <tr v-if="filteredInvoices.length === 0">
                <td colspan="6" class="empty-state">No invoices found</td>
              </tr>
            </tbody>
          </table>

          <div class="pagination">
            <button class="pagination-btn" :disabled="currentPage === 1" @click="currentPage--">
              <i class="fas fa-chevron-left"></i>
            </button>
            <span class="pagination-info">Page {{ currentPage }} of {{ totalPages }}</span>
            <button class="pagination-btn" :disabled="currentPage === totalPages" @click="currentPage++">
              <i class="fas fa-chevron-right"></i>
            </button>
          </div>
        </div>
      </div>

      <!-- Payment Methods -->
      <div class="payment-methods card">
        <div class="card-header">
          <h3 class="text-lg font-semibold">Payment Methods</h3>
          <button class="btn-outline" @click="showAddPaymentMethodModal = true">
            <i class="fas fa-plus mr-1"></i>Add Method
          </button>
        </div>
        <div class="card-body">
          <div v-if="paymentMethods.length === 0" class="empty-state">
            <i class="fas fa-credit-card text-3xl text-gray-400 mb-2"></i>
            <p>No payment methods added yet</p>
            <button class="btn-primary mt-2" @click="showAddPaymentMethodModal = true">Add Payment Method</button>
          </div>

          <div v-else class="payment-methods-list">
            <div v-for="(method, index) in paymentMethods" :key="index" class="payment-method-card">
              <div class="card-left">
                <div class="payment-icon">
                  <i :class="getPaymentMethodIcon(method.type)"></i>
                </div>
                <div class="payment-details">
                  <h4 class="method-name">{{ method.name }}</h4>
                  <p class="method-number">{{ method.maskedNumber }}</p>
                  <p class="method-expiry">Expires: {{ method.expiryDate }}</p>
                </div>
              </div>
              <div class="card-right">
                <span v-if="method.isDefault" class="default-badge">Default</span>
                <div class="method-actions">
                  <button class="action-btn" @click="editPaymentMethod(method)">
                    <i class="fas fa-pencil-alt"></i>
                  </button>
                  <button class="action-btn" @click="removePaymentMethod(method)">
                    <i class="fas fa-trash"></i>
                  </button>
                  <button v-if="!method.isDefault" class="action-btn" @click="setDefaultPaymentMethod(method)">
                    <i class="fas fa-star"></i>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Modals -->
    <div v-if="showUpgradeOptions" class="modal-backdrop">
      <div class="modal-content">
        <div class="modal-header">
          <h3 class="text-xl font-bold">Upgrade Subscription</h3>
          <button class="close-btn" @click="showUpgradeOptions = false">
            <i class="fas fa-times"></i>
          </button>
        </div>
        <div class="modal-body">
          <div class="plan-options">
            <div v-for="(plan, index) in availablePlans" :key="index" class="plan-option" :class="{ 'current-plan': plan.isCurrent }">
              <div class="plan-header">
                <h4 class="plan-name">{{ plan.name }}</h4>
                <span v-if="plan.isCurrent" class="current-plan-badge">Current Plan</span>
                <span v-if="plan.isPopular" class="popular-plan-badge">Most Popular</span>
              </div>
              <div class="plan-price">
                <span class="price">{{ formatCurrency(plan.price) }}</span>
                <span class="billing-cycle">/ {{ plan.billingCycle }}</span>
              </div>
              <ul class="plan-features">
                <li v-for="(feature, fIndex) in plan.features" :key="fIndex" class="feature-item">
                  <i class="fas fa-check text-green-500 mr-2"></i>
                  {{ feature }}
                </li>
              </ul>
              <button class="btn-primary w-full" :disabled="plan.isCurrent" @click="selectPlan(plan)">
                {{ plan.isCurrent ? 'Current Plan' : 'Select Plan' }}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div v-if="showManageSubscriptionModal" class="modal-backdrop">
      <div class="modal-content">
        <div class="modal-header">
          <h3 class="text-xl font-bold">Manage Subscription</h3>
          <button class="close-btn" @click="showManageSubscriptionModal = false">
            <i class="fas fa-times"></i>
          </button>
        </div>
        <div class="modal-body">
          <div class="subscription-actions">
            <div class="action-card" @click="changeBillingCycle">
              <i class="fas fa-sync-alt action-icon"></i>
              <h4 class="action-title">Change Billing Cycle</h4>
              <p class="action-description">Switch between monthly and annual billing</p>
            </div>
            <div class="action-card" @click="manageSeats">
              <i class="fas fa-users action-icon"></i>
              <h4 class="action-title">Manage Seats</h4>
              <p class="action-description">Add or remove user seats from your subscription</p>
            </div>
            <div class="action-card" @click="updateBillingInfo">
              <i class="fas fa-file-invoice action-icon"></i>
              <h4 class="action-title">Update Billing Info</h4>
              <p class="action-description">Change billing address and contact information</p>
            </div>
            <div class="action-card danger" @click="cancelSubscription">
              <i class="fas fa-ban action-icon"></i>
              <h4 class="action-title">Cancel Subscription</h4>
              <p class="action-description">Cancel your current subscription plan</p>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div v-if="showAddPaymentMethodModal" class="modal-backdrop">
      <div class="modal-content">
        <div class="modal-header">
          <h3 class="text-xl font-bold">{{ editingPaymentMethod ? 'Edit Payment Method' : 'Add Payment Method' }}</h3>
          <button class="close-btn" @click="closePaymentMethodModal">
            <i class="fas fa-times"></i>
          </button>
        </div>
        <div class="modal-body">
          <form @submit.prevent="savePaymentMethod" class="payment-form">
            <div class="form-group">
              <label for="cardType">Payment Type</label>
              <select id="cardType" v-model="paymentMethodForm.type" class="form-input">
                <option value="visa">Visa</option>
                <option value="mastercard">Mastercard</option>
                <option value="amex">American Express</option>
                <option value="discover">Discover</option>
              </select>
            </div>
            <div class="form-group">
              <label for="cardName">Cardholder Name</label>
              <input type="text" id="cardName" v-model="paymentMethodForm.name" class="form-input" placeholder="John Doe" required />
            </div>
            <div class="form-group">
              <label for="cardNumber">Card Number</label>
              <input type="text" id="cardNumber" v-model="paymentMethodForm.number" class="form-input" placeholder="•••• •••• •••• ••••" required />
            </div>
            <div class="form-row">
              <div class="form-group half">
                <label for="expiryDate">Expiry Date</label>
                <input type="text" id="expiryDate" v-model="paymentMethodForm.expiryDate" class="form-input" placeholder="MM/YY" required />
              </div>
              <div class="form-group half">
                <label for="cvv">CVV</label>
                <input type="text" id="cvv" v-model="paymentMethodForm.cvv" class="form-input" placeholder="123" required />
              </div>
            </div>
            <div class="form-group checkbox">
              <input type="checkbox" id="defaultPayment" v-model="paymentMethodForm.isDefault" />
              <label for="defaultPayment">Set as default payment method</label>
            </div>
            <div class="form-actions">
              <button type="button" class="btn-outline" @click="closePaymentMethodModal">Cancel</button>
              <button type="submit" class="btn-primary">{{ editingPaymentMethod ? 'Update' : 'Add' }} Payment Method</button>
            </div>
          </form>
        </div>
      </div>
    </div>

    <div v-if="showInvoiceModal" class="modal-backdrop">
      <div class="modal-content">
        <div class="modal-header">
          <h3 class="text-xl font-bold">Invoice Details</h3>
          <button class="close-btn" @click="showInvoiceModal = false">
            <i class="fas fa-times"></i>
          </button>
        </div>
        <div class="modal-body">
          <div class="invoice-details" v-if="selectedInvoice">
            <div class="invoice-header">
              <div class="company-info">
                <h4 class="company-name">AdSellers</h4>
                <p class="company-address">123 Ad Street, Marketing City</p>
                <p class="company-contact">support@adsellers.com</p>
              </div>
              <div class="invoice-info">
                <h4 class="invoice-title">INVOICE</h4>
                <p class="invoice-number">#{{ selectedInvoice.invoiceNumber }}</p>
                <p class="invoice-date">Date: {{ selectedInvoice.date }}</p>
              </div>
            </div>

            <div class="invoice-to">
              <h4 class="section-title">Bill To:</h4>
              <p class="client-name">{{ subscriptionDetails.billingInfo.name }}</p>
              <p class="client-address">{{ subscriptionDetails.billingInfo.address }}</p>
              <p class="client-email">{{ subscriptionDetails.billingInfo.email }}</p>
            </div>

            <table class="invoice-items">
              <thead>
                <tr>
                  <th>Description</th>
                  <th>Quantity</th>
                  <th>Unit Price</th>
                  <th>Amount</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(item, index) in selectedInvoice.items" :key="index">
                  <td>{{ item.description }}</td>
                  <td>{{ item.quantity }}</td>
                  <td>{{ formatCurrency(item.unitPrice) }}</td>
                  <td>{{ formatCurrency(item.amount) }}</td>
                </tr>
              </tbody>
              <tfoot>
                <tr>
                  <td colspan="3" class="text-right">Subtotal</td>
                  <td>{{ formatCurrency(selectedInvoice.subtotal) }}</td>
                </tr>
                <tr>
                  <td colspan="3" class="text-right">Tax ({{ selectedInvoice.taxRate }}%)</td>
                  <td>{{ formatCurrency(selectedInvoice.taxAmount) }}</td>
                </tr>
                <tr class="total-row">
                  <td colspan="3" class="text-right font-bold">Total</td>
                  <td class="font-bold">{{ formatCurrency(selectedInvoice.amount) }}</td>
                </tr>
              </tfoot>
            </table>

            <div class="invoice-footer">
              <div class="payment-info">
                <h4 class="section-title">Payment Information</h4>
                <p>Payment Method: {{ selectedInvoice.paymentMethod }}</p>
                <p>Payment Status: <span :class="getInvoiceStatusClass(selectedInvoice.status)">{{ selectedInvoice.status }}</span></p>
                <p v-if="selectedInvoice.paymentDate">Payment Date: {{ selectedInvoice.paymentDate }}</p>
              </div>
              <div class="invoice-notes">
                <h4 class="section-title">Notes</h4>
                <p>{{ selectedInvoice.notes || 'Thank you for your business!' }}</p>
              </div>
            </div>

            <div class="invoice-actions">
              <button class="btn-outline" @click="downloadInvoice(selectedInvoice)">
                <i class="fas fa-download mr-2"></i>Download PDF
              </button>
              <button class="btn-outline" @click="printInvoice">
                <i class="fas fa-print mr-2"></i>Print
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';

// State
const selectedTimeframe = ref('last30days');
const customDateRange = ref({
  start: '',
  end: ''
});
const searchQuery = ref('');
const currentPage = ref(1);
const itemsPerPage = ref(5);
const sortBy = ref('date');
const sortDirection = ref('desc');

// Modal states
const showUpgradeOptions = ref(false);
const showManageSubscriptionModal = ref(false);
const showAddPaymentMethodModal = ref(false);
const showInvoiceModal = ref(false);
const editingPaymentMethod = ref(false);

// Selected items
const selectedInvoice = ref(null);

// Form data
const paymentMethodForm = ref({
  type: 'visa',
  name: '',
  number: '',
  expiryDate: '',
  cvv: '',
  isDefault: false
});

// Mock data
const subscriptionSummary = ref({
  status: 'Active',
  planName: 'Agency Pro',
  currentBillingAmount: 299.99,
  nextBillingDate: '2023-12-15',
  activeSeats: 12,
  totalSeats: 15,
  usageTrend: '+8% from last month',
  usageTrendDescription: 'Increasing usage trend'
});

const subscriptionDetails = ref({
  planName: 'Agency Pro',
  billingCycle: 'Monthly',
  startDate: '2023-01-15',
  renewalDate: '2023-12-15',
  autoRenewal: true,
  features: [
    'Unlimited campaigns',
    'Advanced analytics',
    'Team collaboration tools',
    'API access',
    'Priority support',
    'Custom reporting',
    'White-label options'
  ],
  billingInfo: {
    name: 'Acme Marketing Agency',
    address: '456 Marketing Blvd, Suite 789, New York, NY 10001',
    email: 'billing@acmemarketing.com'
  }
});

const invoices = ref([
  {
    date: '2023-11-15',
    invoiceNumber: 'INV-2023-1115',
    description: 'Agency Pro Subscription - Monthly',
    amount: 299.99,
    status: 'Paid',
    paymentMethod: 'Visa ending in 4242',
    paymentDate: '2023-11-15',
    subtotal: 285.70,
    taxRate: 5,
    taxAmount: 14.29,
    notes: 'Thank you for your business!',
    items: [
      {
        description: 'Agency Pro Subscription - Monthly',
        quantity: 1,
        unitPrice: 249.99,
        amount: 249.99
      },
      {
        description: 'Additional User Seats (3)',
        quantity: 3,
        unitPrice: 11.99,
        amount: 35.97
      }
    ]
  },
  {
    date: '2023-10-15',
    invoiceNumber: 'INV-2023-1015',
    description: 'Agency Pro Subscription - Monthly',
    amount: 299.99,
    status: 'Paid',
    paymentMethod: 'Visa ending in 4242',
    paymentDate: '2023-10-15',
    subtotal: 285.70,
    taxRate: 5,
    taxAmount: 14.29,
    notes: '',
    items: [
      {
        description: 'Agency Pro Subscription - Monthly',
        quantity: 1,
        unitPrice: 249.99,
        amount: 249.99
      },
      {
        description: 'Additional User Seats (3)',
        quantity: 3,
        unitPrice: 11.99,
        amount: 35.97
      }
    ]
  },
  {
    date: '2023-09-15',
    invoiceNumber: 'INV-2023-0915',
    description: 'Agency Pro Subscription - Monthly',
    amount: 299.99,
    status: 'Paid',
    paymentMethod: 'Visa ending in 4242',
    paymentDate: '2023-09-15',
    subtotal: 285.70,
    taxRate: 5,
    taxAmount: 14.29,
    notes: '',
    items: [
      {
        description: 'Agency Pro Subscription - Monthly',
        quantity: 1,
        unitPrice: 249.99,
        amount: 249.99
      },
      {
        description: 'Additional User Seats (3)',
        quantity: 3,
        unitPrice: 11.99,
        amount: 35.97
      }
    ]
  },
  {
    date: '2023-08-15',
    invoiceNumber: 'INV-2023-0815',
    description: 'Agency Pro Subscription - Monthly',
    amount: 274.99,
    status: 'Paid',
    paymentMethod: 'Visa ending in 4242',
    paymentDate: '2023-08-15',
    subtotal: 261.90,
    taxRate: 5,
    taxAmount: 13.09,
    notes: '',
    items: [
      {
        description: 'Agency Pro Subscription - Monthly',
        quantity: 1,
        unitPrice: 249.99,
        amount: 249.99
      },
      {
        description: 'Additional User Seats (1)',
        quantity: 1,
        unitPrice: 11.99,
        amount: 11.99
      }
    ]
  },
  {
    date: '2023-07-15',
    invoiceNumber: 'INV-2023-0715',
    description: 'Agency Pro Subscription - Monthly',
    amount: 274.99,
    status: 'Paid',
    paymentMethod: 'Visa ending in 4242',
    paymentDate: '2023-07-15',
    subtotal: 261.90,
    taxRate: 5,
    taxAmount: 13.09,
    notes: '',
    items: [
      {
        description: 'Agency Pro Subscription - Monthly',
        quantity: 1,
        unitPrice: 249.99,
        amount: 249.99
      },
      {
        description: 'Additional User Seats (1)',
        quantity: 1,
        unitPrice: 11.99,
        amount: 11.99
      }
    ]
  },
  {
    date: '2023-06-15',
    invoiceNumber: 'INV-2023-0615',
    description: 'Agency Pro Subscription - Monthly',
    amount: 262.49,
    status: 'Paid',
    paymentMethod: 'Visa ending in 4242',
    paymentDate: '2023-06-15',
    subtotal: 249.99,
    taxRate: 5,
    taxAmount: 12.50,
    notes: '',
    items: [
      {
        description: 'Agency Pro Subscription - Monthly',
        quantity: 1,
        unitPrice: 249.99,
        amount: 249.99
      }
    ]
  }
]);

const paymentMethods = ref([
  {
    id: 1,
    type: 'visa',
    name: 'John Doe',
    maskedNumber: '•••• •••• •••• 4242',
    expiryDate: '12/25',
    isDefault: true
  },
  {
    id: 2,
    type: 'mastercard',
    name: 'John Doe',
    maskedNumber: '•••• •••• •••• 5555',
    expiryDate: '09/24',
    isDefault: false
  }
]);

const availablePlans = ref([
  {
    id: 1,
    name: 'Agency Basic',
    price: 149.99,
    billingCycle: 'month',
    isCurrent: false,
    isPopular: false,
    features: [
      '5 team members',
      'Basic analytics',
      'Standard support',
      '10 client accounts',
      'Basic reporting'
    ]
  },
  {
    id: 2,
    name: 'Agency Pro',
    price: 299.99,
    billingCycle: 'month',
    isCurrent: true,
    isPopular: true,
    features: [
      'Unlimited team members',
      'Advanced analytics',
      'Priority support',
      'Unlimited client accounts',
      'Custom reporting',
      'API access',
      'White-label options'
    ]
  },
  {
    id: 3,
    name: 'Agency Enterprise',
    price: 499.99,
    billingCycle: 'month',
    isCurrent: false,
    isPopular: false,
    features: [
      'Everything in Agency Pro',
      'Dedicated account manager',
      'Custom integrations',
      'Advanced security features',
      'SLA guarantees',
      'On-demand training',
      'Custom development'
    ]
  }
]);

// Computed properties
const filteredInvoices = computed(() => {
  let result = [...invoices.value];
  
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase();
    result = result.filter(invoice => 
      invoice.invoiceNumber.toLowerCase().includes(query) ||
      invoice.description.toLowerCase().includes(query) ||
      invoice.status.toLowerCase().includes(query)
    );
  }
  
  // Sort
  result.sort((a, b) => {
    let comparison = 0;
    
    if (sortBy.value === 'date') {
      comparison = new Date(a.date).getTime() - new Date(b.date).getTime();
    } else if (sortBy.value === 'amount') {
      comparison = a.amount - b.amount;
    } else {
      comparison = a[sortBy.value].localeCompare(b[sortBy.value]);
    }
    
    return sortDirection.value === 'asc' ? comparison : -comparison;
  });
  
  return result;
});

const paginatedInvoices = computed(() => {
  const startIndex = (currentPage.value - 1) * itemsPerPage.value;
  const endIndex = startIndex + itemsPerPage.value;
  return filteredInvoices.value.slice(startIndex, endIndex);
});

const totalPages = computed(() => {
  return Math.ceil(filteredInvoices.value.length / itemsPerPage.value);
});

// Methods
const refreshData = () => {
  // In a real app, this would fetch data from an API
  console.log('Refreshing data for timeframe:', selectedTimeframe.value);
  if (selectedTimeframe.value === 'custom') {
    console.log('Custom date range:', customDateRange.value);
  }
};

const exportBillingData = () => {
  // In a real app, this would generate and download a CSV/Excel file
  console.log('Exporting billing data...');
  alert('Billing data export started. The file will be downloaded shortly.');
};

const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD'
  }).format(amount);
};

const getStatusClass = (status) => {
  switch (status.toLowerCase()) {
    case 'active':
      return 'status-active';
    case 'inactive':
      return 'status-inactive';
    case 'pending':
      return 'status-pending';
    case 'expired':
      return 'status-expired';
    default:
      return '';
  }
};

const getInvoiceStatusClass = (status) => {
  switch (status.toLowerCase()) {
    case 'paid':
      return 'status-paid';
    case 'pending':
      return 'status-pending';
    case 'overdue':
      return 'status-overdue';
    case 'cancelled':
      return 'status-cancelled';
    default:
      return '';
  }
};

const getPaymentMethodIcon = (type) => {
  switch (type.toLowerCase()) {
    case 'visa':
      return 'fab fa-cc-visa';
    case 'mastercard':
      return 'fab fa-cc-mastercard';
    case 'amex':
      return 'fab fa-cc-amex';
    case 'discover':
      return 'fab fa-cc-discover';
    default:
      return 'fas fa-credit-card';
  }
};

const getSeatsUtilizationText = () => {
  const { activeSeats, totalSeats } = subscriptionSummary.value;
  const utilizationPercentage = (activeSeats / totalSeats) * 100;
  
  if (utilizationPercentage >= 90) {
    return 'Near capacity, consider adding seats';
  } else if (utilizationPercentage >= 70) {
    return 'Good utilization';
  } else {
    return 'Underutilized, consider optimizing';
  }
};

const sortTable = (column) => {
  if (sortBy.value === column) {
    sortDirection.value = sortDirection.value === 'asc' ? 'desc' : 'asc';
  } else {
    sortBy.value = column;
    sortDirection.value = 'asc';
  }
};

const getSortIconClass = (column) => {
  if (sortBy.value !== column) {
    return 'fa-sort';
  }
  return sortDirection.value === 'asc' ? 'fa-sort-up' : 'fa-sort-down';
};

const viewInvoice = (invoice) => {
  selectedInvoice.value = invoice;
  showInvoiceModal.value = true;
};

const downloadInvoice = (invoice) => {
  // In a real app, this would generate and download a PDF
  console.log('Downloading invoice:', invoice.invoiceNumber);
  alert(`Invoice ${invoice.invoiceNumber} download started.`);
};

const printInvoice = () => {
  // In a real app, this would open the print dialog
  console.log('Printing invoice...');
  alert('Preparing invoice for printing...');
};

const updateAutoRenewal = () => {
  // In a real app, this would update the setting via API
  console.log('Auto-renewal updated:', subscriptionDetails.value.autoRenewal);
  alert(`Auto-renewal ${subscriptionDetails.value.autoRenewal ? 'enabled' : 'disabled'}.`);
};

const selectPlan = (plan) => {
  // In a real app, this would initiate the plan change process
  console.log('Selected plan:', plan.name);
  alert(`You've selected the ${plan.name} plan. Proceeding to confirmation...`);
  showUpgradeOptions.value = false;
};

const changeBillingCycle = () => {
  // In a real app, this would show options to change billing cycle
  const newCycle = subscriptionDetails.value.billingCycle === 'Monthly' ? 'Annual' : 'Monthly';
  console.log('Changing billing cycle to:', newCycle);
  alert(`Changing billing cycle to ${newCycle}. This will take effect on your next billing date.`);
  subscriptionDetails.value.billingCycle = newCycle;
  showManageSubscriptionModal.value = false;
};

const manageSeats = () => {
  // In a real app, this would open a UI to add/remove seats
  console.log('Managing seats...');
  alert('Opening seat management interface...');
  showManageSubscriptionModal.value = false;
};

const updateBillingInfo = () => {
  // In a real app, this would open a form to update billing info
  console.log('Updating billing info...');
  alert('Opening billing information update form...');
  showManageSubscriptionModal.value = false;
};

const cancelSubscription = () => {
  // In a real app, this would initiate the cancellation process
  if (confirm('Are you sure you want to cancel your subscription? This action cannot be undone.')) {
    console.log('Cancelling subscription...');
    alert('Your subscription cancellation request has been submitted. Your subscription will remain active until the end of the current billing period.');
    subscriptionSummary.value.status = 'Cancelling';
    showManageSubscriptionModal.value = false;
  }
};

const editPaymentMethod = (method) => {
  // Populate form with existing payment method data
  paymentMethodForm.value = {
    type: method.type,
    name: method.name,
    number: '',  // For security, we don't pre-fill the card number
    expiryDate: method.expiryDate,
    cvv: '',     // For security, we don't pre-fill the CVV
    isDefault: method.isDefault
  };
  
  editingPaymentMethod.value = true;
  showAddPaymentMethodModal.value = true;
};

const removePaymentMethod = (method) => {
  if (method.isDefault) {
    alert('Cannot remove default payment method. Please set another method as default first.');
    return;
  }
  
  if (confirm(`Are you sure you want to remove the payment method ending in ${method.maskedNumber.slice(-4)}?`)) {
    // In a real app, this would call an API to remove the payment method
    paymentMethods.value = paymentMethods.value.filter(m => m.id !== method.id);
    console.log('Payment method removed');
  }
};

const setDefaultPaymentMethod = (method) => {
  // In a real app, this would call an API to update the default payment method
  paymentMethods.value.forEach(m => {
    m.isDefault = m.id === method.id;
  });
  console.log('Default payment method updated');
  alert(`Payment method ending in ${method.maskedNumber.slice(-4)} set as default.`);
};

const savePaymentMethod = () => {
  // In a real app, this would validate and save the payment method via API
  console.log('Saving payment method:', paymentMethodForm.value);
  
  // Mock implementation
  if (editingPaymentMethod.value) {
    // Update existing payment method
    const methodIndex = paymentMethods.value.findIndex(m => m.type === paymentMethodForm.value.type && m.name === paymentMethodForm.value.name);
    if (methodIndex >= 0) {
      paymentMethods.value[methodIndex] = {
        ...paymentMethods.value[methodIndex],
        name: paymentMethodForm.value.name,
        expiryDate: paymentMethodForm.value.expiryDate,
        isDefault: paymentMethodForm.value.isDefault
      };
      
      // If setting as default, update other methods
      if (paymentMethodForm.value.isDefault) {
        paymentMethods.value.forEach((m, i) => {
          if (i !== methodIndex) {
            m.isDefault = false;
          }
        });
      }
    }
  } else {
    // Add new payment method
    const newMethod = {
      id: paymentMethods.value.length + 1,
      type: paymentMethodForm.value.type,
      name: paymentMethodForm.value.name,
      maskedNumber: `•••• •••• •••• ${paymentMethodForm.value.number.slice(-4)}`,
      expiryDate: paymentMethodForm.value.expiryDate,
      isDefault: paymentMethodForm.value.isDefault
    };
    
    // If setting as default, update other methods
    if (newMethod.isDefault) {
      paymentMethods.value.forEach(m => {
        m.isDefault = false;
      });
    }
    
    paymentMethods.value.push(newMethod);
  }
  
  closePaymentMethodModal();
  alert('Payment method saved successfully!');
};

const closePaymentMethodModal = () => {
  showAddPaymentMethodModal.value = false;
  editingPaymentMethod.value = false;
  paymentMethodForm.value = {
    type: 'visa',
    name: '',
    number: '',
    expiryDate: '',
    cvv: '',
    isDefault: false
  };
};

onMounted(() => {
  refreshData();
});
</script>

<style scoped>
.subscription-billing-dashboard {
  padding: 1.5rem;
}

.dashboard-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
}

.time-filter {
  display: flex;
  align-items: center;
}

.select-input, .date-input {
  padding: 0.5rem;
  border: 1px solid #e2e8f0;
  border-radius: 0.375rem;
  background-color: white;
}

.date-range-picker {
  display: flex;
  align-items: center;
  margin-left: 0.5rem;
}

.summary-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.summary-card {
  display: flex;
  padding: 1.25rem;
  background-color: white;
  border-radius: 0.5rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  border-left: 4px solid #4f46e5;
}

.card-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 3rem;
  height: 3rem;
  background-color: rgba(79, 70, 229, 0.1);
  border-radius: 0.5rem;
  margin-right: 1rem;
  color: #4f46e5;
  font-size: 1.25rem;
}

.card-content {
  flex: 1;
}

.card-title {
  font-size: 0.875rem;
  color: #6b7280;
  margin-bottom: 0.25rem;
}

.card-value {
  font-size: 1.5rem;
  font-weight: 600;
  margin-bottom: 0.25rem;
}

.card-subtitle {
  font-size: 0.875rem;
  color: #6b7280;
}

.status-active {
  border-left-color: #10b981;
}

.status-active .card-icon {
  background-color: rgba(16, 185, 129, 0.1);
  color: #10b981;
}

.status-inactive {
  border-left-color: #6b7280;
}

.status-inactive .card-icon {
  background-color: rgba(107, 114, 128, 0.1);
  color: #6b7280;
}

.status-pending {
  border-left-color: #f59e0b;
}

.status-pending .card-icon {
  background-color: rgba(245, 158, 11, 0.1);
  color: #f59e0b;
}

.status-expired {
  border-left-color: #ef4444;
}

.status-expired .card-icon {
  background-color: rgba(239, 68, 68, 0.1);
  color: #ef4444;
}

.card {
  background-color: white;
  border-radius: 0.5rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  margin-bottom: 1.5rem;
  overflow: hidden;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem 1.5rem;
  border-bottom: 1px solid #e5e7eb;
}

.card-body {
  padding: 1.5rem;
}

.header-actions {
  display: flex;
  gap: 0.5rem;
}

.btn-primary {
  padding: 0.5rem 1rem;
  background-color: #4f46e5;
  color: white;
  border-radius: 0.375rem;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.2s;
}

.btn-primary:hover {
  background-color: #4338ca;
}

.btn-primary:disabled {
  background-color: #c7d2fe;
  cursor: not-allowed;
}

.btn-outline {
  padding: 0.5rem 1rem;
  background-color: white;
  color: #4f46e5;
  border: 1px solid #4f46e5;
  border-radius: 0.375rem;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.2s;
}

.btn-outline:hover {
  background-color: #f5f3ff;
}

.subscription-info {
  margin-bottom: 1.5rem;
}

.info-row {
  display: flex;
  justify-content: space-between;
  padding: 0.75rem 0;
  border-bottom: 1px solid #e5e7eb;
}

.info-row:last-child {
  border-bottom: none;
}

.info-label {
  font-weight: 500;
  color: #6b7280;
}

.toggle-switch {
  position: relative;
  display: inline-block;
  width: 3rem;
  height: 1.5rem;
  margin-right: 0.5rem;
}

.toggle-switch input {
  opacity: 0;
  width: 0;
  height: 0;
}

.toggle-switch label {
  position: absolute;
  cursor: pointer;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: #e5e7eb;
  transition: .4s;
  border-radius: 1.5rem;
}

.toggle-switch label:before {
  position: absolute;
  content: "";
  height: 1.25rem;
  width: 1.25rem;
  left: 0.125rem;
  bottom: 0.125rem;
  background-color: white;
  transition: .4s;
  border-radius: 50%;
}

.toggle-switch input:checked + label {
  background-color: #4f46e5;
}

.toggle-switch input:checked + label:before {
  transform: translateX(1.5rem);
}

.feature-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.feature-item {
  padding: 0.5rem 0;
}

.search-box {
  position: relative;
}

.search-icon {
  position: absolute;
  left: 0.75rem;
  top: 50%;
  transform: translateY(-50%);
  color: #9ca3af;
}

.search-input {
  padding: 0.5rem 0.5rem 0.5rem 2.25rem;
  border: 1px solid #e2e8f0;
  border-radius: 0.375rem;
  width: 16rem;
}

.billing-table {
  width: 100%;
  border-collapse: collapse;
}

.billing-table th, .billing-table td {
  padding: 0.75rem 1rem;
  text-align: left;
  border-bottom: 1px solid #e5e7eb;
}

.billing-table th {
  font-weight: 600;
  color: #4b5563;
  cursor: pointer;
}

.billing-table th:hover {
  color: #1f2937;
}

.status-badge {
  display: inline-block;
  padding: 0.25rem 0.5rem;
  border-radius: 0.25rem;
  font-size: 0.75rem;
  font-weight: 500;
}

.status-paid {
  background-color: rgba(16, 185, 129, 0.1);
  color: #10b981;
}

.status-pending {
  background-color: rgba(245, 158, 11, 0.1);
  color: #f59e0b;
}

.status-overdue {
  background-color: rgba(239, 68, 68, 0.1);
  color: #ef4444;
}

.status-cancelled {
  background-color: rgba(107, 114, 128, 0.1);
  color: #6b7280;
}

.actions-cell {
  display: flex;
  gap: 0.5rem;
}

.action-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 2rem;
  height: 2rem;
  border-radius: 0.375rem;
  background-color: #f3f4f6;
  color: #4b5563;
  cursor: pointer;
  transition: background-color 0.2s;
}

.action-btn:hover {
  background-color: #e5e7eb;
  color: #1f2937;
}

.pagination {
  display: flex;
  align-items: center;
  justify-content: center;
  margin-top: 1rem;
}

.pagination-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 2rem;
  height: 2rem;
  border-radius: 0.375rem;
  background-color: #f3f4f6;
  color: #4b5563;
  cursor: pointer;
  transition: background-color 0.2s;
}

.pagination-btn:hover:not(:disabled) {
  background-color: #e5e7eb;
  color: #1f2937;
}

.pagination-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.pagination-info {
  margin: 0 1rem;
  font-size: 0.875rem;
  color: #6b7280;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 2rem;
  color: #6b7280;
  text-align: center;
}

.payment-methods-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 1rem;
}

.payment-method-card {
  display: flex;
  justify-content: space-between;
  padding: 1rem;
  border: 1px solid #e5e7eb;
  border-radius: 0.5rem;
  background-color: #f9fafb;
}

.card-left {
  display: flex;
}

.payment-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 3rem;
  height: 3rem;
  margin-right: 1rem;
  font-size: 2rem;
}

.method-name {
  font-weight: 600;
  margin-bottom: 0.25rem;
}

.method-number, .method-expiry {
  font-size: 0.875rem;
  color: #6b7280;
}

.card-right {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  justify-content: space-between;
}

.default-badge {
  display: inline-block;
  padding: 0.25rem 0.5rem;
  border-radius: 0.25rem;
  font-size: 0.75rem;
  font-weight: 500;
  background-color: rgba(79, 70, 229, 0.1);
  color: #4f46e5;
}

.method-actions {
  display: flex;
  gap: 0.5rem;
}

.modal-backdrop {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 50;
}

.modal-content {
  background-color: white;
  border-radius: 0.5rem;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  width: 100%;
  max-width: 36rem;
  max-height: 90vh;
  overflow-y: auto;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem 1.5rem;
  border-bottom: 1px solid #e5e7eb;
}

.close-btn {
  background: none;
  border: none;
  font-size: 1.25rem;
  color: #6b7280;
  cursor: pointer;
}

.close-btn:hover {
  color: #1f2937;
}

.modal-body {
  padding: 1.5rem;
}

.plan-options {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1rem;
}

.plan-option {
  border: 1px solid #e5e7eb;
  border-radius: 0.5rem;
  padding: 1.5rem;
  transition: border-color 0.2s, box-shadow 0.2s;
}

.plan-option:hover {
  border-color: #c7d2fe;
  box-shadow: 0 4px 6px rgba(79, 70, 229, 0.1);
}

.current-plan {
  border-color: #4f46e5;
  box-shadow: 0 4px 6px rgba(79, 70, 229, 0.2);
}

.plan-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 1rem;
}

.plan-name {
  font-size: 1.25rem;
  font-weight: 600;
}

.current-plan-badge, .popular-plan-badge {
  display: inline-block;
  padding: 0.25rem 0.5rem;
  border-radius: 0.25rem;
  font-size: 0.75rem;
  font-weight: 500;
}

.current-plan-badge {
  background-color: rgba(79, 70, 229, 0.1);
  color: #4f46e5;
}

.popular-plan-badge {
  background-color: rgba(245, 158, 11, 0.1);
  color: #f59e0b;
}

.plan-price {
  margin-bottom: 1rem;
}

.price {
  font-size: 1.5rem;
  font-weight: 700;
}

.billing-cycle {
  font-size: 0.875rem;
  color: #6b7280;
}

.subscription-actions {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
}

.action-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 1.5rem;
  border: 1px solid #e5e7eb;
  border-radius: 0.5rem;
  text-align: center;
  cursor: pointer;
  transition: border-color 0.2s, box-shadow 0.2s;
}

.action-card:hover {
  border-color: #c7d2fe;
  box-shadow: 0 4px 6px rgba(79, 70, 229, 0.1);
}

.action-card.danger {
  border-color: #fee2e2;
}

.action-card.danger:hover {
  border-color: #fecaca;
  box-shadow: 0 4px 6px rgba(239, 68, 68, 0.1);
}

.action-card.danger .action-icon {
  color: #ef4444;
}

.action-icon {
  font-size: 2rem;
  color: #4f46e5;
  margin-bottom: 1rem;
}

.action-title {
  font-weight: 600;
  margin-bottom: 0.5rem;
}

.action-description {
  font-size: 0.875rem;
  color: #6b7280;
}

.payment-form {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.form-group {
  display: flex;
  flex-direction: column;
}

.form-group.half {
  width: 48%;
}

.form-row {
  display: flex;
  justify-content: space-between;
}

.form-group label {
  font-size: 0.875rem;
  font-weight: 500;
  margin-bottom: 0.25rem;
}

.form-input {
  padding: 0.5rem;
  border: 1px solid #e2e8f0;
  border-radius: 0.375rem;
}

.form-group.checkbox {
  flex-direction: row;
  align-items: center;
  gap: 0.5rem;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.5rem;
  margin-top: 1rem;
}

.invoice-details {
  font-size: 0.875rem;
}

.invoice-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 2rem;
}

.company-name, .invoice-title {
  font-size: 1.25rem;
  font-weight: 700;
  margin-bottom: 0.5rem;
}

.invoice-to {
  margin-bottom: 2rem;
}

.section-title {
  font-weight: 600;
  margin-bottom: 0.5rem;
}

.invoice-items {
  width: 100%;
  border-collapse: collapse;
  margin-bottom: 2rem;
}

.invoice-items th, .invoice-items td {
  padding: 0.75rem;
  text-align: left;
  border-bottom: 1px solid #e5e7eb;
}

.invoice-items th {
  font-weight: 600;
  color: #4b5563;
}

.invoice-items tfoot td {
  padding-top: 1rem;
}

.text-right {
  text-align: right;
}

.total-row {
  border-top: 2px solid #e5e7eb;
}

.invoice-footer {
  display: flex;
  justify-content: space-between;
  margin-bottom: 2rem;
}

.invoice-actions {
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
}

@media (max-width: 768px) {
  .dashboard-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 1rem;
  }
  
  .header-right {
    width: 100%;
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
  }
  
  .time-filter {
    width: 100%;
  }
  
  .select-input {
    width: 100%;
  }
  
  .date-range-picker {
    width: 100%;
    margin-left: 0;
    margin-top: 0.5rem;
  }
  
  .summary-cards {
    grid-template-columns: 1fr;
  }
  
  .card-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.5rem;
  }
  
  .header-actions {
    width: 100%;
  }
  
  .search-box {
    width: 100%;
  }
  
  .search-input {
    width: 100%;
  }
  
  .billing-table {
    display: block;
    overflow-x: auto;
  }
  
  .payment-methods-list {
    grid-template-columns: 1fr;
  }
  
  .plan-options {
    grid-template-columns: 1fr;
  }
  
  .subscription-actions {
    grid-template-columns: 1fr;
  }
  
  .invoice-header, .invoice-footer {
    flex-direction: column;
    gap: 1rem;
  }
  
  .invoice-actions {
    flex-direction: column;
    width: 100%;
  }
  
  .invoice-actions button {
    width: 100%;
  }
}
</style>


