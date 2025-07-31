<template>
  <div class="collaboration-hub">
    <!-- Header Section -->
    <div class="header bg-white dark:bg-gray-800 rounded-lg p-4 mb-4 shadow-sm">
      <div class="flex justify-between items-center">
        <div>
          <h2 class="text-xl font-bold text-gray-800 dark:text-white">Collaboration Hub</h2>
          <p class="text-sm text-gray-600 dark:text-gray-300">Connect, collaborate, and create with your team</p>
        </div>
        <div class="flex space-x-2">
          <button class="btn btn-primary btn-sm" @click="createWorkspace">
            <i class="ti ti-plus mr-1"></i> New Workspace
          </button>
          <button class="btn btn-outline-secondary btn-sm" @click="refreshData">
            <i class="ti ti-refresh"></i>
          </button>
        </div>
      </div>
    </div>

    <!-- Main Content -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-4">
      <!-- Left Column: Workspaces & Projects -->
      <div class="lg:col-span-1">
        <div class="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-4 mb-4">
          <div class="flex justify-between items-center mb-4">
            <h3 class="font-bold text-gray-800 dark:text-white">Workspaces</h3>
            <div class="flex items-center">
              <div class="relative">
                <input 
                  type="text" 
                  v-model="workspaceSearch" 
                  placeholder="Search workspaces..." 
                  class="form-input text-sm py-1 pl-8 pr-2 rounded-md w-40"
                />
                <i class="ti ti-search absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-400"></i>
              </div>
              <select v-model="workspaceFilter" class="form-select text-sm py-1 ml-2 w-32">
                <option value="all">All</option>
                <option value="recent">Recent</option>
                <option value="favorite">Favorites</option>
                <option value="my">My Workspaces</option>
              </select>
            </div>
          </div>

          <!-- Workspace List -->
          <div class="workspace-list space-y-3 max-h-80 overflow-y-auto pr-1">
            <div 
              v-for="workspace in filteredWorkspaces" 
              :key="workspace.id"
              class="workspace-item p-3 rounded-md border border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer transition-colors"
              :class="{'bg-blue-50 dark:bg-blue-900/20': selectedWorkspace?.id === workspace.id}"
              @click="selectWorkspace(workspace)"
            >
              <div class="flex justify-between items-start">
                <div class="flex items-start space-x-2">
                  <div class="workspace-icon rounded-md p-2" :class="getWorkspaceColorClass(workspace.color)">
                    <i :class="`ti ti-${workspace.icon} text-white`"></i>
                  </div>
                  <div>
                    <h4 class="font-medium text-gray-800 dark:text-white">{{ workspace.name }}</h4>
                    <p class="text-xs text-gray-500 dark:text-gray-400">{{ workspace.projects.length }} projects • {{ workspace.members.length }} members</p>
                  </div>
                </div>
                <div class="flex space-x-1">
                  <button 
                    class="text-gray-400 hover:text-yellow-500 dark:hover:text-yellow-400" 
                    @click.stop="toggleFavorite(workspace)"
                  >
                    <i :class="`ti ${workspace.favorite ? 'ti-star-filled text-yellow-500' : 'ti-star'}`"></i>
                  </button>
                  <button class="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300" @click.stop="showWorkspaceMenu(workspace)">
                    <i class="ti ti-dots-vertical"></i>
                  </button>
                </div>
              </div>
              <div class="mt-2 flex -space-x-2 overflow-hidden">
                <div 
                  v-for="(member, idx) in workspace.members.slice(0, 5)" 
                  :key="idx"
                  class="inline-block h-6 w-6 rounded-full ring-2 ring-white dark:ring-gray-800"
                >
                  <img 
                    :src="member.avatar" 
                    :alt="member.name" 
                    class="h-full w-full rounded-full object-cover"
                  />
                </div>
                <div 
                  v-if="workspace.members.length > 5" 
                  class="inline-flex h-6 w-6 items-center justify-center rounded-full bg-gray-200 dark:bg-gray-700 text-xs font-medium text-gray-800 dark:text-white ring-2 ring-white dark:ring-gray-800"
                >
                  +{{ workspace.members.length - 5 }}
                </div>
              </div>
            </div>
          </div>

          <!-- Projects Section -->
          <div v-if="selectedWorkspace" class="mt-6">
            <div class="flex justify-between items-center mb-4">
              <h3 class="font-bold text-gray-800 dark:text-white">Projects</h3>
              <button class="btn btn-sm btn-outline-primary" @click="createProject">
                <i class="ti ti-plus mr-1"></i> New Project
              </button>
            </div>

            <div class="project-list space-y-2 max-h-60 overflow-y-auto pr-1">
              <div 
                v-for="project in selectedWorkspace.projects" 
                :key="project.id"
                class="project-item p-2 rounded-md border border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer transition-colors flex justify-between items-center"
                :class="{'bg-blue-50 dark:bg-blue-900/20': selectedProject?.id === project.id}"
                @click="selectProject(project)"
              >
                <div class="flex items-center space-x-2">
                  <div class="project-status w-2 h-2 rounded-full" :class="getStatusClass(project.status)"></div>
                  <span class="font-medium text-gray-800 dark:text-white">{{ project.name }}</span>
                </div>
                <div class="text-xs text-gray-500 dark:text-gray-400">
                  {{ project.tasks.filter(t => t.completed).length }}/{{ project.tasks.length }} tasks
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Middle Column: Active Project or Workspace Details -->
      <div class="lg:col-span-2">
        <div v-if="selectedProject" class="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-4 mb-4">
          <div class="flex justify-between items-center mb-4">
            <div>
              <h3 class="font-bold text-gray-800 dark:text-white">{{ selectedProject.name }}</h3>
              <p class="text-sm text-gray-600 dark:text-gray-300">{{ selectedProject.description }}</p>
            </div>
            <div class="flex space-x-2">
              <button class="btn btn-sm btn-outline-secondary" @click="showProjectSettings">
                <i class="ti ti-settings"></i>
              </button>
              <button class="btn btn-sm btn-primary" @click="addTask">
                <i class="ti ti-plus mr-1"></i> Add Task
              </button>
            </div>
          </div>

          <!-- Project Progress -->
          <div class="mb-4">
            <div class="flex justify-between items-center mb-1">
              <span class="text-sm font-medium text-gray-700 dark:text-gray-300">Progress</span>
              <span class="text-sm text-gray-600 dark:text-gray-400">
                {{ Math.round((selectedProject.tasks.filter(t => t.completed).length / selectedProject.tasks.length) * 100) || 0 }}%
              </span>
            </div>
            <div class="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
              <div 
                class="bg-blue-600 h-2 rounded-full" 
                :style="{ width: `${Math.round((selectedProject.tasks.filter(t => t.completed).length / selectedProject.tasks.length) * 100) || 0}%` }"
              ></div>
            </div>
          </div>

          <!-- Tasks -->
          <div class="tasks-container">
            <div class="flex justify-between items-center mb-3">
              <h4 class="font-medium text-gray-800 dark:text-white">Tasks</h4>
              <div class="flex items-center space-x-2">
                <select v-model="taskFilter" class="form-select text-sm py-1 w-32">
                  <option value="all">All Tasks</option>
                  <option value="active">Active</option>
                  <option value="completed">Completed</option>
                  <option value="my">Assigned to Me</option>
                </select>
                <button class="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">
                  <i class="ti ti-adjustments"></i>
                </button>
              </div>
            </div>

            <div class="tasks-list space-y-2 max-h-96 overflow-y-auto pr-1">
              <div 
                v-for="task in filteredTasks" 
                :key="task.id"
                class="task-item p-3 rounded-md border border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
              >
                <div class="flex items-start justify-between">
                  <div class="flex items-start space-x-3">
                    <input 
                      type="checkbox" 
                      :checked="task.completed" 
                      @change="toggleTaskCompletion(task)"
                      class="form-checkbox mt-1 h-4 w-4 text-blue-600 rounded"
                    />
                    <div>
                      <h5 
                        class="font-medium text-gray-800 dark:text-white" 
                        :class="{'line-through text-gray-500 dark:text-gray-400': task.completed}"
                      >
                        {{ task.title }}
                      </h5>
                      <p 
                        class="text-sm text-gray-600 dark:text-gray-300 mt-1" 
                        :class="{'text-gray-400 dark:text-gray-500': task.completed}"
                      >
                        {{ task.description }}
                      </p>
                      <div class="mt-2 flex items-center space-x-3">
                        <span class="text-xs px-2 py-1 rounded-full" :class="getPriorityClass(task.priority)">
                          {{ task.priority }}
                        </span>
                        <span class="text-xs text-gray-500 dark:text-gray-400">
                          Due: {{ formatDate(task.dueDate) }}
                        </span>
                        <div class="flex items-center">
                          <img 
                            :src="task.assignee.avatar" 
                            :alt="task.assignee.name" 
                            class="h-5 w-5 rounded-full mr-1"
                          />
                          <span class="text-xs text-gray-600 dark:text-gray-300">{{ task.assignee.name }}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div class="flex space-x-1">
                    <button class="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300" @click="editTask(task)">
                      <i class="ti ti-pencil"></i>
                    </button>
                    <button class="text-gray-400 hover:text-red-500" @click="deleteTask(task)">
                      <i class="ti ti-trash"></i>
                    </button>
                  </div>
                </div>
                <div v-if="task.comments && task.comments.length > 0" class="mt-3 pt-3 border-t border-gray-100 dark:border-gray-700">
                  <div class="text-xs text-gray-500 dark:text-gray-400 mb-2">{{ task.comments.length }} comments</div>
                  <div class="space-y-2">
                    <div 
                      v-for="(comment, idx) in task.comments.slice(0, 2)" 
                      :key="idx"
                      class="flex space-x-2"
                    >
                      <img :src="comment.user.avatar" :alt="comment.user.name" class="h-6 w-6 rounded-full" />
                      <div class="bg-gray-100 dark:bg-gray-700 rounded-lg p-2 text-sm flex-1">
                        <div class="flex justify-between">
                          <span class="font-medium text-gray-800 dark:text-white">{{ comment.user.name }}</span>
                          <span class="text-xs text-gray-500 dark:text-gray-400">{{ formatDate(comment.date) }}</span>
                        </div>
                        <p class="text-gray-600 dark:text-gray-300">{{ comment.text }}</p>
                      </div>
                    </div>
                  </div>
                  <div v-if="task.comments.length > 2" class="text-xs text-blue-500 hover:text-blue-600 dark:hover:text-blue-400 cursor-pointer mt-1">
                    View all comments
                  </div>
                  <div class="mt-2 flex space-x-2">
                    <img :src="currentUser.avatar" :alt="currentUser.name" class="h-6 w-6 rounded-full" />
                    <input 
                      type="text" 
                      v-model="newComments[task.id]" 
                      placeholder="Add a comment..." 
                      class="form-input text-sm py-1 flex-1"
                      @keyup.enter="addComment(task)"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Workspace Overview (when no project is selected) -->
        <div v-else-if="selectedWorkspace" class="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-4 mb-4">
          <div class="flex justify-between items-center mb-4">
            <div>
              <h3 class="font-bold text-gray-800 dark:text-white">{{ selectedWorkspace.name }} Overview</h3>
              <p class="text-sm text-gray-600 dark:text-gray-300">{{ selectedWorkspace.description }}</p>
            </div>
            <div class="flex space-x-2">
              <button class="btn btn-sm btn-outline-secondary" @click="editWorkspace">
                <i class="ti ti-pencil mr-1"></i> Edit
              </button>
              <button class="btn btn-sm btn-primary" @click="inviteMembers">
                <i class="ti ti-user-plus mr-1"></i> Invite
              </button>
            </div>
          </div>

          <!-- Workspace Stats -->
          <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div class="stat-card bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
              <div class="text-blue-600 dark:text-blue-400 mb-1">
                <i class="ti ti-folder text-xl"></i>
              </div>
              <div class="text-2xl font-bold text-gray-800 dark:text-white">{{ selectedWorkspace.projects.length }}</div>
              <div class="text-sm text-gray-600 dark:text-gray-300">Active Projects</div>
            </div>
            <div class="stat-card bg-green-50 dark:bg-green-900/20 p-4 rounded-lg">
              <div class="text-green-600 dark:text-green-400 mb-1">
                <i class="ti ti-users text-xl"></i>
              </div>
              <div class="text-2xl font-bold text-gray-800 dark:text-white">{{ selectedWorkspace.members.length }}</div>
              <div class="text-sm text-gray-600 dark:text-gray-300">Team Members</div>
            </div>
            <div class="stat-card bg-purple-50 dark:bg-purple-900/20 p-4 rounded-lg">
              <div class="text-purple-600 dark:text-purple-400 mb-1">
                <i class="ti ti-checklist text-xl"></i>
              </div>
              <div class="text-2xl font-bold text-gray-800 dark:text-white">
                {{ getTotalTasks() }}
              </div>
              <div class="text-sm text-gray-600 dark:text-gray-300">Total Tasks</div>
            </div>
          </div>

          <!-- Recent Activity -->
          <div class="mb-6">
            <h4 class="font-medium text-gray-800 dark:text-white mb-3">Recent Activity</h4>
            <div class="space-y-3 max-h-60 overflow-y-auto pr-1">
              <div 
                v-for="(activity, idx) in selectedWorkspace.activities.slice(0, 5)" 
                :key="idx"
                class="activity-item flex space-x-3 p-2 rounded-md hover:bg-gray-50 dark:hover:bg-gray-700"
              >
                <div class="activity-icon rounded-full p-2" :class="getActivityIconClass(activity.type)">
                  <i :class="`ti ti-${getActivityIcon(activity.type)} text-white text-sm`"></i>
                </div>
                <div class="flex-1">
                  <div class="flex justify-between">
                    <div>
                      <span class="font-medium text-gray-800 dark:text-white">{{ activity.user.name }}</span>
                      <span class="text-gray-600 dark:text-gray-300"> {{ activity.action }} </span>
                      <span class="font-medium text-gray-800 dark:text-white">{{ activity.target }}</span>
                    </div>
                    <span class="text-xs text-gray-500 dark:text-gray-400">{{ formatTimeAgo(activity.timestamp) }}</span>
                  </div>
                  <p v-if="activity.details" class="text-sm text-gray-600 dark:text-gray-300 mt-1">{{ activity.details }}</p>
                </div>
              </div>
            </div>
          </div>

          <!-- Team Members -->
          <div>
            <div class="flex justify-between items-center mb-3">
              <h4 class="font-medium text-gray-800 dark:text-white">Team Members</h4>
              <button class="text-sm text-blue-500 hover:text-blue-600 dark:hover:text-blue-400">View All</button>
            </div>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div 
                v-for="(member, idx) in selectedWorkspace.members.slice(0, 6)" 
                :key="idx"
                class="member-card flex items-center space-x-3 p-3 rounded-md border border-gray-100 dark:border-gray-700"
              >
                <img :src="member.avatar" :alt="member.name" class="h-10 w-10 rounded-full" />
                <div class="flex-1">
                  <h5 class="font-medium text-gray-800 dark:text-white">{{ member.name }}</h5>
                  <p class="text-xs text-gray-500 dark:text-gray-400">{{ member.role }}</p>
                </div>
                <div class="flex space-x-1">
                  <button class="text-gray-400 hover:text-blue-500">
                    <i class="ti ti-mail"></i>
                  </button>
                  <button class="text-gray-400 hover:text-green-500">
                    <i class="ti ti-message-circle"></i>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Welcome Screen (when no workspace is selected) -->
        <div v-else class="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6 mb-4 text-center">
          <div class="mb-4">
            <i class="ti ti-users-group text-5xl text-blue-500 dark:text-blue-400"></i>
          </div>
          <h3 class="text-xl font-bold text-gray-800 dark:text-white mb-2">Welcome to Collaboration Hub</h3>
          <p class="text-gray-600 dark:text-gray-300 mb-6 max-w-md mx-auto">
            Connect with your team, manage projects, and streamline your workflow all in one place.
          </p>
          <div class="flex justify-center space-x-4">
            <button class="btn btn-primary" @click="createWorkspace">
              <i class="ti ti-plus mr-1"></i> Create Workspace
            </button>
            <button class="btn btn-outline-secondary" @click="showTutorial">
              <i class="ti ti-help mr-1"></i> Take a Tour
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Modals -->
    <!-- Workspace Creation Modal -->
    <div v-if="showWorkspaceModal" class="modal-backdrop">
      <div class="modal-content max-w-md">
        <div class="modal-header">
          <h3 class="text-lg font-bold">{{ editingWorkspace ? 'Edit' : 'Create' }} Workspace</h3>
          <button @click="cancelWorkspaceModal" class="text-gray-500 hover:text-gray-700 dark:hover:text-gray-300">
            <i class="ti ti-x"></i>
          </button>
        </div>
        <div class="modal-body">
          <div class="form-group mb-4">
            <label class="form-label">Workspace Name</label>
            <input type="text" v-model="workspaceForm.name" class="form-input" placeholder="Enter workspace name" />
          </div>
          <div class="form-group mb-4">
            <label class="form-label">Description</label>
            <textarea v-model="workspaceForm.description" class="form-textarea" rows="3" placeholder="Enter description"></textarea>
          </div>
          <div class="grid grid-cols-2 gap-4 mb-4">
            <div class="form-group">
              <label class="form-label">Icon</label>
              <select v-model="workspaceForm.icon" class="form-select">
                <option value="folder">Folder</option>
                <option value="briefcase">Briefcase</option>
                <option value="users">Team</option>
                <option value="rocket">Project</option>
                <option value="bulb">Ideas</option>
                <option value="chart-bar">Analytics</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">Color</label>
              <select v-model="workspaceForm.color" class="form-select">
                <option value="blue">Blue</option>
                <option value="green">Green</option>
                <option value="purple">Purple</option>
                <option value="orange">Orange</option>
                <option value="red">Red</option>
                <option value="teal">Teal</option>
              </select>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button @click="cancelWorkspaceModal" class="btn btn-outline-secondary">Cancel</button>
          <button @click="saveWorkspace" class="btn btn-primary">{{ editingWorkspace ? 'Update' : 'Create' }}</button>
        </div>
      </div>
    </div>

    <!-- Project Creation Modal -->
    <div v-if="showProjectModal" class="modal-backdrop">
      <div class="modal-content max-w-md">
        <div class="modal-header">
          <h3 class="text-lg font-bold">{{ editingProject ? 'Edit' : 'Create' }} Project</h3>
          <button @click="cancelProjectModal" class="text-gray-500 hover:text-gray-700 dark:hover:text-gray-300">
            <i class="ti ti-x"></i>
          </button>
        </div>
        <div class="modal-body">
          <div class="form-group mb-4">
            <label class="form-label">Project Name</label>
            <input type="text" v-model="projectForm.name" class="form-input" placeholder="Enter project name" />
          </div>
          <div class="form-group mb-4">
            <label class="form-label">Description</label>
            <textarea v-model="projectForm.description" class="form-textarea" rows="3" placeholder="Enter description"></textarea>
          </div>
          <div class="form-group mb-4">
            <label class="form-label">Status</label>
            <select v-model="projectForm.status" class="form-select">
              <option value="planning">Planning</option>
              <option value="active">Active</option>
              <option value="onHold">On Hold</option>
              <option value="completed">Completed</option>
            </select>
          </div>
          <div class="form-group mb-4">
            <label class="form-label">Due Date</label>
            <input type="date" v-model="projectForm.dueDate" class="form-input" />
          </div>
        </div>
        <div class="modal-footer">
          <button @click="cancelProjectModal" class="btn btn-outline-secondary">Cancel</button>
          <button @click="saveProject" class="btn btn-primary">{{ editingProject ? 'Update' : 'Create' }}</button>
        </div>
      </div>
    </div>

    <!-- Task Modal -->
    <div v-if="showTaskModal" class="modal-backdrop">
      <div class="modal-content max-w-md">
        <div class="modal-header">
          <h3 class="text-lg font-bold">{{ editingTask ? 'Edit' : 'Create' }} Task</h3>
          <button @click="cancelTaskModal" class="text-gray-500 hover:text-gray-700 dark:hover:text-gray-300">
            <i class="ti ti-x"></i>
          </button>
        </div>
        <div class="modal-body">
          <div class="form-group mb-4">
            <label class="form-label">Task Title</label>
            <input type="text" v-model="taskForm.title" class="form-input" placeholder="Enter task title" />
          </div>
          <div class="form-group mb-4">
            <label class="form-label">Description</label>
            <textarea v-model="taskForm.description" class="form-textarea" rows="3" placeholder="Enter description"></textarea>
          </div>
          <div class="grid grid-cols-2 gap-4 mb-4">
            <div class="form-group">
              <label class="form-label">Priority</label>
              <select v-model="taskForm.priority" class="form-select">
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Urgent">Urgent</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">Due Date</label>
              <input type="date" v-model="taskForm.dueDate" class="form-input" />
            </div>
          </div>
          <div class="form-group mb-4">
            <label class="form-label">Assignee</label>
            <select v-model="taskForm.assigneeId" class="form-select">
              <option v-for="member in selectedWorkspace?.members" :key="member.id" :value="member.id">
                {{ member.name }}
              </option>
            </select>
          </div>
        </div>
        <div class="modal-footer">
          <button @click="cancelTaskModal" class="btn btn-outline-secondary">Cancel</button>
          <button @click="saveTask" class="btn btn-primary">{{ editingTask ? 'Update' : 'Create' }}</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'

