<template>
  <div class="team-member-directory bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
    <!-- Directory Header -->
    <div class="directory-header p-4 border-b border-gray-200 bg-gray-50">
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h3 class="text-lg font-semibold text-gray-800">Team Member Directory</h3>
          <p class="text-sm text-gray-600 mt-1">Manage your agency team members and roles</p>
        </div>
        <div class="flex items-center space-x-3">
          <div class="relative">
            <input 
              type="text" 
              v-model="searchQuery" 
              placeholder="Search team members..." 
              class="text-sm border border-gray-300 rounded-md px-3 py-1.5 pl-8 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
            <div class="absolute inset-y-0 left-0 flex items-center pl-2 pointer-events-none">
              <i class="ti ti-search text-gray-400 text-sm"></i>
            </div>
          </div>
          <div class="relative">
            <select 
              v-model="selectedDepartment" 
              class="text-sm border border-gray-300 rounded-md px-3 py-1.5 pr-8 bg-white appearance-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="all">All Departments</option>
              <option value="management">Management</option>
              <option value="creative">Creative</option>
              <option value="account">Account Management</option>
              <option value="analytics">Analytics</option>
              <option value="development">Development</option>
            </select>
            <div class="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
              <i class="ti ti-chevron-down text-xs"></i>
            </div>
          </div>
          <button 
            class="px-3 py-1.5 bg-blue-600 text-white text-sm rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
            @click="showAddMemberModal = true"
          >
            <i class="ti ti-plus mr-1"></i>
            Add Member
          </button>
        </div>
      </div>
    </div>
    
    <!-- Team Stats -->
    <div class="team-stats grid grid-cols-2 md:grid-cols-4 gap-4 p-4 border-b border-gray-200">
      <div class="stat-card p-3 rounded-lg bg-blue-50 border border-blue-200">
        <div class="flex items-center justify-between mb-1">
          <span class="text-sm font-medium text-gray-600">Total Members</span>
          <i class="ti ti-users text-blue-600"></i>
        </div>
        <div class="text-2xl font-bold text-gray-800">{{ teamMembers.length }}</div>
      </div>
      <div class="stat-card p-3 rounded-lg bg-green-50 border border-green-200">
        <div class="flex items-center justify-between mb-1">
          <span class="text-sm font-medium text-gray-600">Departments</span>
          <i class="ti ti-building text-green-600"></i>
        </div>
        <div class="text-2xl font-bold text-gray-800">{{ departmentCount }}</div>
      </div>
      <div class="stat-card p-3 rounded-lg bg-purple-50 border border-purple-200">
        <div class="flex items-center justify-between mb-1">
          <span class="text-sm font-medium text-gray-600">Avg. Tenure</span>
          <i class="ti ti-calendar text-purple-600"></i>
        </div>
        <div class="text-2xl font-bold text-gray-800">{{ averageTenure }} yrs</div>
      </div>
      <div class="stat-card p-3 rounded-lg bg-yellow-50 border border-yellow-200">
        <div class="flex items-center justify-between mb-1">
          <span class="text-sm font-medium text-gray-600">Open Positions</span>
          <i class="ti ti-briefcase text-yellow-600"></i>
        </div>
        <div class="text-2xl font-bold text-gray-800">{{ openPositions }}</div>
      </div>
    </div>
    
    <!-- Team Members Grid -->
    <div class="team-members-grid p-4">
      <div v-if="filteredTeamMembers.length === 0" class="text-center py-8">
        <div class="text-gray-400 mb-2">
          <i class="ti ti-user-off text-4xl"></i>
        </div>
        <h4 class="text-lg font-medium text-gray-700">No team members found</h4>
        <p class="text-sm text-gray-500 mt-1">Try adjusting your search or filters</p>
      </div>
      
      <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <div 
          v-for="member in filteredTeamMembers" 
          :key="member.id"
          class="team-member-card border border-gray-200 rounded-lg overflow-hidden hover:shadow-md transition-shadow duration-200"
        >
          <div class="card-header p-4 flex items-center space-x-4 border-b border-gray-200">
            <div class="avatar-container relative">
              <img 
                :src="member.avatar" 
                :alt="member.name" 
                class="w-16 h-16 rounded-full object-cover border-2" 
                :class="getStatusBorderClass(member.status)"
              />
              <div 
                class="status-indicator absolute bottom-0 right-0 w-4 h-4 rounded-full border-2 border-white" 
                :class="getStatusClass(member.status)"
                :title="member.status"
              ></div>
            </div>
            <div>
              <h4 class="text-lg font-medium text-gray-800">{{ member.name }}</h4>
              <p class="text-sm text-gray-600">{{ member.title }}</p>
              <div class="mt-1 flex items-center">
                <span 
                  class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium" 
                  :class="getDepartmentClass(member.department)"
                >
                  {{ member.department }}
                </span>
                <span 
                  v-if="member.isTeamLead" 
                  class="ml-2 inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-yellow-100 text-yellow-800"
                >
                  Team Lead
                </span>
              </div>
            </div>
          </div>
          
          <div class="card-body p-4">
            <div class="contact-info space-y-2 mb-4">
              <div class="flex items-center">
                <i class="ti ti-mail text-gray-400 mr-2"></i>
                <a :href="`mailto:${member.email}`" class="text-sm text-blue-600 hover:underline">{{ member.email }}</a>
              </div>
              <div class="flex items-center">
                <i class="ti ti-phone text-gray-400 mr-2"></i>
                <span class="text-sm text-gray-700">{{ member.phone }}</span>
              </div>
              <div class="flex items-center">
                <i class="ti ti-calendar text-gray-400 mr-2"></i>
                <span class="text-sm text-gray-700">Joined {{ member.joinDate }}</span>
              </div>
            </div>
            
            <div class="member-skills mb-4">
              <h5 class="text-xs font-medium text-gray-500 uppercase mb-2">Skills</h5>
              <div class="flex flex-wrap gap-1">
                <span 
                  v-for="(skill, index) in member.skills" 
                  :key="index"
                  class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-800"
                >
                  {{ skill }}
                </span>
              </div>
            </div>
            
            <div class="member-stats grid grid-cols-3 gap-2 mb-4">
              <div class="stat-item text-center p-1 rounded bg-gray-50">
                <div class="text-xs text-gray-500">Projects</div>
                <div class="text-sm font-medium text-gray-800">{{ member.stats.projects }}</div>
              </div>
              <div class="stat-item text-center p-1 rounded bg-gray-50">
                <div class="text-xs text-gray-500">Clients</div>
                <div class="text-sm font-medium text-gray-800">{{ member.stats.clients }}</div>
              </div>
              <div class="stat-item text-center p-1 rounded bg-gray-50">
                <div class="text-xs text-gray-500">Rating</div>
                <div class="text-sm font-medium text-gray-800">{{ member.stats.rating }}/5</div>
              </div>
            </div>
            
            <div class="card-actions flex justify-end space-x-2">
              <button 
                class="text-xs px-2 py-1 border border-gray-300 rounded hover:bg-gray-50 focus:outline-none"
                @click="viewMemberDetails(member)"
              >
                View Profile
              </button>
              <button 
                class="text-xs px-2 py-1 bg-blue-600 text-white rounded hover:bg-blue-700 focus:outline-none"
                @click="editMember(member)"
              >
                Edit
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
    
    <!-- Add/Edit Member Modal -->
    <div v-if="showAddMemberModal || showEditMemberModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div class="bg-white rounded-lg shadow-xl w-full max-w-md mx-4">
        <div class="modal-header p-4 border-b border-gray-200">
          <h3 class="text-lg font-semibold text-gray-800">
            {{ showEditMemberModal ? 'Edit Team Member' : 'Add New Team Member' }}
          </h3>
        </div>
        
        <div class="modal-body p-4">
          <form @submit.prevent="showEditMemberModal ? updateMember() : addNewMember()">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div class="form-group">
                <label class="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                <input 
                  type="text" 
                  v-model="memberForm.name" 
                  class="w-full text-sm border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  required
                />
              </div>
              <div class="form-group">
                <label class="block text-sm font-medium text-gray-700 mb-1">Job Title</label>
                <input 
                  type="text" 
                  v-model="memberForm.title" 
                  class="w-full text-sm border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  required
                />
              </div>
            </div>
            
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div class="form-group">
                <label class="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <input 
                  type="email" 
                  v-model="memberForm.email" 
                  class="w-full text-sm border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  required
                />
              </div>
              <div class="form-group">
                <label class="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                <input 
                  type="tel" 
                  v-model="memberForm.phone" 
                  class="w-full text-sm border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  required
                />
              </div>
            </div>
            
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div class="form-group">
                <label class="block text-sm font-medium text-gray-700 mb-1">Department</label>
                <select 
                  v-model="memberForm.department" 
                  class="w-full text-sm border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  required
                >
                  <option value="Management">Management</option>
                  <option value="Creative">Creative</option>
                  <option value="Account Management">Account Management</option>
                  <option value="Analytics">Analytics</option>
                  <option value="Development">Development</option>
                </select>
              </div>
              <div class="form-group">
                <label class="block text-sm font-medium text-gray-700 mb-1">Status</label>
                <select 
                  v-model="memberForm.status" 
                  class="w-full text-sm border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  required
                >
                  <option value="Active">Active</option>
                  <option value="On Leave">On Leave</option>
                  <option value="Remote">Remote</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>
            </div>
            
            <div class="form-group mb-4">
              <label class="block text-sm font-medium text-gray-700 mb-1">Skills (comma separated)</label>
              <input 
                type="text" 
                v-model="memberForm.skillsInput" 
                class="w-full text-sm border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="e.g. SEO, Content Writing, Analytics"
              />
            </div>
            
            <div class="form-group mb-4">
              <label class="flex items-center">
                <input type="checkbox" v-model="memberForm.isTeamLead" class="form-checkbox h-4 w-4 text-blue-600">
                <span class="ml-2 text-sm text-gray-700">Team Lead</span>
              </label>
            </div>
            
            <div class="modal-footer flex justify-end space-x-2 pt-4 border-t border-gray-200">
              <button 
                type="button"
                class="px-3 py-1.5 border border-gray-300 text-gray-700 text-sm rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                @click="cancelModal"
              >
                Cancel
              </button>
              <button 
                type="submit"
                class="px-3 py-1.5 bg-blue-600 text-white text-sm rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
              >
                {{ showEditMemberModal ? 'Update Member' : 'Add Member' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
    
    <!-- Member Details Modal -->
    <div v-if="showMemberDetailsModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div class="bg-white rounded-lg shadow-xl w-full max-w-2xl mx-4">
        <div class="modal-header p-4 border-b border-gray-200 flex items-center justify-between">
          <h3 class="text-lg font-semibold text-gray-800">Team Member Profile</h3>
          <button 
            class="text-gray-400 hover:text-gray-500 focus:outline-none"
            @click="showMemberDetailsModal = false"
          >
            <i class="ti ti-x"></i>
          </button>
        </div>
        
        <div v-if="selectedMember" class="modal-body p-4">
          <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
            <!-- Profile Column -->
            <div class="profile-column flex flex-col items-center">
              <img 
                :src="selectedMember.avatar" 
                :alt="selectedMember.name" 
                class="w-32 h-32 rounded-full object-cover border-4" 
                :class="getStatusBorderClass(selectedMember.status)"
              />
              <h4 class="text-xl font-medium text-gray-800 mt-4">{{ selectedMember.name }}</h4>
              <p class="text-sm text-gray-600">{{ selectedMember.title }}</p>
              <div class="mt-2 flex items-center">
                <span 
                  class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium" 
                  :class="getDepartmentClass(selectedMember.department)"
                >
                  {{ selectedMember.department }}
                </span>
                <span 
                  v-if="selectedMember.isTeamLead" 
                  class="ml-2 inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-yellow-100 text-yellow-800"
                >
                  Team Lead
                </span>
              </div>
              
              <div class="contact-info w-full mt-6 space-y-2">
                <div class="flex items-center">
                  <i class="ti ti-mail text-gray-400 mr-2"></i>
                  <a :href="`mailto:${selectedMember.email}`" class="text-sm text-blue-600 hover:underline">{{ selectedMember.email }}</a>
                </div>
                <div class="flex items-center">
                  <i class="ti ti-phone text-gray-400 mr-2"></i>
                  <span class="text-sm text-gray-700">{{ selectedMember.phone }}</span>
                </div>
                <div class="flex items-center">
                  <i class="ti ti-calendar text-gray-400 mr-2"></i>
                  <span class="text-sm text-gray-700">Joined {{ selectedMember.joinDate }}</span>
                </div>
                <div class="flex items-center">
                  <i class="ti ti-clock text-gray-400 mr-2"></i>
                  <span class="text-sm text-gray-700">{{ selectedMember.tenure }} years</span>
                </div>
              </div>
            </div>
            
            <!-- Details Column -->
            <div class="details-column col-span-2">
              <!-- Skills Section -->
              <div class="skills-section mb-6">
                <h5 class="text-sm font-medium text-gray-700 uppercase mb-2">Skills & Expertise</h5>
                <div class="flex flex-wrap gap-2">
                  <span 
                    v-for="(skill, index) in selectedMember.skills" 
                    :key="index"
                    class="inline-flex items-center px-2 py-1 rounded text-sm font-medium bg-gray-100 text-gray-800"
                  >
                    {{ skill }}
                  </span>
                </div>
              </div>
              
              <!-- Performance Stats -->
              <div class="performance-stats mb-6">
                <h5 class="text-sm font-medium text-gray-700 uppercase mb-2">Performance Stats</h5>
                <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div class="stat-item p-3 rounded-lg bg-blue-50 border border-blue-200 text-center">
                    <div class="text-xs text-gray-500">Projects</div>
                    <div class="text-xl font-medium text-gray-800">{{ selectedMember.stats.projects }}</div>
                  </div>
                  <div class="stat-item p-3 rounded-lg bg-green-50 border border-green-200 text-center">
                    <div class="text-xs text-gray-500">Clients</div>
                    <div class="text-xl font-medium text-gray-800">{{ selectedMember.stats.clients }}</div>
                  </div>
                  <div class="stat-item p-3 rounded-lg bg-purple-50 border border-purple-200 text-center">
                    <div class="text-xs text-gray-500">Rating</div>
                    <div class="text-xl font-medium text-gray-800">{{ selectedMember.stats.rating }}/5</div>
                  </div>
                  <div class="stat-item p-3 rounded-lg bg-yellow-50 border border-yellow-200 text-center">
                    <div class="text-xs text-gray-500">Efficiency</div>
                    <div class="text-xl font-medium text-gray-800">{{ selectedMember.stats.efficiency }}%</div>
                  </div>
                </div>
              </div>
              
              <!-- Current Projects -->
              <div class="current-projects mb-6">
                <h5 class="text-sm font-medium text-gray-700 uppercase mb-2">Current Projects</h5>
                <div class="space-y-2">
                  <div 
                    v-for="(project, index) in selectedMember.projects" 
                    :key="index"
                    class="project-item p-3 rounded-lg border border-gray-200 hover:border-blue-200 transition-colors duration-200"
                  >
                    <div class="flex items-center justify-between">
                      <h6 class="text-sm font-medium text-gray-800">{{ project.name }}</h6>
                      <span 
                        class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium" 
                        :class="getProjectStatusClass(project.status)"
                      >
                        {{ project.status }}
                      </span>
                    </div>
                    <p class="text-xs text-gray-600 mt-1">{{ project.description }}</p>
                    <div class="flex items-center justify-between mt-2">
                      <div class="text-xs text-gray-500">Client: {{ project.client }}</div>
                      <div class="text-xs text-gray-500">Due: {{ project.dueDate }}</div>
                    </div>
                  </div>
                </div>
              </div>
              
              <!-- Recent Activity -->
              <div class="recent-activity">
                <h5 class="text-sm font-medium text-gray-700 uppercase mb-2">Recent Activity</h5>
                <div class="activity-timeline space-y-3">
                  <div 
                    v-for="(activity, index) in selectedMember.recentActivity" 
                    :key="index"
                    class="activity-item flex"
                  >
                    <div class="activity-icon mr-3">
                      <div 
                        class="w-8 h-8 rounded-full flex items-center justify-center" 
                        :class="getActivityIconClass(activity.type)"
                      >
                        <i :class="[activity.icon, 'text-sm']"></i>
                      </div>
                    </div>
                    <div class="activity-content">
                      <div class="text-sm text-gray-700">{{ activity.description }}</div>
                      <div class="text-xs text-gray-500 mt-0.5">{{ activity.time }}</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <div class="modal-footer p-4 border-t border-gray-200 flex justify-end">
          <button 
            class="px-3 py-1.5 bg-blue-600 text-white text-sm rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
            @click="showMemberDetailsModal = false"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'

// Props
interface Props {
  agencyId?: string
}

const props = withDefaults(defineProps<Props>(), {
  agencyId: 'current'
})

// State
const searchQuery = ref('')
const selectedDepartment = ref('all')
const showAddMemberModal = ref(false)
const showEditMemberModal = ref(false)
const showMemberDetailsModal = ref(false)
const selectedMember = ref<any>(null)
const editingMemberId = ref<number | null>(null)

// Form state
const memberForm = ref({
  name: '',
  title: '',
  email: '',
  phone: '',
  department: 'Account Management',
  status: 'Active',
  skillsInput: '',
  isTeamLead: false
})

// Team members data
const teamMembers = ref([
  {
    id: 1,
    name: 'Alex Johnson',
    title: 'Senior Account Manager',
    email: 'alex.j@adsellers.com',
    phone: '(555) 123-4567',
    avatar: 'https://randomuser.me/api/portraits/men/32.jpg',
    department: 'Account Management',
    status: 'Active',
    isTeamLead: true,
    joinDate: 'Jan 15, 2020',
    tenure: 3.5,
    skills: ['Client Relations', 'Project Management', 'Strategic Planning', 'Presentations'],
    stats: {
      projects: 24,
      clients: 8,
      rating: 4.8,
      efficiency: 92
    },
    projects: [
      {
        name: 'Nexus Tech Campaign',
        client: 'Nexus Technologies',
        status: 'In Progress',
        description: 'Q4 digital marketing campaign focusing on product launch',
        dueDate: 'Nov 30, 2023'
      },
      {
        name: 'Summit Retail Rebrand',
        client: 'Summit Retail',
        status: 'Planning',
        description: 'Complete brand refresh and marketing strategy',
        dueDate: 'Dec 15, 2023'
      }
    ],
    recentActivity: [
      {
        type: 'client',
        icon: 'ti ti-user-plus',
        description: 'Onboarded new client (Horizon Healthcare)',
        time: '2 days ago'
      },
      {
        type: 'project',
        icon: 'ti ti-file-check',
        description: 'Completed Summit Retail Q3 report',
        time: '4 days ago'
      },
      {
        type: 'meeting',
        icon: 'ti ti-calendar-event',
        description: 'Strategy meeting with creative team',
        time: '1 week ago'
      }
    ]
  },
  {
    id: 2,
    name: 'Sarah Williams',
    title: 'Creative Director',
    email: 's.williams@adsellers.com',
    phone: '(555) 234-5678',
    avatar: 'https://randomuser.me/api/portraits/women/44.jpg',
    department: 'Creative',
    status: 'Active',
    isTeamLead: true,
    joinDate: 'Mar 10, 2019',
    tenure: 4.3,
    skills: ['Brand Strategy', 'Art Direction', 'Design Leadership', 'Creative Concepting'],
    stats: {
      projects: 36,
      clients: 12,
      rating: 4.9,
      efficiency: 95
    },
    projects: [
      {
        name: 'Velocity Motors Campaign',
        client: 'Velocity Motors',
        status: 'In Progress',
        description: 'New vehicle launch campaign across multiple channels',
        dueDate: 'Oct 30, 2023'
      },
      {
        name: 'Pinnacle Financial Rebrand',
        client: 'Pinnacle Financial',
        status: 'In Review',
        description: 'Complete visual identity refresh',
        dueDate: 'Nov 15, 2023'
      }
    ],
    recentActivity: [
      {
        type: 'creative',
        icon: 'ti ti-palette',
        description: 'Approved final designs for Velocity campaign',
        time: '1 day ago'
      },
      {
        type: 'meeting',
        icon: 'ti ti-calendar-event',
        description: 'Creative review with Pinnacle Financial',
        time: '3 days ago'
      },
      {
        type: 'project',
        icon: 'ti ti-file-upload',
        description: 'Submitted concept designs for new client pitch',
        time: '1 week ago'
      }
    ]
  },
  {
    id: 3,
    name: 'Michael Chen',
    title: 'Data Analytics Manager',
    email: 'm.chen@adsellers.com',
    phone: '(555) 345-6789',
    avatar: 'https://randomuser.me/api/portraits/men/67.jpg',
    department: 'Analytics',
    status: 'Active',
    isTeamLead: true,
    joinDate: 'Jun 5, 2020',
    tenure: 3.1,
    skills: ['Data Analysis', 'Campaign Attribution', 'Statistical Modeling', 'Reporting'],
    stats: {
      projects: 42,
      clients: 15,
      rating: 4.7,
      efficiency: 91
    },
    projects: [
      {
        name: 'Cross-Channel Attribution Model',
        client: 'Internal',
        status: 'In Progress',
        description: 'Developing improved attribution model for all clients',
        dueDate: 'Dec 1, 2023'
      },
      {
        name: 'Nexus Tech Performance Analysis',
        client: 'Nexus Technologies',
        status: 'In Review',
        description: 'Q3 campaign performance deep dive',
        dueDate: 'Oct 25, 2023'
      }
    ],
    recentActivity: [
      {
        type: 'analytics',
        icon: 'ti ti-chart-pie',
        description: 'Generated Q3 performance reports for all clients',
        time: '2 days ago'
      },
      {
        type: 'project',
        icon: 'ti ti-file-analytics',
        description: 'Completed attribution model for Summit Retail',
        time: '5 days ago'
      },
      {
        type: 'meeting',
        icon: 'ti ti-calendar-event',
        description: 'Data strategy meeting with leadership team',
        time: '1 week ago'
      }
    ]
  },
  {
    id: 4,
    name: 'Emily Rodriguez',
    title: 'Campaign Manager',
    email: 'e.rodriguez@adsellers.com',
    phone: '(555) 456-7890',
    avatar: 'https://randomuser.me/api/portraits/women/33.jpg',
    department: 'Account Management',
    status: 'On Leave',
    isTeamLead: false,
    joinDate: 'Sep 20, 2021',
    tenure: 2.0,
    skills: ['Campaign Management', 'Client Communication', 'Budget Planning', 'Timeline Management'],
    stats: {
      projects: 18,
      clients: 6,
      rating: 4.5,
      efficiency: 88
    },
    projects: [
      {
        name: 'Summit Retail Holiday Campaign',
        client: 'Summit Retail',
        status: 'Planning',
        description: 'Q4 holiday promotional campaign',
        dueDate: 'Nov 1, 2023'
      },
      {
        name: 'Horizon Healthcare Awareness',
        client: 'Horizon Healthcare',
        status: 'On Hold',
        description: 'Public awareness campaign for new services',
        dueDate: 'Jan 15, 2024'
      }
    ],
    recentActivity: [
      {
        type: 'status',
        icon: 'ti ti-calendar-off',
        description: 'Started planned leave (2 weeks)',
        time: '2 days ago'
      },
      {
        type: 'project',
        icon: 'ti ti-file-check',
        description: 'Completed campaign brief for Summit Retail',
        time: '4 days ago'
      },
      {
        type: 'meeting',
        icon: 'ti ti-calendar-event',
        description: 'Client kickoff for Horizon Healthcare',
        time: '1 week ago'
      }
    ]
  },
  {
    id: 5,
    name: 'David Kim',
    title: 'SEO Specialist',
    email: 'd.kim@adsellers.com',
    phone: '(555) 567-8901',
    avatar: 'https://randomuser.me/api/portraits/men/11.jpg',
    department: 'Development',
    status: 'Remote',
    isTeamLead: false,
    joinDate: 'Feb 12, 2022',
    tenure: 1.7,
    skills: ['SEO', 'Keyword Research', 'Content Optimization', 'Technical SEO'],
    stats: {
      projects: 15,
      clients: 9,
      rating: 4.3,
      efficiency: 85
    },
    projects: [
      {
        name: 'Nexus Tech SEO Audit',
        client: 'Nexus Technologies',
        status: 'In Progress',
        description: 'Comprehensive SEO audit and improvement plan',
        dueDate: 'Oct 30, 2023'
      },
      {
        name: 'Summit Retail Content Strategy',
        client: 'Summit Retail',
        status: 'In Progress',
        description: 'Content optimization for improved search rankings',
        dueDate: 'Nov 15, 2023'
      }
    ],
    recentActivity: [
      {
        type: 'project',
        icon: 'ti ti-file-analytics',
        description: 'Completed keyword research for Nexus Tech',
        time: '1 day ago'
      },
      {
        type: 'meeting',
        icon: 'ti ti-video',
        description: 'Virtual SEO strategy meeting with team',
        time: '3 days ago'
      },
      {
        type: 'project',
        icon: 'ti ti-report',
        description: 'Submitted technical SEO audit for Summit Retail',
        time: '1 week ago'
      }
    ]
  },
  {
    id: 6,
    name: 'Jessica Taylor',
    title: 'Social Media Manager',
    email: 'j.taylor@adsellers.com',
    phone: '(555) 678-9012',
    avatar: 'https://randomuser.me/api/portraits/women/85.jpg',
    department: 'Creative',
    status: 'Active',
    isTeamLead: false,
    joinDate: 'Jul 8, 2021',
    tenure: 2.2,
    skills: ['Social Media Strategy', 'Content Creation', 'Community Management', 'Paid Social'],
    stats: {
      projects: 22,
      clients: 7,
      rating: 4.6,
      efficiency: 90
    },
    projects: [
      {
        name: 'Velocity Motors Social Campaign',
        client: 'Velocity Motors',
        status: 'In Progress',
        description: 'Social media campaign for new vehicle launch',
        dueDate: 'Nov 10, 2023'
      },
      {
        name: 'Pinnacle Financial Social Strategy',
        client: 'Pinnacle Financial',
        status: 'Planning',
        description: 'Developing 2024 social media strategy',
        dueDate: 'Dec 20, 2023'
      }
    ],
    recentActivity: [
      {
        type: 'social',
        icon: 'ti ti-brand-facebook',
        description: 'Launched new campaign for Velocity Motors',
        time: '2 days ago'
      },
      {
        type: 'creative',
        icon: 'ti ti-photo',
        description: 'Created content calendar for Pinnacle Financial',
        time: '4 days ago'
      },
      {
        type: 'meeting',
        icon: 'ti ti-calendar-event',
        description: 'Social strategy review with creative team',
        time: '1 week ago'
      }
    ]
  },
  {
    id: 7,
    name: 'Robert Wilson',
    title: 'Web Developer',
    email: 'r.wilson@adsellers.com',
    phone: '(555) 789-0123',
    avatar: 'https://randomuser.me/api/portraits/men/45.jpg',
    department: 'Development',
    status: 'Active',
    isTeamLead: false,
    joinDate: 'Apr 15, 2022',
    tenure: 1.5,
    skills: ['Frontend Development', 'JavaScript', 'React', 'Responsive Design'],
    stats: {
      projects: 12,
      clients: 5,
      rating: 4.4,
      efficiency: 87
    },
    projects: [
      {
        name: 'Nexus Tech Website Redesign',
        client: 'Nexus Technologies',
        status: 'In Progress',
        description: 'Complete website overhaul with new design system',
        dueDate: 'Dec 5, 2023'
      },
      {
        name: 'Summit Retail Landing Pages',
        client: 'Summit Retail',
        status: 'In Review',
        description: 'Campaign-specific landing pages for Q4',
        dueDate: 'Oct 25, 2023'
      }
    ],
    recentActivity: [
      {
        type: 'development',
        icon: 'ti ti-code',
        description: 'Completed frontend for Nexus Tech homepage',
        time: '1 day ago'
      },
      {
        type: 'project',
        icon: 'ti ti-file-code',
        description: 'Submitted landing pages for Summit Retail review',
        time: '3 days ago'
      },
      {
        type: 'meeting',
        icon: 'ti ti-calendar-event',
        description: 'Development sprint planning with team',
        time: '1 week ago'
      }
    ]
  },
  {
    id: 8,
    name: 'Lisa Martinez',
    title: 'Graphic Designer',
    email: 'l.martinez@adsellers.com',
    phone: '(555) 890-1234',
    avatar: 'https://randomuser.me/api/portraits/women/63.jpg',
    department: 'Creative',
    status: 'Active',
    isTeamLead: false,
    joinDate: 'Oct 3, 2021',
    tenure: 2.0,
    skills: ['Visual Design', 'Brand Identity', 'Typography', 'Adobe Creative Suite'],
    stats: {
      projects: 28,
      clients: 10,
      rating: 4.7,
      efficiency: 92
    },
    projects: [
      {
        name: 'Velocity Motors Brand Assets',
        client: 'Velocity Motors',
        status: 'In Progress',
        description: 'Creating visual assets for new campaign',
        dueDate: 'Nov 5, 2023'
      },
      {
        name: 'Horizon Healthcare Infographics',
        client: 'Horizon Healthcare',
        status: 'In Review',
        description: 'Series of educational infographics',
        dueDate: 'Oct 28, 2023'
      }
    ],
    recentActivity: [
      {
        type: 'creative',
        icon: 'ti ti-palette',
        description: 'Finalized design assets for Velocity Motors',
        time: '2 days ago'
      },
      {
        type: 'project',
        icon: 'ti ti-file-upload',
        description: 'Submitted infographics for Horizon Healthcare',
        time: '4 days ago'
      },
      {
        type: 'meeting',
        icon: 'ti ti-calendar-event',
        description: 'Design review with Creative Director',
        time: '1 week ago'
      }
    ]
  }
])

// Computed properties
const filteredTeamMembers = computed(() => {
  let filtered = [...teamMembers.value]
  
  // Filter by department
  if (selectedDepartment.value !== 'all') {
    const departmentMap: Record<string, string> = {
      'management': 'Management',
      'creative': 'Creative',
      'account': 'Account Management',
      'analytics': 'Analytics',
      'development': 'Development'
    }
    
    filtered = filtered.filter(member => 
      member.department === departmentMap[selectedDepartment.value]
    )
  }
  
  // Filter by search query
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    filtered = filtered.filter(member => 
      member.name.toLowerCase().includes(query) || 
      member.title.toLowerCase().includes(query) ||
      member.email.toLowerCase().includes(query) ||
      member.department.toLowerCase().includes(query) ||
      member.skills.some(skill => skill.toLowerCase().includes(query))
    )
  }
  
  return filtered
})

const departmentCount = computed(() => {
  const departments = new Set(teamMembers.value.map(member => member.department))
  return departments.size
})

const averageTenure = computed(() => {
  const total = teamMembers.value.reduce((sum, member) => sum + member.tenure, 0)
  return (total / teamMembers.value.length).toFixed(1)
})

const openPositions = ref(3) // This would typically come from an API

// Methods
const getStatusClass = (status: string) => {
  switch (status) {
    case 'Active':
      return 'bg-green-500'
    case 'On Leave':
      return 'bg-yellow-500'
    case 'Remote':
      return 'bg-blue-500'
    case 'Inactive':
      return 'bg-gray-500'
    default:
      return 'bg-gray-500'
  }
}

const getStatusBorderClass = (status: string) => {
  switch (status) {
    case 'Active':
      return 'border-green-500'
    case 'On Leave':
      return 'border-yellow-500'
    case 'Remote':
      return 'border-blue-500'
    case 'Inactive':
      return 'border-gray-500'
    default:
      return 'border-gray-500'
  }
}

const getDepartmentClass = (department: string) => {
  switch (department) {
    case 'Management':
      return 'bg-purple-100 text-purple-800'
    case 'Creative':
      return 'bg-pink-100 text-pink-800'
    case 'Account Management':
      return 'bg-blue-100 text-blue-800'
    case 'Analytics':
      return 'bg-green-100 text-green-800'
    case 'Development':
      return 'bg-indigo-100 text-indigo-800'
    default:
      return 'bg-gray-100 text-gray-800'
  }
}

const getProjectStatusClass = (status: string) => {
  switch (status) {
    case 'Completed':
      return 'bg-green-100 text-green-800'
    case 'In Progress':
      return 'bg-blue-100 text-blue-800'
    case 'In Review':
      return 'bg-purple-100 text-purple-800'
    case 'Planning':
      return 'bg-yellow-100 text-yellow-800'
    case 'On Hold':
      return 'bg-orange-100 text-orange-800'
    default:
      return 'bg-gray-100 text-gray-800'
  }
}

const getActivityIconClass = (type: string) => {
  switch (type) {
    case 'project':
      return 'bg-blue-100 text-blue-600'
    case 'meeting':
      return 'bg-purple-100 text-purple-600'
    case 'client':
      return 'bg-green-100 text-green-600'
    case 'creative':
      return 'bg-pink-100 text-pink-600'
    case 'analytics':
      return 'bg-indigo-100 text-indigo-600'
    case 'social':
      return 'bg-cyan-100 text-cyan-600'
    case 'development':
      return 'bg-violet-100 text-violet-600'
    case 'status':
      return 'bg-yellow-100 text-yellow-600'
    default:
      return 'bg-gray-100 text-gray-600'
  }
}

const viewMemberDetails = (member: any) => {
  selectedMember.value = member
  showMemberDetailsModal.value = true
}

const editMember = (member: any) => {
  editingMemberId.value = member.id
  memberForm.value = {
    name: member.name,
    title: member.title,
    email: member.email,
    phone: member.phone,
    department: member.department,
    status: member.status,
    skillsInput: member.skills.join(', '),
    isTeamLead: member.isTeamLead
  }
  showEditMemberModal.value = true
}

const addNewMember = () => {
  // In a real application, this would be an API call
  const newId = Math.max(...teamMembers.value.map(m => m.id)) + 1
  
  const skills = memberForm.value.skillsInput
    .split(',')
    .map(skill => skill.trim())
    .filter(skill => skill.length > 0)
  
  const newMember = {
    id: newId,
    name: memberForm.value.name,
    title: memberForm.value.title,
    email: memberForm.value.email,
    phone: memberForm.value.phone,
    avatar: `https://randomuser.me/api/portraits/${Math.random() > 0.5 ? 'men' : 'women'}/${Math.floor(Math.random() * 99)}.jpg`,
    department: memberForm.value.department,
    status: memberForm.value.status,
    isTeamLead: memberForm.value.isTeamLead,
    joinDate: new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }),
    tenure: 0.1,
    skills: skills,
    stats: {
      projects: 0,
      clients: 0,
      rating: 0,
      efficiency: 0
    },
    projects: [],
    recentActivity: []
  }
  
  teamMembers.value.push(newMember)
  cancelModal()
}

