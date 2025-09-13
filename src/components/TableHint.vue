<template>
  <div class="table-hint">
    <div class="hint-icon">
      <el-icon :size="18">
        <QuestionFilled />
      </el-icon>
    </div>
    <div class="hint-text">
      {{ text }}
    </div>
  </div>
</template>

<script setup lang="ts">
import { QuestionFilled } from '@element-plus/icons-vue'

interface Props {
  text: string
}

defineProps<Props>()
</script>

<style scoped>
.table-hint {
  display: flex;
  align-items: center;
  background: #f8f9fa;
  padding: 12px 16px;
  border-radius: 8px;
  margin: 8px 0;
  max-width: 850px;
  border: 1px solid var(--color-border);
}

.hint-icon {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: transparent;
  color: #666;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 12px;
  flex-shrink: 0;
}

.hint-icon .el-icon {
  color: #666 !important;
}

.hint-icon .el-icon svg {
  fill: transparent !important;
  stroke: #666 !important;
  stroke-width: 1.5 !important;
}

.hint-text {
  color: var(--color-text);
  font-size: 14px;
  opacity: 0.7;
}
</style>