// Props & Emits
const props = defineProps<{
  agencyId?: number
}>()

// Current User
const currentUser = ref({
  id: 1,
  name: 'Alex Johnson',
  avatar: '/images/avatars/avatar-1.jpg',
  role: 'Agency Admin'
})

// State
const workspaces = ref<any[]>([])
const selectedWorkspace = ref<any>(null)
const selectedProject = ref<any>(null)
const workspaceSearch = ref('')
const workspaceFilter = ref('all')
const taskFilter = ref('all')
const newComments = ref<Record<number, string>>({})

// Modal state
const showWorkspaceModal = ref(false)
const showProjectModal = ref(false)
const showTaskModal = ref(false)
const editingWorkspace = ref<any>(null)
const editingProject = ref<any>(null)
const editingTask = ref<any>(null)

// Form state
const workspaceForm = ref({
  name: '',
  description: '',
  icon: 'folder',
  color: 'blue'
})

const projectForm = ref({
  name: '',
  description: '',
  status: 'planning',
  dueDate: new Date().toISOString().split('T')[0]
})

const taskForm = ref({
  title: '',
  description: '',
  priority: 'Medium',
  dueDate: new Date().toISOString().split('T')[0],
  assigneeId: 0
})

// Computed
const filteredWorkspaces = computed(() => {
  let filtered = workspaces.value
  
  // Apply search filter
  if (workspaceSearch.value) {
    const search = workspaceSearch.value.toLowerCase()
    filtered = filtered.filter(w => 
      w.name.toLowerCase().includes(search) || 
      w.description.toLowerCase().includes(search)
    )
  }
  
  // Apply category filter
  if (workspaceFilter.value === 'recent') {
    filtered = [...filtered].sort((a, b) => new Date(b.lastAccessed).getTime() - new Date(a.lastAccessed).getTime())
  } else if (workspaceFilter.value === 'favorite') {
    filtered = filtered.filter(w => w.favorite)
  } else if (workspaceFilter.value === 'my') {
    filtered = filtered.filter(w => w.createdBy === currentUser.value.id)
  }
  
  return filtered
})

