<template>
  <div class="campaign-scheduler bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden">
    <!-- Header -->
    <div class="p-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
      <h3 class="text-lg font-semibold text-gray-800 dark:text-white flex items-center">
        <i class="fas fa-calendar-alt text-purple-500 mr-2"></i>
        Campaign Scheduler
      </h3>
      <p class="text-sm text-gray-600 dark:text-gray-400 mt-1">
        Schedule and automate your campaign management
      </p>
    </div>

    <!-- Main Content -->
    <div class="p-4">
      <!-- Tabs -->
      <div class="border-b border-gray-200 dark:border-gray-700">
        <nav class="-mb-px flex space-x-6" aria-label="Tabs">
          <button
            v-for="tab in tabs"
            :key="tab.id"
            @click="activeTab = tab.id"
            :class="[
              'py-2 px-1 text-sm font-medium border-b-2 whitespace-nowrap',
              activeTab === tab.id
                ? 'border-purple-500 text-purple-600 dark:text-purple-400'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300 dark:hover:border-gray-600'
            ]"
          >
            <i :class="[tab.icon, 'mr-1']"></i>
            {{ tab.name }}
          </button>
        </nav>
      </div>

      <!-- Calendar View Tab -->
      <div v-if="activeTab === 'calendar'" class="py-4">
        <!-- Calendar Controls -->
        <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div class="flex items-center space-x-2">
            <button 
              class="inline-flex items-center px-2 py-1 border border-gray-300 dark:border-gray-700 rounded-md shadow-sm text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 dark:focus:ring-offset-gray-900"
              @click="previousMonth"
            >
              <i class="fas fa-chevron-left"></i>
            </button>
            <h4 class="text-base font-medium text-gray-900 dark:text-white">{{ currentMonthYear }}</h4>
            <button 
              class="inline-flex items-center px-2 py-1 border border-gray-300 dark:border-gray-700 rounded-md shadow-sm text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 dark:focus:ring-offset-gray-900"
              @click="nextMonth"
            >
              <i class="fas fa-chevron-right"></i>
            </button>
            <button 
              class="ml-2 inline-flex items-center px-3 py-1 border border-gray-300 dark:border-gray-700 rounded-md shadow-sm text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 dark:focus:ring-offset-gray-900"
              @click="currentMonth"
            >
              Today
            </button>
          </div>
          
          <div class="flex items-center space-x-2">
            <select
              v-model="calendarView"
              class="text-sm border border-gray-300 dark:border-gray-700 rounded-md shadow-sm focus:outline-none focus:ring-purple-500 focus:border-purple-500 dark:bg-gray-800 dark:text-white px-3 py-1.5"
            >
              <option value="month">Month</option>
              <option value="week">Week</option>
              <option value="day">Day</option>
            </select>
            
            <button 
              class="inline-flex items-center px-3 py-1.5 border border-transparent text-sm leading-4 font-medium rounded-md shadow-sm text-white bg-purple-600 hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 dark:focus:ring-offset-gray-800"
              @click="showNewEventModal = true"
            >
              <i class="fas fa-plus mr-1"></i>
              New Event
            </button>
          </div>
        </div>

        <!-- Calendar Grid -->
        <div class="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden">
          <!-- Days of Week Header -->
          <div class="grid grid-cols-7 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
            <div 
              v-for="day in daysOfWeek" 
              :key="day"
              class="py-2 text-center text-xs font-medium text-gray-500 dark:text-gray-400"
            >
              {{ day }}
            </div>
          </div>
          
          <!-- Calendar Days -->
          <div class="grid grid-cols-7 grid-rows-6 h-96 overflow-y-auto">
            <div 
              v-for="(day, index) in calendarDays" 
              :key="index"
              :class="[
                'border-b border-r border-gray-200 dark:border-gray-700 p-1 h-full',
                day.isCurrentMonth ? 'bg-white dark:bg-gray-800' : 'bg-gray-50 dark:bg-gray-900',
                day.isToday ? 'bg-purple-50 dark:bg-purple-900 dark:bg-opacity-20' : '',
                index % 7 === 6 ? 'border-r-0' : '',
                index >= 35 ? 'border-b-0' : ''
              ]"
            >
              <!-- Day Number -->
              <div 
                :class="[
                  'text-xs font-medium mb-1 p-1 rounded-full w-6 h-6 flex items-center justify-center',
                  day.isToday ? 'bg-purple-500 text-white' : day.isCurrentMonth ? 'text-gray-900 dark:text-white' : 'text-gray-400 dark:text-gray-500'
                ]"
              >
                {{ day.date.getDate() }}
              </div>
              
              <!-- Events for this day -->
              <div class="space-y-1 overflow-y-auto max-h-20">
                <div 
                  v-for="event in getEventsForDay(day.date)" 
                  :key="event.id"
                  :class="[
                    'text-xs px-1 py-0.5 rounded truncate cursor-pointer',
                    getEventTypeClass(event.type)
                  ]"
                  @click="showEventDetails(event)"
                >
                  {{ event.title }}
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Legend -->
        <div class="mt-4 flex flex-wrap gap-4">
          <div 
            v-for="type in eventTypes" 
            :key="type.id"
            class="flex items-center"
          >
            <span 
              :class="[getEventTypeClass(type.id), 'w-3 h-3 rounded-full mr-1']"
            ></span>
            <span class="text-xs text-gray-700 dark:text-gray-300">{{ type.name }}</span>
          </div>
        </div>
      </div>

      <!-- Scheduled Tasks Tab -->
      <div v-if="activeTab === 'tasks'" class="py-4">
        <!-- Filter Controls -->
        <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div class="flex flex-wrap items-center gap-3">
            <select
              v-model="taskFilter"
              class="text-sm border border-gray-300 dark:border-gray-700 rounded-md shadow-sm focus:outline-none focus:ring-purple-500 focus:border-purple-500 dark:bg-gray-800 dark:text-white px-3 py-1.5"
            >
              <option value="all">All Tasks</option>
              <option value="pending">Pending</option>
              <option value="completed">Completed</option>
              <option value="upcoming">Upcoming</option>
            </select>
            
            <select
              v-model="taskTypeFilter"
              class="text-sm border border-gray-300 dark:border-gray-700 rounded-md shadow-sm focus:outline-none focus:ring-purple-500 focus:border-purple-500 dark:bg-gray-800 dark:text-white px-3 py-1.5"
            >
              <option value="all">All Types</option>
              <option value="budget">Budget Updates</option>
              <option value="creative">Creative Rotations</option>
              <option value="targeting">Targeting Changes</option>
              <option value="status">Status Changes</option>
            </select>
          </div>
          
          <button 
            class="inline-flex items-center px-3 py-1.5 border border-transparent text-sm leading-4 font-medium rounded-md shadow-sm text-white bg-purple-600 hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 dark:focus:ring-offset-gray-800"
            @click="showNewTaskModal = true"
          >
            <i class="fas fa-plus mr-1"></i>
            New Task
          </button>
        </div>

        <!-- Tasks Table -->
        <div class="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden">
          <div class="overflow-x-auto">
            <table class="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
              <thead class="bg-gray-50 dark:bg-gray-900">
                <tr>
                  <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Task</th>
                  <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Campaign</th>
                  <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Type</th>
                  <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Schedule</th>
                  <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Status</th>
                  <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody class="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                <tr v-for="task in filteredTasks" :key="task.id" class="hover:bg-gray-50 dark:hover:bg-gray-700">
                  <td class="px-6 py-4 whitespace-nowrap">
                    <div class="flex items-start">
                      <div class="flex-shrink-0 h-4 w-4 mt-1">
                        <input 
                          type="checkbox" 
                          :checked="task.status === 'completed'"
                          @change="toggleTaskStatus(task)"
                          class="h-4 w-4 text-purple-600 focus:ring-purple-500 border-gray-300 dark:border-gray-700 rounded"
                        >
                      </div>
                      <div class="ml-3">
                        <p 
                          :class="[
                            'text-sm font-medium',
                            task.status === 'completed' ? 'text-gray-400 dark:text-gray-500 line-through' : 'text-gray-900 dark:text-white'
                          ]"
                        >
                          {{ task.title }}
                        </p>
                        <p class="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{{ task.description }}</p>
                      </div>
                    </div>
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                    {{ task.campaign }}
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap">
                    <span 
                      :class="[
                        'px-2 py-1 text-xs rounded-full',
                        getTaskTypeClass(task.type)
                      ]"
                    >
                      {{ getTaskTypeName(task.type) }}
                    </span>
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                    <div class="flex items-center">
                      <i class="fas fa-clock mr-1.5 text-gray-400"></i>
                      <span>{{ formatSchedule(task) }}</span>
                    </div>
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap">
                    <span 
                      :class="[
                        'px-2 py-1 text-xs rounded-full',
                        task.status === 'completed' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' :
                        task.status === 'pending' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200' :
                        'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
                      ]"
                    >
                      {{ task.status.charAt(0).toUpperCase() + task.status.slice(1) }}
                    </span>
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                    <button 
                      class="text-purple-600 hover:text-purple-900 dark:text-purple-400 dark:hover:text-purple-300 mr-3"
                      @click="editTask(task)"
                    >
                      <i class="fas fa-edit"></i>
                    </button>
                    <button 
                      class="text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300"
                      @click="deleteTask(task)"
                    >
                      <i class="fas fa-trash-alt"></i>
                    </button>
                  </td>
                </tr>
                
                <!-- Empty state -->
                <tr v-if="filteredTasks.length === 0">
                  <td colspan="6" class="px-6 py-10 text-center text-sm text-gray-500 dark:text-gray-400">
                    <div class="flex flex-col items-center">
                      <i class="fas fa-tasks text-gray-300 dark:text-gray-600 text-4xl mb-3"></i>
                      <p>No tasks found matching your filters.</p>
                      <button 
                        class="mt-2 inline-flex items-center px-3 py-1.5 border border-transparent text-sm leading-4 font-medium rounded-md text-purple-700 bg-purple-100 hover:bg-purple-200 dark:bg-purple-900 dark:text-purple-200 dark:hover:bg-purple-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 dark:focus:ring-offset-gray-900"
                        @click="resetFilters"
                      >
                        Reset Filters
                      </button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- Automation Rules Tab -->
      <div v-if="activeTab === 'automation'" class="py-4">
        <!-- Automation Controls -->
        <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div class="flex flex-wrap items-center gap-3">
            <select
              v-model="automationFilter"
              class="text-sm border border-gray-300 dark:border-gray-700 rounded-md shadow-sm focus:outline-none focus:ring-purple-500 focus:border-purple-500 dark:bg-gray-800 dark:text-white px-3 py-1.5"
            >
              <option value="all">All Rules</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
          
          <button 
            class="inline-flex items-center px-3 py-1.5 border border-transparent text-sm leading-4 font-medium rounded-md shadow-sm text-white bg-purple-600 hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 dark:focus:ring-offset-gray-800"
            @click="showNewRuleModal = true"
          >
            <i class="fas fa-plus mr-1"></i>
            New Rule
          </button>
        </div>

        <!-- Automation Rules List -->
        <div class="space-y-4">
          <div 
            v-for="rule in filteredRules" 
            :key="rule.id"
            class="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden"
          >
            <div class="px-4 py-3 bg-gray-50 dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
              <div class="flex items-center">
                <i :class="[getAutomationRuleIcon(rule.type), 'mr-2']"></i>
                <h5 class="text-sm font-medium text-gray-900 dark:text-white">{{ rule.name }}</h5>
              </div>
              <div class="flex items-center space-x-2">
                <span 
                  :class="[
                    'px-2 py-1 text-xs rounded-full',
                    rule.active ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
                  ]"
                >
                  {{ rule.active ? 'Active' : 'Inactive' }}
                </span>
                <button 
                  class="text-gray-400 hover:text-gray-500 dark:text-gray-500 dark:hover:text-gray-400"
                  @click="toggleRuleExpanded(rule)"
                >
                  <i :class="rule.expanded ? 'fas fa-chevron-up' : 'fas fa-chevron-down'"></i>
                </button>
              </div>
            </div>
            
            <div v-if="rule.expanded" class="p-4">
              <!-- Rule Details -->
              <div class="mb-4">
                <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <h6 class="text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Applies To</h6>
                    <p class="text-sm text-gray-900 dark:text-white">{{ rule.appliesTo }}</p>
                  </div>
                  <div>
                    <h6 class="text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Frequency</h6>
                    <p class="text-sm text-gray-900 dark:text-white">{{ rule.frequency }}</p>
                  </div>
                  <div>
                    <h6 class="text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Last Run</h6>
                    <p class="text-sm text-gray-900 dark:text-white">{{ rule.lastRun || 'Never' }}</p>
                  </div>
                </div>
              </div>
              
              <!-- Conditions -->
              <div class="mb-4">
                <h6 class="text-xs font-medium text-gray-700 dark:text-gray-300 mb-2">Conditions (When)</h6>
                <div class="bg-gray-50 dark:bg-gray-900 rounded-lg p-3">
                  <ul class="text-sm text-gray-600 dark:text-gray-400 space-y-2">
                    <li v-for="(condition, index) in rule.conditions" :key="index" class="flex items-center">
                      <i class="fas fa-check-circle text-green-500 mr-2"></i>
                      {{ condition }}
                    </li>
                  </ul>
                </div>
              </div>
              
              <!-- Actions -->
              <div class="mb-4">
                <h6 class="text-xs font-medium text-gray-700 dark:text-gray-300 mb-2">Actions (Then)</h6>
                <div class="bg-gray-50 dark:bg-gray-900 rounded-lg p-3">
                  <ul class="text-sm text-gray-600 dark:text-gray-400 space-y-2">
                    <li v-for="(action, index) in rule.actions" :key="index" class="flex items-center">
                      <i class="fas fa-play-circle text-blue-500 mr-2"></i>
                      {{ action }}
                    </li>
                  </ul>
                </div>
              </div>
              
              <!-- Rule Controls -->
              <div class="flex justify-end space-x-3">
                <button 
                  class="inline-flex items-center px-3 py-1.5 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 dark:focus:ring-offset-gray-900"
                  @click="editRule(rule)"
                >
                  Edit Rule
                </button>
                <button 
                  class="inline-flex items-center px-3 py-1.5 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 dark:focus:ring-offset-gray-900"
                  @click="runRuleNow(rule)"
                >
                  Run Now
                </button>
                <button 
                  :class="[
                    'inline-flex items-center px-3 py-1.5 border border-transparent text-sm font-medium rounded-md shadow-sm text-white focus:outline-none focus:ring-2 focus:ring-offset-2 dark:focus:ring-offset-gray-900',
                    rule.active ? 'bg-yellow-600 hover:bg-yellow-700 focus:ring-yellow-500' : 'bg-green-600 hover:bg-green-700 focus:ring-green-500'
                  ]"
                  @click="toggleRuleStatus(rule)"
                >
                  {{ rule.active ? 'Pause' : 'Activate' }}
                </button>
              </div>
            </div>
          </div>
          
          <!-- Empty state -->
          <div v-if="filteredRules.length === 0" class="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-8 text-center">
            <div class="flex flex-col items-center">
              <i class="fas fa-robot text-gray-300 dark:text-gray-600 text-4xl mb-3"></i>
              <h5 class="text-base font-medium text-gray-900 dark:text-white mb-1">No automation rules found</h5>
              <p class="text-sm text-gray-500 dark:text-gray-400 mb-4">Create your first automation rule to save time and optimize campaigns automatically.</p>
              <button 
                class="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-purple-600 hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 dark:focus:ring-offset-gray-900"
                @click="showNewRuleModal = true"
              >
                <i class="fas fa-plus mr-1.5"></i>
                Create Automation Rule
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- New Event Modal -->
      <div v-if="showNewEventModal" class="fixed inset-0 z-10 overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
        <div class="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
          <!-- Background overlay -->
          <div class="fixed inset-0 bg-gray-500 bg-opacity-75 dark:bg-gray-900 dark:bg-opacity-75 transition-opacity" aria-hidden="true"></div>

          <!-- Modal panel -->
          <div class="inline-block align-bottom bg-white dark:bg-gray-800 rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
            <div class="bg-white dark:bg-gray-800 px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
              <div class="sm:flex sm:items-start">
                <div class="mx-auto flex-shrink-0 flex items-center justify-center h-12 w-12 rounded-full bg-purple-100 dark:bg-purple-900 sm:mx-0 sm:h-10 sm:w-10">
                  <i class="fas fa-calendar-plus text-purple-600 dark:text-purple-400"></i>
                </div>
                <div class="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left w-full">
                  <h3 class="text-lg leading-6 font-medium text-gray-900 dark:text-white" id="modal-title">Add Calendar Event</h3>
                  
                  <div class="mt-4 space-y-4">
                    <div>
                      <label for="event-title" class="block text-sm font-medium text-gray-700 dark:text-gray-300">Event Title</label>
                      <input 
                        type="text" 
                        id="event-title" 
                        v-model="newEvent.title"
                        class="mt-1 focus:ring-purple-500 focus:border-purple-500 block w-full shadow-sm sm:text-sm border-gray-300 dark:border-gray-700 rounded-md dark:bg-gray-800 dark:text-white"
                        placeholder="Enter event title"
                      >
                    </div>
                    
                    <div>
                      <label for="event-type" class="block text-sm font-medium text-gray-700 dark:text-gray-300">Event Type</label>
                      <select 
                        id="event-type" 
                        v-model="newEvent.type"
                        class="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 dark:border-gray-700 focus:outline-none focus:ring-purple-500 focus:border-purple-500 sm:text-sm rounded-md dark:bg-gray-800 dark:text-white"
                      >
                        <option v-for="type in eventTypes" :key="type.id" :value="type.id">{{ type.name }}</option>
                      </select>
                    </div>
                    
                    <div class="grid grid-cols-2 gap-4">
                      <div>
                        <label for="event-date" class="block text-sm font-medium text-gray-700 dark:text-gray-300">Date</label>
                        <input 
                          type="date" 
                          id="event-date" 
                          v-model="newEvent.date"
                          class="mt-1 focus:ring-purple-500 focus:border-purple-500 block w-full shadow-sm sm:text-sm border-gray-300 dark:border-gray-700 rounded-md dark:bg-gray-800 dark:text-white"
                        >
                      </div>
                      <div>
                        <label for="event-time" class="block text-sm font-medium text-gray-700 dark:text-gray-300">Time</label>
                        <input 
                          type="time" 
                          id="event-time" 
                          v-model="newEvent.time"
                          class="mt-1 focus:ring-purple-500 focus:border-purple-500 block w-full shadow-sm sm:text-sm border-gray-300 dark:border-gray-700 rounded-md dark:bg-gray-800 dark:text-white"
                        >
                      </div>
                    </div>
                    
                    <div>
                      <label for="event-description" class="block text-sm font-medium text-gray-700 dark:text-gray-300">Description</label>
                      <textarea 
                        id="event-description" 
                        v-model="newEvent.description"
                        rows="3"
                        class="mt-1 focus:ring-purple-500 focus:border-purple-500 block w-full shadow-sm sm:text-sm border-gray-300 dark:border-gray-700 rounded-md dark:bg-gray-800 dark:text-white"
                        placeholder="Enter event description"
                      ></textarea>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div class="bg-gray-50 dark:bg-gray-900 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
              <button 
                type="button" 
                class="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-purple-600 text-base font-medium text-white hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 dark:focus:ring-offset-gray-900 sm:ml-3 sm:w-auto sm:text-sm"
                @click="addEvent"
              >
                Add Event
              </button>
              <button 
                type="button" 
                class="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 dark:border-gray-600 shadow-sm px-4 py-2 bg-white dark:bg-gray-800 text-base font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 dark:focus:ring-offset-gray-900 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
                @click="showNewEventModal = false"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Event Details Modal -->
      <div v-if="showEventDetailsModal" class="fixed inset-0 z-10 overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
        <div class="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
          <!-- Background overlay -->
          <div class="fixed inset-0 bg-gray-500 bg-opacity-75 dark:bg-gray-900 dark:bg-opacity-75 transition-opacity" aria-hidden="true"></div>

          <!-- Modal panel -->
          <div class="inline-block align-bottom bg-white dark:bg-gray-800 rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
            <div class="bg-white dark:bg-gray-800 px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
              <div class="sm:flex sm:items-start">
                <div 
                  class="mx-auto flex-shrink-0 flex items-center justify-center h-12 w-12 rounded-full sm:mx-0 sm:h-10 sm:w-10"
                  :class="getEventTypeBackgroundClass(selectedEvent?.type)"
                >
                  <i :class="getEventTypeIconClass(selectedEvent?.type)"></i>
                </div>
                <div class="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left w-full">
                  <h3 class="text-lg leading-6 font-medium text-gray-900 dark:text-white" id="modal-title">{{ selectedEvent?.title }}</h3>
                  
                  <div class="mt-4 space-y-4">
                    <div class="flex items-center text-sm text-gray-500 dark:text-gray-400">
                      <i class="fas fa-calendar-day mr-2"></i>
                      <span>{{ formatEventDateTime(selectedEvent) }}</span>
                    </div>
                    
                    <div class="flex items-center text-sm text-gray-500 dark:text-gray-400">
                      <i class="fas fa-tag mr-2"></i>
                      <span>{{ getEventTypeName(selectedEvent?.type) }}</span>
                    </div>
                    
                    <div class="text-sm text-gray-500 dark:text-gray-400">
                      <p class="mb-1 font-medium">Description:</p>
                      <p>{{ selectedEvent?.description || 'No description provided.' }}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div class="bg-gray-50 dark:bg-gray-900 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
              <button 
                type="button" 
                class="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-purple-600 text-base font-medium text-white hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 dark:focus:ring-offset-gray-900 sm:ml-3 sm:w-auto sm:text-sm"
                @click="editEvent(selectedEvent)"
              >
                Edit
              </button>
              <button 
                type="button" 
                class="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 dark:border-gray-600 shadow-sm px-4 py-2 bg-white dark:bg-gray-800 text-base font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 dark:focus:ring-offset-gray-900 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
                @click="showEventDetailsModal = false"
              >
                Close
              </button>
              <button 
                type="button" 
                class="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 dark:border-gray-600 shadow-sm px-4 py-2 bg-white dark:bg-gray-800 text-base font-medium text-red-600 dark:text-red-400 hover:bg-gray-50 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 dark:focus:ring-offset-gray-900 sm:mt-0 sm:w-auto sm:text-sm"
                @click="deleteEvent(selectedEvent)"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'

