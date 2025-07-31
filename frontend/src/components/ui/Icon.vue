<template>
  <i 
    :class="iconClass" 
    :style="iconStyle"
    v-bind="$attrs"
  ></i>
</template>

<script setup lang="ts">
import { computed } from 'vue'

interface Props {
  name: string
  size?: string | number
  color?: string
  class?: string
}

const props = withDefaults(defineProps<Props>(), {
  size: '1em',
  color: 'currentColor'
})

// Icon mapping for common icons
const iconMap: Record<string, string> = {
  // Navigation icons
  'menu': 'fas fa-bars',
  'search': 'fas fa-search',
  'bell': 'fas fa-bell',
  'user': 'fas fa-user',
  'users': 'fas fa-users',
  'settings': 'fas fa-cog',
  'cog': 'fas fa-cog',
  'cogs': 'fas fa-cogs',
  'home': 'fas fa-home',
  'dashboard': 'fas fa-tachometer-alt',
  'gauge': 'fas fa-tachometer-alt',
  
  // System icons
  'shield': 'fas fa-shield-alt',
  'shield-check': 'fas fa-shield-alt',
  'shield-alt': 'fas fa-shield-alt',
  'lock': 'fas fa-lock',
  'unlock': 'fas fa-unlock',
  'key': 'fas fa-key',
  'database': 'fas fa-database',
  'server': 'fas fa-server',
  
  // Status icons
  'check': 'fas fa-check',
  'check-circle': 'fas fa-check-circle',
  'times': 'fas fa-times',
  'times-circle': 'fas fa-times-circle',
  'exclamation': 'fas fa-exclamation',
  'exclamation-triangle': 'fas fa-exclamation-triangle',
  'alert-triangle': 'fas fa-exclamation-triangle',
  'info': 'fas fa-info',
  'info-circle': 'fas fa-info-circle',
  
  // Health icons
  'heart': 'fas fa-heart',
  'heart-pulse': 'fas fa-heartbeat',
  'heartbeat': 'fas fa-heartbeat',
  'activity': 'fas fa-chart-line',
  
  // Charts and analytics
  'chart': 'fas fa-chart-bar',
  'chart-bar': 'fas fa-chart-bar',
  'bar-chart': 'fas fa-chart-bar',
  'chart-line': 'fas fa-chart-line',
  'chart-pie': 'fas fa-chart-pie',
  'analytics': 'fas fa-chart-bar',
  
  // Files and documents
  'file': 'fas fa-file',
  'file-text': 'fas fa-file-alt',
  'file-alt': 'fas fa-file-alt',
  'folder': 'fas fa-folder',
  'clipboard': 'fas fa-clipboard',
  'clipboard-list': 'fas fa-clipboard-list',
  
  // Actions
  'edit': 'fas fa-edit',
  'trash': 'fas fa-trash',
  'delete': 'fas fa-trash',
  'save': 'fas fa-save',
  'download': 'fas fa-download',
  'upload': 'fas fa-upload',
  'copy': 'fas fa-copy',
  'cut': 'fas fa-cut',
  'paste': 'fas fa-paste',
  
  // Navigation arrows
  'arrow-up': 'fas fa-arrow-up',
  'arrow-down': 'fas fa-arrow-down',
  'arrow-left': 'fas fa-arrow-left',
  'arrow-right': 'fas fa-arrow-right',
  'chevron-up': 'fas fa-chevron-up',
  'chevron-down': 'fas fa-chevron-down',
  'chevron-left': 'fas fa-chevron-left',
  'chevron-right': 'fas fa-chevron-right',
  
  // UI elements
  'plus': 'fas fa-plus',
  'minus': 'fas fa-minus',
  'x': 'fas fa-times',
  'close': 'fas fa-times',
  'maximize': 'fas fa-expand',
  'minimize': 'fas fa-compress',
  'refresh': 'fas fa-sync',
  'refresh-cw': 'fas fa-sync',
  'sync': 'fas fa-sync',
  
  // Communication
  'mail': 'fas fa-envelope',
  'envelope': 'fas fa-envelope',
  'phone': 'fas fa-phone',
  'message': 'fas fa-comment',
  'comment': 'fas fa-comment',
  'chat': 'fas fa-comments',
  'comments': 'fas fa-comments',
  
  // Emergency and alerts
  'power': 'fas fa-power-off',
  'wrench': 'fas fa-wrench',
  'tools': 'fas fa-tools',
  'warning': 'fas fa-exclamation-triangle',
  'danger': 'fas fa-exclamation-circle',
  
  // Time and calendar
  'clock': 'fas fa-clock',
  'calendar': 'fas fa-calendar',
  'calendar-alt': 'fas fa-calendar-alt',
  'history': 'fas fa-history',
  
  // Media
  'play': 'fas fa-play',
  'pause': 'fas fa-pause',
  'stop': 'fas fa-stop',
  'volume': 'fas fa-volume-up',
  'volume-up': 'fas fa-volume-up',
  'volume-down': 'fas fa-volume-down',
  'volume-mute': 'fas fa-volume-mute',
  
  // Social and external
  'link': 'fas fa-link',
  'external-link': 'fas fa-external-link-alt',
  'share': 'fas fa-share',
  'globe': 'fas fa-globe',
  
  // Authentication
  'log-in': 'fas fa-sign-in-alt',
  'log-out': 'fas fa-sign-out-alt',
  'sign-in': 'fas fa-sign-in-alt',
  'sign-out': 'fas fa-sign-out-alt',
  
  // Themes
  'sun': 'fas fa-sun',
  'moon': 'fas fa-moon',
  'palette': 'fas fa-palette',
  
  // Miscellaneous
  'star': 'fas fa-star',
  'heart-o': 'far fa-heart',
  'bookmark': 'fas fa-bookmark',
  'tag': 'fas fa-tag',
  'tags': 'fas fa-tags',
  'flag': 'fas fa-flag',
  'eye': 'fas fa-eye',
  'eye-slash': 'fas fa-eye-slash',
  'print': 'fas fa-print',
  'qrcode': 'fas fa-qrcode',
  'barcode': 'fas fa-barcode'
}

const iconClass = computed(() => {
  const baseClass = iconMap[props.name] || `fas fa-${props.name}`
  const customClass = props.class || ''
  return `${baseClass} ${customClass}`.trim()
})

const iconStyle = computed(() => {
  const styles: Record<string, string> = {}
  
  if (props.size) {
    styles.fontSize = typeof props.size === 'number' ? `${props.size}px` : props.size
  }
  
  if (props.color) {
    styles.color = props.color
  }
  
  return styles
})
</script>

<style scoped>
/* Ensure FontAwesome is loaded */
@import url('https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css');

/* Base icon styles */
i {
  display: inline-block;
  font-style: normal;
  line-height: 1;
  vertical-align: middle;
}
</style>