const filteredTasks = computed(() => {
  if (!selectedProject.value) return []
  
  let filtered = selectedProject.value.tasks
  
  if (taskFilter.value === 'active') {
    filtered = filtered.filter((t: any) => !t.completed)
  } else if (taskFilter.value === 'completed') {
    filtered = filtered.filter((t: any) => t.completed)
  } else if (taskFilter.value === 'my') {
    filtered = filtered.filter((t: any) => t.assignee.id === currentUser.value.id)
  }
  
  return filtered
})

// Methods
const refreshData = () => {
  // In a real app, this would fetch fresh data from the API
  console.log('Refreshing data...')
}

const selectWorkspace = (workspace: any) => {
  selectedWorkspace.value = workspace
  selectedProject.value = null
  
  // Update last accessed timestamp
  const index = workspaces.value.findIndex(w => w.id === workspace.id)
  if (index !== -1) {
    workspaces.value[index].lastAccessed = new Date().toISOString()
  }
}

const selectProject = (project: any) => {
  selectedProject.value = project
}

const toggleFavorite = (workspace: any) => {
  workspace.favorite = !workspace.favorite
}

const showWorkspaceMenu = (workspace: any) => {
  // In a real app, this would show a dropdown menu
  console.log('Show workspace menu for:', workspace.name)
}