// Tabs
const tabs = [
  { id: 'calendar', name: 'Calendar View', icon: 'fas fa-calendar-alt' },
  { id: 'tasks', name: 'Scheduled Tasks', icon: 'fas fa-tasks' },
  { id: 'automation', name: 'Automation Rules', icon: 'fas fa-robot' }
]
const activeTab = ref('calendar')

// Calendar data
const currentDate = ref(new Date())
const calendarView = ref('month')
const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

// Calendar navigation
const previousMonth = () => {
  const date = new Date(currentDate.value)
  date.setMonth(date.getMonth() - 1)
  currentDate.value = date
}

const nextMonth = () => {
  const date = new Date(currentDate.value)
  date.setMonth(date.getMonth() + 1)
  currentDate.value = date
}

const currentMonth = () => {
  currentDate.value = new Date()
}

// Calendar computed properties
const currentMonthYear = computed(() => {
  const options = { month: 'long', year: 'numeric' }
  return currentDate.value.toLocaleDateString(undefined, options)
})

const calendarDays = computed(() => {
  const year = currentDate.value.getFullYear()
  const month = currentDate.value.getMonth()
  
  // First day of the month
  const firstDay = new Date(year, month, 1)
  // Last day of the month
  const lastDay = new Date(year, month + 1, 0)
  
  // Day of the week for the first day (0-6, where 0 is Sunday)
  const firstDayOfWeek = firstDay.getDay()
  
  // Total days in the month
  const daysInMonth = lastDay.getDate()
  
  // Array to hold all calendar days
  const days = []
  
  // Add days from previous month to fill the first week
  const prevMonthLastDay = new Date(year, month, 0).getDate()
  for (let i = firstDayOfWeek - 1; i >= 0; i--) {
    const date = new Date(year, month - 1, prevMonthLastDay - i)
    days.push({
      date,
      isCurrentMonth: false,
      isToday: isSameDay(date, new Date())
    })
  }
  
  // Add days of the current month
  for (let i = 1; i <= daysInMonth; i++) {
    const date = new Date(year, month, i)
    days.push({
      date,
      isCurrentMonth: true,
      isToday: isSameDay(date, new Date())
    })
  }
  
  // Add days from next month to complete the grid (6 rows x 7 columns = 42 cells)
  const remainingDays = 42 - days.length
  for (let i = 1; i <= remainingDays; i++) {
    const date = new Date(year, month + 1, i)
    days.push({
      date,
      isCurrentMonth: false,
      isToday: isSameDay(date, new Date())
    })
  }
  
  return days
})

