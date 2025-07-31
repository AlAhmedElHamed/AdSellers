<template>
  <div class="integrations-page">
    <div class="page-header">
      <h1 class="page-title">Integrations</h1>
      <p class="page-subtitle">Manage third-party integrations and connections</p>
    </div>
    
    <div class="content-area">
      <div class="card">
        <div class="card-header">
          <h2>Integration Management</h2>
        </div>
        <div class="card-content">
          <p>Integrations management interface will be implemented here.</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
// Integrations logic will be implemented here
</script>

<style scoped>
.integrations-page {
  padding: 24px;
}

.page-header {
  margin-bottom: 24px;
}

.page-title {
  font-size: 24px;
  font-weight: 600;
  color: #1f2937;
  margin-bottom: 8px;
}

.page-subtitle {
  color: #6b7280;
  font-size: 14px;
}

.content-area {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.card {
  background: white;
  border-radius: 8px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

.card-header {
  padding: 16px 24px;
  border-bottom: 1px solid #e5e7eb;
  background: #f9fafb;
}

.card-header h2 {
  font-size: 18px;
  font-weight: 600;
  color: #1f2937;
  margin: 0;
}

.card-content {
  padding: 24px;
}
</style>