const createWorkspace = () => {
  editingWorkspace.value = null
  workspaceForm.value = {
    name: '',
    description: '',
    icon: 'folder',
    color: 'blue'
  }
  showWorkspaceModal.value = true
}

const editWorkspace = () => {
  if (!selectedWorkspace.value) return
  
  editingWorkspace.value = selectedWorkspace.value
  workspaceForm.value = {
    name: selectedWorkspace.value.name,
    description: selectedWorkspace.value.description,
    icon: selectedWorkspace.value.icon,
    color: selectedWorkspace.value.color
  }
  
  showWorkspaceModal.value = true
}

const saveWorkspace = () => {
  if (editingWorkspace.value) {
    // Update existing workspace
    const index = workspaces.value.findIndex(w => w.id === editingWorkspace.value.id)
    if (index !== -1) {
      workspaces.value[index] = {
        ...workspaces.value[index],
        name: workspaceForm.value.name,
        description: workspaceForm.value.description,
        icon: workspaceForm.value.icon,
        color: workspaceForm.value.color,
        lastUpdated: new Date().toISOString()
      }
      
      // Update selected workspace if it's the one being edited
      if (selectedWorkspace.value?.id === editingWorkspace.value.id) {
        selectedWorkspace.value = { ...workspaces.value[index] }
      }
    }
  } else {
    // Create new workspace
    const newWorkspace = {
      id: Date.now(),
      name: workspaceForm.value.name,
      description: workspaceForm.value.description,
      icon: workspaceForm.value.icon,
      color: workspaceForm.value.color,
      createdBy: currentUser.value.id,
      createdAt: new Date().toISOString(),
      lastUpdated: new Date().toISOString(),
      lastAccessed: new Date().toISOString(),
      favorite: false,
      projects: [],
      members: [{
        id: currentUser.value.id,
        name: currentUser.value.name,
        avatar: currentUser.value.avatar,
        role: 'Owner'
      }],
      activities: [{
        type: 'create',
        user: {
          id: currentUser.value.id,
          name: currentUser.value.name,
          avatar: currentUser.value.avatar
        },
        action: 'created workspace',
        target: workspaceForm.value.name,
        timestamp: new Date().toISOString()
      }]
    }
    
    workspaces.value.push(newWorkspace)
    selectWorkspace(newWorkspace)
  }
  
  showWorkspaceModal.value = false
  editingWorkspace.value = null
}