// Helper function to check if two dates are the same day
const isSameDay = (date1, date2) => {
  return date1.getDate() === date2.getDate() &&
         date1.getMonth() === date2.getMonth() &&
         date1.getFullYear() === date2.getFullYear()
}

// Event types
const eventTypes = [
  { id: 'campaign-launch', name: 'Campaign Launch', icon: 'fas fa-rocket', color: 'purple' },
  { id: 'budget-update', name: 'Budget Update', icon: 'fas fa-money-bill-wave', color: 'green' },
  { id: 'creative-refresh', name: 'Creative Refresh', icon: 'fas fa-paint-brush', color: 'blue' },
  { id: 'performance-review', name: 'Performance Review', icon: 'fas fa-chart-line', color: 'orange' },
  { id: 'meeting', name: 'Meeting', icon: 'fas fa-users', color: 'indigo' },
  { id: 'deadline', name: 'Deadline', icon: 'fas fa-hourglass-end', color: 'red' }
]

// Events data
const events = ref([
  {
    id: 1,
    title: 'Summer Campaign Launch',
    type: 'campaign-launch',
    date: '2023-07-15',
    time: '09:00',
    description: 'Launch the summer promotional campaign across all platforms.'
  },
  {
    id: 2,
    title: 'Q3 Budget Review',
    type: 'budget-update',
    date: '2023-07-20',
    time: '14:00',
    description: 'Review and adjust Q3 advertising budgets based on Q2 performance.'
  },
  {
    id: 3,
    title: 'Holiday Creative Deadline',
    type: 'deadline',
    date: '2023-07-25',
    time: '18:00',
    description: 'Final deadline for holiday campaign creative assets submission.'
  },
  {
    id: 4,
    title: 'Weekly Performance Meeting',
    type: 'meeting',
    date: '2023-07-14',
    time: '10:00',
    description: 'Review campaign performance metrics with the marketing team.'
  },
  {
    id: 5,
    title: 'Facebook Ads Refresh',
    type: 'creative-refresh',
    date: '2023-07-18',
    time: '11:30',
    description: 'Update creative assets for the ongoing Facebook ad campaigns.'
  }
])

