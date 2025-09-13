<template>
  <div class="account-manager">
    <div class="container">
      <div class="element-plus-table">
        <h3 class="table-title">Учетные записи</h3>
        <el-button type="primary" @click="addNewAccount" class="add-record-button" :icon="Plus">
        </el-button>
        <TableHint
          text="Для указания нескольких меток для одной пары логин/пароль используйте разделитель ;"
        />
        <el-table
          :data="accounts"
          class="accounts-table"
          :span-method="spanMethod"
          table-layout="fixed"
        >
          <el-table-column prop="tags" label="Метки">
            <template #default="{ row }">
              <el-input
                v-model="accountTagsInput[row.id]"
                @blur="handleTagsBlur(row.id)"
                @input="handleTagsInput(row.id)"
                placeholder="Введите метки через ;"
                maxlength="50"
                show-word-limit
                size="small"
                type="textarea"
                :autosize="{ minRows: 1, maxRows: 4 }"
                resize="none"
              />
            </template>
          </el-table-column>
          <el-table-column prop="recordType" label="Тип записи">
            <template #default="{ row }">
              <el-select
                v-model="row.recordType"
                @change="handleRecordTypeChange(row.id, row.recordType)"
                size="small"
                style="width: 100%"
              >
                <el-option label="LDAP" value="LDAP" />
                <el-option label="Локальная" value="Локальная" />
              </el-select>
            </template>
          </el-table-column>
          <el-table-column prop="login" label="Логин">
            <template #default="{ row }">
              <el-input
                v-model="row.login"
                @blur="handleLoginBlur(row.id)"
                @input="handleLoginInput(row.id)"
                :placeholder="row.recordType === 'LDAP' ? 'LDAP логин' : 'Введите логин'"
                maxlength="100"
                size="small"
                required
              />
            </template>
          </el-table-column>
          <el-table-column prop="password" label="Пароль">
            <template #default="{ row }">
              <PasswordField
                v-if="row.recordType === 'Локальная'"
                v-model="row.password"
                @blur="handlePasswordBlur(row.id)"
                @input="handlePasswordInput(row.id)"
                placeholder="Введите пароль"
                :maxlength="100"
                size="small"
                :required="true"
              />
            </template>
          </el-table-column>
          <el-table-column width="50">
            <template #default="{ row }">
              <el-button
                type="text"
                size="small"
                @click="removeAccount(row.id)"
                :icon="Delete"
                class="delete-icon-button"
              />
            </template>
          </el-table-column>
        </el-table>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, onMounted } from 'vue'
import { useAccountsStore, type Account } from '@/stores/accounts'
import { Plus, Delete } from '@element-plus/icons-vue'
import TableHint from './TableHint.vue'
import PasswordField from './PasswordField.vue'

const accountsStore = useAccountsStore()

// Реактивные данные
const accountTagsInput = reactive<Record<string, string>>({})

// Получаем список учетных записей
const accounts = accountsStore.accounts

// Инициализация данных при монтировании компонента
onMounted(() => {
  // Инициализируем поля меток для существующих записей
  accounts.forEach((account) => {
    accountTagsInput[account.id] = accountsStore.tagsToString(account.tags)
  })
})

// Добавить новую учетную запись
const addNewAccount = () => {
  const newAccount = accountsStore.addAccount()
  accountTagsInput[newAccount.id] = ''
}

// Удалить учетную запись
const removeAccount = (id: string) => {
  accountsStore.removeAccount(id)
  delete accountTagsInput[id]
}

// Обработка изменения меток
const handleTagsInput = (id: string) => {
  const input = accountTagsInput[id]
  if (input && input.length > 50) {
    accountTagsInput[id] = input.substring(0, 50)
  }
}

const handleTagsBlur = (id: string) => {
  const input = accountTagsInput[id]
  if (input) {
    // Разделяем текст по символу ; и создаем массив объектов
    const tagsArray = input
      .split(';')
      .map((tag) => tag.trim())
      .filter((tag) => tag.length > 0)
      .map((tag) => ({ text: tag }))

    accountsStore.updateAccountTags(id, tagsArray)
  } else {
    accountsStore.updateAccountTags(id, [])
  }
}

// Обработка изменения типа записи
const handleRecordTypeChange = (id: string, recordType: 'LDAP' | 'Локальная') => {
  accountsStore.updateRecordType(id, recordType)

  // Если выбран LDAP, сбрасываем пароль
  if (recordType === 'LDAP') {
    const account = accounts.find((acc) => acc.id === id)
    if (account) {
      account.password = null
      accountsStore.updatePassword(id, '')
    }
  }
}