const cancelWorkspaceModal = () => {
  showWorkspaceModal.value = false
  editingWorkspace.value = null
}

const createProject = () => {
  if (!selectedWorkspace.value) return
  
  editingProject.value = null
  projectForm.value = {
    name: '',
    description: '',
    status: 'planning',
    dueDate: new Date().toISOString().split('T')[0]
  }
  
  showProjectModal.value = true
}

const saveProject = () => {
  if (!selectedWorkspace.value) return
  
  if (editingProject.value) {
    // Update existing project
    const index = selectedWorkspace.value.projects.findIndex((p: any) => p.id === editingProject.value.id)
    if (index !== -1) {
      selectedWorkspace.value.projects[index] = {
        ...selectedWorkspace.value.projects[index],
        name: projectForm.value.name,
        description: projectForm.value.description,
        status: projectForm.value.status,
        dueDate: projectForm.value.dueDate,
        lastUpdated: new Date().toISOString()
      }
      
      // Update selected project if it's the one being edited
      if (selectedProject.value?.id === editingProject.value.id) {
        selectedProject.value = { ...selectedWorkspace.value.projects[index] }
      }
    }
  } else {
    // Create new project
    const newProject = {
      id: Date.now(),
      name: projectForm.value.name,
      description: projectForm.value.description,
      status: projectForm.value.status,
      dueDate: projectForm.value.dueDate,
      createdBy: currentUser.value.id,
      createdAt: new Date().toISOString(),
      lastUpdated: new Date().toISOString(),
      tasks: []
    }
    
    selectedWorkspace.value.projects.push(newProject)
    
    // Add activity
    selectedWorkspace.value.activities.unshift({
      type: 'create',
      user: {
        id: currentUser.value.id,
        name: currentUser.value.name,
        avatar: currentUser.value.avatar
      },
      action: 'created project',
      target: newProject.name,
      timestamp: new Date().toISOString()
    })
    
    selectProject(newProject)
  }
  
  showProjectModal.value = false
  editingProject.value = null
}