// Get events for a specific day
const getEventsForDay = (date) => {
  return events.value.filter(event => {
    const eventDate = new Date(event.date)
    return isSameDay(eventDate, date)
  })
}

// Event styling
const getEventTypeClass = (type) => {
  const eventType = eventTypes.find(t => t.id === type)
  if (!eventType) return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
  
  switch (eventType.color) {
    case 'purple':
      return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200'
    case 'green':
      return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
    case 'blue':
      return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
    case 'orange':
      return 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200'
    case 'indigo':
      return 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-200'
    case 'red':
      return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
    default:
      return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
  }
}

const getEventTypeBackgroundClass = (type) => {
  const eventType = eventTypes.find(t => t.id === type)
  if (!eventType) return 'bg-gray-100 dark:bg-gray-700'
  
  switch (eventType.color) {
    case 'purple':
      return 'bg-purple-100 dark:bg-purple-900'
    case 'green':
      return 'bg-green-100 dark:bg-green-900'
    case 'blue':
      return 'bg-blue-100 dark:bg-blue-900'
    case 'orange':
      return 'bg-orange-100 dark:bg-orange-900'
    case 'indigo':
      return 'bg-indigo-100 dark:bg-indigo-900'
    case 'red':
      return 'bg-red-100 dark:bg-red-900'
    default:
      return 'bg-gray-100 dark:bg-gray-700'
  }
}