// Обработка изменения логина
const handleLoginInput = (id: string) => {
  const account = accounts.find((acc) => acc.id === id)
  if (account && account.login.length > 100) {
    account.login = account.login.substring(0, 100)
  }
}

const handleLoginBlur = (id: string) => {
  const account = accounts.find((acc) => acc.id === id)
  if (account) {
    accountsStore.updateLogin(id, account.login)
  }
}

// Обработка изменения пароля
const handlePasswordInput = (id: string) => {
  const account = accounts.find((acc) => acc.id === id)
  if (account && account.password && account.password.length > 100) {
    account.password = account.password.substring(0, 100)
  }
}

const handlePasswordBlur = (id: string) => {
  const account = accounts.find((acc) => acc.id === id)
  if (account) {
    accountsStore.updatePassword(id, account.password || '')
  }
}

// Метод для объединения ячеек
const spanMethod = ({ row, column, rowIndex, columnIndex }: any) => {
  // Если это LDAP запись и мы в колонке "Пароль" (индекс 3), скрываем ячейку
  if (row.recordType === 'LDAP' && columnIndex === 3) {
    return [0, 0] // [rowspan, colspan] - скрываем ячейку
  }
  // Если это LDAP запись и мы в колонке "Логин" (индекс 2), расширяем на 2 колонки
  if (row.recordType === 'LDAP' && columnIndex === 2) {
    return [1, 2] // [rowspan, colspan] - занимаем 2 колонки
  }
  // Для всех остальных случаев - обычное отображение
  return [1, 1]
}
</script>

<style scoped>
/* Убираем внутренние границы таблицы */
:deep(.el-table td),
:deep(.el-table th) {
  border: none !important;
}

:deep(.el-table--border td),
:deep(.el-table--border th) {
  border: none !important;
}

:deep(.el-table td:not(:last-child)),
:deep(.el-table th:not(:last-child)) {
  border-right: none !important;
}

/* Стили для заголовка таблицы */
.table-title {
  margin: 20px 0 10px 0;
  padding: 0;
  font-weight: 500;
  display: inline-block;
}

/* Стили для кнопки добавления записи */
.add-record-button {
  margin-left: 20px;
  vertical-align: middle;
  background: var(--color-background) !important;
  border: 1px solid var(--color-border) !important;
  color: var(--color-text) !important;
}

.add-record-button:hover {
  background: #f5f7fa !important;
  border-color: var(--color-border-hover) !important;
}

/* Стили для таблицы */
.accounts-table {
  width: 100%;
  max-width: 850px;
}

/* Равномерное распределение ширины столбцов */
:deep(.accounts-table .el-table__header-wrapper th:not(:last-child)),
:deep(.accounts-table .el-table__body-wrapper td:not(:last-child)) {
  width: calc((100% - 50px) / 4);
}

:deep(.accounts-table .el-table__header-wrapper th:last-child),
:deep(.accounts-table .el-table__body-wrapper td:last-child) {
  width: 50px;
}

/* Стили для textarea в первом столбце */
:deep(.el-textarea__inner) {
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  padding: 8px 12px;
  font-size: 14px;
  line-height: 1.4;
  min-height: 32px;
  max-height: 120px;
  overflow-y: auto;
}

:deep(.el-textarea__inner:focus) {
  border-color: #409eff;
  outline: none;
}

/* Синхронизация высоты полей с textarea */
:deep(.el-input__wrapper) {
  min-height: 32px;
  height: 32px;
}

:deep(.el-select .el-input__wrapper) {
  min-height: 32px;
  height: 32px;
}

:deep(.el-input__inner) {
  height: 32px;
  line-height: 32px;
}

:deep(.el-select .el-input__inner) {
  height: 32px;
  line-height: 32px;
}

/* Стили для кнопки удаления с увеличенной иконкой */
.delete-icon-button {
  font-size: 16px !important;
  background: transparent;
  border: none;
  padding: 4px;
}

:deep(.delete-icon-button .el-icon) {
  font-size: 16px !important;
  color: var(--color-text) !important;
}

:deep(.delete-icon-button svg) {
  width: 16px !important;
  height: 16px !important;
  color: var(--color-text) !important;
}
</style>