const cancelProjectModal = () => {
  showProjectModal.value = false
  editingProject.value = null
}

const showProjectSettings = () => {
  if (!selectedProject.value) return
  
  editingProject.value = selectedProject.value
  projectForm.value = {
    name: selectedProject.value.name,
    description: selectedProject.value.description,
    status: selectedProject.value.status,
    dueDate: selectedProject.value.dueDate
  }
  
  showProjectModal.value = true
}

const addTask = () => {
  if (!selectedProject.value || !selectedWorkspace.value) return
  
  editingTask.value = null
  taskForm.value = {
    title: '',
    description: '',
    priority: 'Medium',
    dueDate: new Date().toISOString().split('T')[0],
    assigneeId: currentUser.value.id
  }
  
  showTaskModal.value = true
}

const editTask = (task: any) => {
  editingTask.value = task
  taskForm.value = {
    title: task.title,
    description: task.description,
    priority: task.priority,
    dueDate: task.dueDate,
    assigneeId: task.assignee.id
  }
  
  showTaskModal.value = true
}

const saveTask = () => {
  if (!selectedProject.value || !selectedWorkspace.value) return
  
  const assignee = selectedWorkspace.value.members.find((m: any) => m.id === taskForm.value.assigneeId)
  if (!assignee) return
  
  if (editingTask.value) {
    // Update existing task
    const index = selectedProject.value.tasks.findIndex((t: any) => t.id === editingTask.value.id)
    if (index !== -1) {
      selectedProject.value.tasks[index] = {
        ...selectedProject.value.tasks[index],
        title: taskForm.value.title,
        description: taskForm.value.description,
        priority: taskForm.value.priority,
        dueDate: taskForm.value.dueDate,
        assignee: assignee,
        lastUpdated: new Date().toISOString()
      }
    }
    
    // Add activity
    selectedWorkspace.value.activities.unshift({
      type: 'update',
      user: {
        id: currentUser.value.id,
        name: currentUser.value.name,
        avatar: currentUser.value.avatar
      },
      action: 'updated task',
      target: taskForm.value.title,
      timestamp: new Date().toISOString()
    })
  } else {
    // Create new task
    const newTask = {
      id: Date.now(),
      title: taskForm.value.title,
      description: taskForm.value.description,
      priority: taskForm.value.priority,
      dueDate: taskForm.value.dueDate,
      assignee: assignee,
      completed: false,
      createdBy: currentUser.value.id,
      createdAt: new Date().toISOString(),
      lastUpdated: new Date().toISOString(),
      comments: []
    }
    
    selectedProject.value.tasks.push(newTask)
    
    // Add activity
    selectedWorkspace.value.activities.unshift({
      type: 'create',
      user: {
        id: currentUser.value.id,
        name: currentUser.value.name,
        avatar: currentUser.value.avatar
      },
      action: 'created task',
      target: newTask.title,
      timestamp: new Date().toISOString()
    })
  }
  
  showTaskModal.value = false
  editingTask.value = null
}

const cancelTaskModal = () => {
  showTaskModal.value = false
  editingTask.value = null
}

const deleteTask = (task: any) => {
  if (!selectedProject.value || !selectedWorkspace.value) return
  
  // In a real app, this would show a confirmation dialog
  if (confirm(`Are you sure you want to delete the task "${task.title}"?`)) {
    selectedProject.value.tasks = selectedProject.value.tasks.filter((t: any) => t.id !== task.id)
    
    // Add activity
    selectedWorkspace.value.activities.unshift({
      type: 'delete',
      user: {
        id: currentUser.value.id,
        name: currentUser.value.name,
        avatar: currentUser.value.avatar
      },
      action: 'deleted task',
      target: task.title,
      timestamp: new Date().toISOString()
    })
  }
}

const toggleTaskCompletion = (task: any) => {
  if (!selectedWorkspace.value) return
  
  task.completed = !task.completed
  task.lastUpdated = new Date().toISOString()
  
  // Add activity
  selectedWorkspace.value.activities.unshift({
    type: task.completed ? 'complete' : 'reopen',
    user: {
      id: currentUser.value.id,
      name: currentUser.value.name,
      avatar: currentUser.value.avatar
    },
    action: task.completed ? 'completed task' : 'reopened task',
    target: task.title,
    timestamp: new Date().toISOString()
  })
}