const getEventTypeIconClass = (type) => {
  const eventType = eventTypes.find(t => t.id === type)
  if (!eventType) return 'fas fa-calendar text-gray-600 dark:text-gray-400'
  
  switch (eventType.color) {
    case 'purple':
      return `${eventType.icon} text-purple-600 dark:text-purple-400`
    case 'green':
      return `${eventType.icon} text-green-600 dark:text-green-400`
    case 'blue':
      return `${eventType.icon} text-blue-600 dark:text-blue-400`
    case 'orange':
      return `${eventType.icon} text-orange-600 dark:text-orange-400`
    case 'indigo':
      return `${eventType.icon} text-indigo-600 dark:text-indigo-400`
    case 'red':
      return `${eventType.icon} text-red-600 dark:text-red-400`
    default:
      return `${eventType.icon} text-gray-600 dark:text-gray-400`
  }
}

const getEventTypeName = (typeId) => {
  const eventType = eventTypes.find(t => t.id === typeId)
  return eventType ? eventType.name : 'Other'
}

// New event modal
const showNewEventModal = ref(false)
const newEvent = ref({
  title: '',
  type: 'meeting',
  date: '',
  time: '',
  description: ''
})

const addEvent = () => {
  // Validate form
  if (!newEvent.value.title || !newEvent.value.date) {
    // Show error message
    return
  }
  
  // Add new event
  events.value.push({
    id: events.value.length + 1,
    ...newEvent.value
  })
  
  // Reset form and close modal
  newEvent.value = {
    title: '',
    type: 'meeting',
    date: '',
    time: '',
    description: ''
  }
  showNewEventModal.value = false
}