const updateMember = () => {
  if (editingMemberId.value === null) return
  
  // In a real application, this would be an API call
  const index = teamMembers.value.findIndex(m => m.id === editingMemberId.value)
  if (index === -1) return
  
  const skills = memberForm.value.skillsInput
    .split(',')
    .map(skill => skill.trim())
    .filter(skill => skill.length > 0)
  
  teamMembers.value[index] = {
    ...teamMembers.value[index],
    name: memberForm.value.name,
    title: memberForm.value.title,
    email: memberForm.value.email,
    phone: memberForm.value.phone,
    department: memberForm.value.department,
    status: memberForm.value.status,
    isTeamLead: memberForm.value.isTeamLead,
    skills: skills
  }
  
  cancelModal()
}

const cancelModal = () => {
  showAddMemberModal.value = false
  showEditMemberModal.value = false
  editingMemberId.value = null
  memberForm.value = {
    name: '',
    title: '',
    email: '',
    phone: '',
    department: 'Account Management',
    status: 'Active',
    skillsInput: '',
    isTeamLead: false
  }
}

// Lifecycle hooks
onMounted(() => {
  // In a real application, this would fetch team members from an API
  // fetchTeamMembers(props.agencyId)
})
</script>

<style scoped>
.team-member-directory {
  transition: all 0.3s ease;
}

.team-member-card {
  transition: all 0.3s ease;
}

.team-member-card:hover {
  transform: translateY(-2px);
}

.stat-card {
  transition: all 0.3s ease;
}

.stat-card:hover {
  transform: translateY(-2px);
}

.project-item {
  transition: all 0.2s ease;
}

@media (max-width: 768px) {
  .directory-header {
    flex-direction: column;
  }
  
  .team-stats {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 640px) {
  .team-stats {
    grid-template-columns: repeat(1, 1fr);
  }
}
</style>