const addComment = (task: any) => {
  if (!newComments.value[task.id] || !selectedWorkspace.value) return
  
  const comment = {
    id: Date.now(),
    user: {
      id: currentUser.value.id,
      name: currentUser.value.name,
      avatar: currentUser.value.avatar
    },
    text: newComments.value[task.id],
    date: new Date().toISOString()
  }
  
  if (!task.comments) {
    task.comments = []
  }
  
  task.comments.push(comment)
  newComments.value[task.id] = ''
  
  // Add activity
  selectedWorkspace.value.activities.unshift({
    type: 'comment',
    user: {
      id: currentUser.value.id,
      name: currentUser.value.name,
      avatar: currentUser.value.avatar
    },
    action: 'commented on',
    target: task.title,
    timestamp: new Date().toISOString(),
    details: comment.text.length > 50 ? comment.text.substring(0, 50) + '...' : comment.text
  })
}

const inviteMembers = () => {
  // In a real app, this would open an invite modal
  alert('Invite members functionality would open here')
}

const showTutorial = () => {
  // In a real app, this would start a guided tour
  alert('Tutorial would start here')
}

const getTotalTasks = () => {
  if (!selectedWorkspace.value) return 0
  
  return selectedWorkspace.value.projects.reduce((total: number, project: any) => {
    return total + project.tasks.length
  }, 0)
}

// Utility functions
const getWorkspaceColorClass = (color: string) => {
  const colorMap: Record<string, string> = {
    blue: 'bg-blue-500',
    green: 'bg-green-500',
    purple: 'bg-purple-500',
    orange: 'bg-orange-500',
    red: 'bg-red-500',
    teal: 'bg-teal-500'
  }
  
  return colorMap[color] || 'bg-blue-500'
}

const getStatusClass = (status: string) => {
  const statusMap: Record<string, string> = {
    planning: 'bg-purple-500',
    active: 'bg-green-500',
    onHold: 'bg-orange-500',
    completed: 'bg-blue-500'
  }
  
  return statusMap[status] || 'bg-gray-500'
}

const getPriorityClass = (priority: string) => {
  const priorityMap: Record<string, string> = {
    Low: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300',
    Medium: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300',
    High: 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300',
    Urgent: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300'
  }
  
  return priorityMap[priority] || ''
}

const getActivityIconClass = (type: string) => {
  const typeMap: Record<string, string> = {
    create: 'bg-green-500',
    update: 'bg-blue-500',
    delete: 'bg-red-500',
    complete: 'bg-purple-500',
    reopen: 'bg-orange-500',
    comment: 'bg-teal-500'
  }
  
  return typeMap[type] || 'bg-gray-500'
}

const getActivityIcon = (type: string) => {
  const iconMap: Record<string, string> = {
    create: 'plus',
    update: 'pencil',
    delete: 'trash',
    complete: 'check',
    reopen: 'refresh',
    comment: 'message-circle'
  }
  
  return iconMap[type] || 'activity'
}