// Event details modal
const showEventDetailsModal = ref(false)
const selectedEvent = ref(null)

const showEventDetails = (event) => {
  selectedEvent.value = event
  showEventDetailsModal.value = true
}

const formatEventDateTime = (event) => {
  if (!event) return ''
  
  const date = new Date(event.date)
  const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }
  const formattedDate = date.toLocaleDateString(undefined, options)
  
  if (event.time) {
    return `${formattedDate} at ${event.time}`
  }
  
  return formattedDate
}

const editEvent = (event) => {
  // In a real app, this would open an edit modal
  // For simplicity, we'll just close the details modal
  showEventDetailsModal.value = false
}

const deleteEvent = (event) => {
  // Remove the event
  events.value = events.value.filter(e => e.id !== event.id)
  showEventDetailsModal.value = false
}

// Tasks data
const taskFilter = ref('all')
const taskTypeFilter = ref('all')

const tasks = ref([
  {
    id: 1,
    title: 'Update Facebook Ad Budget',
    description: 'Increase budget for high-performing ad sets by 20%',
    campaign: 'Summer Sale 2023',
    type: 'budget',
    schedule: { type: 'one-time', date: '2023-07-15' },
    status: 'pending'
  },
  {
    id: 2,
    title: 'Rotate Ad Creatives',
    description: 'Replace underperforming creatives with new designs',
    campaign: 'Product Launch',
    type: 'creative',
    schedule: { type: 'recurring', frequency: 'weekly', day: 'Monday' },
    status: 'pending'
  },
  {
    id: 3,
    title: 'Adjust Targeting Parameters',
    description: 'Refine audience targeting based on performance data',
    campaign: 'Retargeting Campaign',
    type: 'targeting',
    schedule: { type: 'one-time', date: '2023-07-20' },
    status: 'pending'
  },
  {
    id: 4,
    title: 'Pause Underperforming Ads',
    description: 'Pause ads with CTR below 0.5% for more than 7 days',
    campaign: 'Brand Awareness',
    type: 'status',
    schedule: { type: 'one-time', date: '2023-07-10' },
    status: 'completed'
  },
  {
    id: 5,
    title: 'Increase Bid for Top Keywords',
    description: 'Raise bids by 15% for keywords with high conversion rates',
    campaign: 'Google Search Campaign',
    type: 'budget',
    schedule: { type: 'recurring', frequency: 'monthly', day: '1' },
    status: 'upcoming'
  }
])

