<template>
  <div class="password-field">
    <el-input
      :model-value="modelValue"
      @update:model-value="$emit('update:modelValue', $event)"
      @blur="$emit('blur')"
      @input="$emit('input')"
      :type="showPassword ? 'text' : 'password'"
      :placeholder="placeholder"
      :maxlength="maxlength"
      :show-word-limit="props.showWordLimit"
      :size="size"
      :required="required"
    >
      <template #suffix>
        <el-button type="text" @click="togglePasswordVisibility" class="password-toggle-button">
          <el-icon v-if="showPassword" :size="16">
            <Hide />
          </el-icon>
          <el-icon v-else :size="16">
            <View />
          </el-icon>
        </el-button>
      </template>
    </el-input>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { View, Hide } from '@element-plus/icons-vue'

interface Props {
  modelValue: string
  placeholder?: string
  maxlength?: number
  showWordLimit?: boolean
  size?: 'large' | 'default' | 'small'
  required?: boolean
  isError?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  showWordLimit: false,
})

interface Emits {
  (e: 'update:modelValue', value: string): void
  (e: 'blur'): void
  (e: 'input'): void
}

defineEmits<Emits>()

const showPassword = ref(false)

const togglePasswordVisibility = () => {
  showPassword.value = !showPassword.value
}
</script>

<style scoped>
.password-field {
  display: flex;
  align-items: center;
  width: 100%;
}

/* Стили для поля пароля в Element Plus таблице */
:deep(.password-field .el-input__suffix) {
  padding-right: 8px;
}

/* Убираем счетчик символов для поля пароля */
:deep(.password-field .el-input__count),
:deep(.password-field .el-input__count-inner),
:deep(.el-input--password .el-input__count),
:deep(.el-input--password .el-input__count-inner),
:deep(.el-input[type='password'] .el-input__count),
:deep(.el-input[type='password'] .el-input__count-inner),
:deep(.el-input[type='text'] .el-input__count),
:deep(.el-input[type='text'] .el-input__count-inner) {
  display: none !important;
}

/* Сдвигаем иконку глазика на 10px правее */
:deep(.password-field .el-input__suffix) {
  right: 10px !important;
}

/* Добавляем отступ справа для поля пароля */
:deep(.password-field .el-input__inner) {
  padding-right: 7px !important;
}

/* Стили для кнопки показа/скрытия пароля */
.password-toggle-button {
  padding: 0;
  margin: 0;
}

:deep(.password-toggle-button .el-icon) {
  color: #909399 !important;
}

:deep(.password-toggle-button .el-icon:hover) {
  color: #606266 !important;
}
</style>