const formatDate = (dateString: string) => {
  const date = new Date(dateString)
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

const formatTimeAgo = (dateString: string) => {
  const date = new Date(dateString)
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffSec = Math.round(diffMs / 1000)
  const diffMin = Math.round(diffSec / 60)
  const diffHour = Math.round(diffMin / 60)
  const diffDay = Math.round(diffHour / 24)
  
  if (diffSec < 60) {
    return 'just now'
  } else if (diffMin < 60) {
    return `${diffMin}m ago`
  } else if (diffHour < 24) {
    return `${diffHour}h ago`
  } else if (diffDay < 7) {
    return `${diffDay}d ago`
  } else {
    return formatDate(dateString)
  }
}

// Initialize with mock data
onMounted(() => {
  // In a real app, this would fetch data from an API
  workspaces.value = [
    {
      id: 1,
      name: 'Marketing Campaigns',
      description: 'Workspace for all marketing campaign planning and execution',
      icon: 'megaphone',
      color: 'blue',
      createdBy: 1,
      createdAt: '2023-06-15T10:00:00Z',
      lastUpdated: '2023-09-20T14:30:00Z',
      lastAccessed: '2023-09-25T09:15:00Z',
      favorite: true,
      projects: [
        {
          id: 101,
          name: 'Q4 Social Media Campaign',
          description: 'Planning and execution of Q4 social media marketing campaign',
          status: 'active',
          dueDate: '2023-12-15',
          createdBy: 1,
          createdAt: '2023-09-01T08:00:00Z',
          lastUpdated: '2023-09-20T14:30:00Z',
          tasks: [
            {
              id: 1001,
              title: 'Create content calendar',
              description: 'Develop a content calendar for October-December',
              priority: 'High',
              dueDate: '2023-10-05',
              assignee: {
                id: 1,
                name: 'Alex Johnson',
                avatar: '/images/avatars/avatar-1.jpg'
              },
              completed: true,
              createdBy: 1,
              createdAt: '2023-09-10T09:00:00Z',
              lastUpdated: '2023-09-15T11:30:00Z',
              comments: [
                {
                  id: 10001,
                  user: {
                    id: 2,
                    name: 'Sarah Williams',
                    avatar: '/images/avatars/avatar-2.jpg'
                  },
                  text: 'I have some ideas for the Instagram content. Let\'s discuss in our next meeting.',
                  date: '2023-09-12T10:15:00Z'
                },
                {
                  id: 10002,
                  user: {
                    id: 1,
                    name: 'Alex Johnson',
                    avatar: '/images/avatars/avatar-1.jpg'
                  },
                  text: 'Sounds good! I\'ll add it to the agenda.',
                  date: '2023-09-12T10:30:00Z'
                }
              ]
            },
            {
              id: 1002,
              title: 'Design campaign assets',
              description: 'Create visual assets for social media campaign',
              priority: 'Medium',
              dueDate: '2023-10-10',
              assignee: {
                id: 3,
                name: 'Michael Chen',
                avatar: '/images/avatars/avatar-3.jpg'
              },
              completed: false,
              createdBy: 1,
              createdAt: '2023-09-10T09:15:00Z',
              lastUpdated: '2023-09-10T09:15:00Z',
              comments: []
            },
            {
              id: 1003,
              title: 'Set up ad campaigns',
              description: 'Configure and launch social media ad campaigns',
              priority: 'High',
              dueDate: '2023-10-15',
              assignee: {
                id: 2,
                name: 'Sarah Williams',
                avatar: '/images/avatars/avatar-2.jpg'
              },
              completed: false,
              createdBy: 1,
              createdAt: '2023-09-10T09:30:00Z',
              lastUpdated: '2023-09-10T09:30:00Z',
              comments: []
            }
          ]
        },
        {
          id: 102,
          name: 'Website Redesign',
          description: 'Project to redesign the company website',
          status: 'planning',
          dueDate: '2024-01-31',
          createdBy: 1,
          createdAt: '2023-09-05T10:00:00Z',
          lastUpdated: '2023-09-05T10:00:00Z',
          tasks: [
            {
              id: 1004,
              title: 'Gather requirements',
              description: 'Collect requirements from stakeholders',
              priority: 'Medium',
              dueDate: '2023-09-30',
              assignee: {
                id: 1,
                name: 'Alex Johnson',
                avatar: '/images/avatars/avatar-1.jpg'
              },
              completed: false,
              createdBy: 1,
              createdAt: '2023-09-10T10:00:00Z',
              lastUpdated: '2023-09-10T10:00:00Z',
              comments: []
            }
          ]
        }
      ],
      members: [
        {
          id: 1,
          name: 'Alex Johnson',
          avatar: '/images/avatars/avatar-1.jpg',
          role: 'Owner'
        },
        {
          id: 2,
          name: 'Sarah Williams',
          avatar: '/images/avatars/avatar-2.jpg',
          role: 'Admin'
        },
        {
          id: 3,
          name: 'Michael Chen',
          avatar: '/images/avatars/avatar-3.jpg',
          role: 'Member'
        },
        {
          id: 4,
          name: 'Emily Davis',
          avatar: '/images/avatars/avatar-4.jpg',
          role: 'Member'
        }
      ],
      activities: [
        {
          type: 'create',
          user: {
            id: 1,
            name: 'Alex Johnson',
            avatar: '/images/avatars/avatar-1.jpg'
          },
          action: 'created task',
          target: 'Create content calendar',
          timestamp: '2023-09-10T09:00:00Z'
        },
        {
          type: 'update',
          user: {
            id: 2,
            name: 'Sarah Williams',
            avatar: '/images/avatars/avatar-2.jpg'
          },
          action: 'updated project',
          target: 'Q4 Social Media Campaign',
          timestamp: '2023-09-08T14:30:00Z'
        },
        {
          type: 'comment',
          user: {
            id: 2,
            name: 'Sarah Williams',
            avatar: '/images/avatars/avatar-2.jpg'
          },
          action: 'commented on',
          target: 'Create content calendar',
          timestamp: '2023-09-12T10:15:00Z',
          details: 'I have some ideas for the Instagram content. Let\'s discuss in our next meeting.'
        },
        {
          type: 'create',
          user: {
            id: 1,
            name: 'Alex Johnson',
            avatar: '/images/avatars/avatar-1.jpg'
          },
          action: 'created project',
          target: 'Website Redesign',
          timestamp: '2023-09-05T10:00:00Z'
        }
      ]
    },
    {
      id: 2,
      name: 'Client Projects',
      description: 'Workspace for client project management',
      icon: 'briefcase',
      color: 'green',
      createdBy: 1,
      createdAt: '2023-05-10T08:00:00Z',
      lastUpdated: '2023-09-15T11:00:00Z',
      lastAccessed: '2023-09-22T13:45:00Z',
      favorite: false,
      projects: [],
      members: [
        {
          id: 1,
          name: 'Alex Johnson',
          avatar: '/images/avatars/avatar-1.jpg',
          role: 'Owner'
        },
        {
          id: 2,
          name: 'Sarah Williams',
          avatar: '/images/avatars/avatar-2.jpg',
          role: 'Admin'
        }
      ],
      activities: []
    }
  ]
})
</script>

<style scoped>
.collaboration-hub {
  transition: all 0.3s ease;
}

.modal-backdrop {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 50;
}

.modal-content {
  background-color: white;
  border-radius: 0.5rem;
  width: 100%;
  max-width: 500px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem;
  border-bottom: 1px solid #e5e7eb;
}

.modal-body {
  padding: 1rem;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 0.5rem;
  padding: 1rem;
  border-top: 1px solid #e5e7eb;
}

.workspace-list,
.project-list,
.tasks-list {
  scrollbar-width: thin;
  scrollbar-color: rgba(156, 163, 175, 0.5) transparent;
}

.workspace-list::-webkit-scrollbar,
.project-list::-webkit-scrollbar,
.tasks-list::-webkit-scrollbar {
  width: 4px;
}

.workspace-list::-webkit-scrollbar-track,
.project-list::-webkit-scrollbar-track,
.tasks-list::-webkit-scrollbar-track {
  background: transparent;
}

.workspace-list::-webkit-scrollbar-thumb,
.project-list::-webkit-scrollbar-thumb,
.tasks-list::-webkit-scrollbar-thumb {
  background-color: rgba(156, 163, 175, 0.5);
  border-radius: 20px;
}

@media (max-width: 768px) {
  .grid-cols-3 {
    grid-template-columns: 1fr;
  }
}
</style>