// Filtered tasks
const filteredTasks = computed(() => {
  return tasks.value.filter(task => {
    // Filter by status
    if (taskFilter.value !== 'all' && task.status !== taskFilter.value) {
      return false
    }
    
    // Filter by type
    if (taskTypeFilter.value !== 'all' && task.type !== taskTypeFilter.value) {
      return false
    }
    
    return true
  })
})

// Task type styling
const getTaskTypeClass = (type) => {
  switch (type) {
    case 'budget':
      return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
    case 'creative':
      return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
    case 'targeting':
      return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200'
    case 'status':
      return 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200'
    default:
      return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
  }
}

const getTaskTypeName = (type) => {
  switch (type) {
    case 'budget':
      return 'Budget Update'
    case 'creative':
      return 'Creative Rotation'
    case 'targeting':
      return 'Targeting Change'
    case 'status':
      return 'Status Change'
    default:
      return 'Other'
  }
}

const formatSchedule = (task) => {
  if (task.schedule.type === 'one-time') {
    const date = new Date(task.schedule.date)
    return date.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })
  } else if (task.schedule.type === 'recurring') {
    if (task.schedule.frequency === 'daily') {
      return 'Daily'
    } else if (task.schedule.frequency === 'weekly') {
      return `Weekly on ${task.schedule.day}`
    } else if (task.schedule.frequency === 'monthly') {
      return `Monthly on day ${task.schedule.day}`
    }
  }
  
  return 'Unknown schedule'
}

const toggleTaskStatus = (task) => {
  // Toggle between completed and pending
  task.status = task.status === 'completed' ? 'pending' : 'completed'
}

const resetFilters = () => {
  taskFilter.value = 'all'
  taskTypeFilter.value = 'all'
}

const showNewTaskModal = ref(false)
const editTask = (task) => {
  // In a real app, this would open an edit modal
  // For simplicity, we'll just log the task
  console.log('Edit task:', task)
}

const deleteTask = (task) => {
  // Remove the task
  tasks.value = tasks.value.filter(t => t.id !== task.id)
}

// Automation rules
const automationFilter = ref('all')

const automationRules = ref([
  {
    id: 1,
    name: 'Pause Low-Performing Ads',
    type: 'status',
    active: true,
    expanded: false,
    appliesTo: 'All active campaigns',
    frequency: 'Daily at 9:00 AM',
    lastRun: '2023-07-10',
    conditions: [
      'Ad CTR < 0.5% for 3 consecutive days',
      'Ad spend > $50',
      'Ad impressions > 1,000'
    ],
    actions: [
      'Pause the ad',
      'Send notification to campaign manager',
      'Log action in performance history'
    ]
  },
  {
    id: 2,
    name: 'Increase Budget for High ROAS',
    type: 'budget',
    active: true,
    expanded: false,
    appliesTo: 'All active campaigns with daily budget < $1,000',
    frequency: 'Weekly on Mondays',
    lastRun: '2023-07-03',
    conditions: [
      'Campaign ROAS > 3.0 for 7 consecutive days',
      'Campaign spend > 80% of daily budget',
      'Campaign has been active for at least 14 days'
    ],
    actions: [
      'Increase daily budget by 15%',
      'Send notification to campaign manager',
      'Add note to campaign history'
    ]
  },
  {
    id: 3,
    name: 'Rotate Ad Creatives',
    type: 'creative',
    active: false,
    expanded: false,
    appliesTo: 'Selected campaigns: Summer Sale, Product Launch',
    frequency: 'Every 14 days',
    lastRun: '2023-06-25',
    conditions: [
      'Ad has been active for at least 14 days',
      'Ad frequency > 3.0',
      'CTR decreased by > 10% compared to previous 7-day period'
    ],
    actions: [
      'Replace with next creative in rotation',
      'Apply A/B test to new creative',
      'Send performance report to creative team'
    ]
  },
  {
    id: 4,
    name: 'Expand Successful Targeting',
    type: 'targeting',
    active: true,
    expanded: false,
    appliesTo: 'All campaigns with targeting optimization enabled',
    frequency: 'Monthly on the 1st',
    lastRun: '2023-07-01',
    conditions: [
      'Audience segment has ROAS > 4.0',
      'Audience segment has at least 100 conversions',
      'Campaign has been active for at least 30 days'
    ],
    actions: [
      'Create lookalike audience based on high-performing segment',
      'Allocate 20% of budget to new audience testing',
      'Schedule performance review in 14 days'
    ]
  }
])

// Filtered automation rules
const filteredRules = computed(() => {
  return automationRules.value.filter(rule => {
    if (automationFilter.value === 'all') return true
    if (automationFilter.value === 'active') return rule.active
    if (automationFilter.value === 'inactive') return !rule.active
    return true
  })
})

// Automation rule helpers
const getAutomationRuleIcon = (type) => {
  switch (type) {
    case 'status':
      return 'fas fa-toggle-on text-orange-500'
    case 'budget':
      return 'fas fa-money-bill-wave text-green-500'
    case 'creative':
      return 'fas fa-paint-brush text-blue-500'
    case 'targeting':
      return 'fas fa-bullseye text-purple-500'
    default:
      return 'fas fa-cog text-gray-500'
  }
}

const toggleRuleExpanded = (rule) => {
  rule.expanded = !rule.expanded
}

const toggleRuleStatus = (rule) => {
  rule.active = !rule.active
}

const runRuleNow = (rule) => {
  // In a real app, this would trigger the rule execution
  // For now, just update the lastRun date
  rule.lastRun = new Date().toISOString().split('T')[0]
}

const showNewRuleModal = ref(false)
const editRule = (rule) => {
  // In a real app, this would open an edit modal
  console.log('Edit rule:', rule)
}

// Initialize component
onMounted(() => {
  // Set today's date for the new event form
  const today = new Date()
  const year = today.getFullYear()
  const month = String(today.getMonth() + 1).padStart(2, '0')
  const day = String(today.getDate()).padStart(2, '0')
  newEvent.value.date = `${year}-${month}-${day}`
})
</script>

<style scoped>
/* Custom scrollbar for calendar days */
.grid-rows-6 {
  grid-template-rows: repeat(6, minmax(0, 1fr));
}

/* Ensure event text doesn't overflow */
.truncate {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
</style>


