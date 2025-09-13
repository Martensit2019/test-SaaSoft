import { ref, computed } from 'vue'
import { defineStore } from 'pinia'

export interface AccountTag {
  text: string
}

export interface Account {
  id: string
  tags: AccountTag[]
  recordType: 'LDAP' | 'Локальная'
  login: string
  password: string | null
  isValid: boolean
}

export const useAccountsStore = defineStore('accounts', () => {
  const accounts = ref<Account[]>([])

  // Загружаем данные из localStorage при инициализации
  const loadFromStorage = () => {
    const stored = localStorage.getItem('accounts')
    if (stored) {
      try {
        accounts.value = JSON.parse(stored)
      } catch (error) {
        console.error('Ошибка загрузки данных из localStorage:', error)
        accounts.value = []
      }
    }
  }

  // Сохраняем данные в localStorage
  const saveToStorage = () => {
    localStorage.setItem('accounts', JSON.stringify(accounts.value))
  }

  // Инициализация
  loadFromStorage()

  // Добавить новую учетную запись
  const addAccount = () => {
    const newAccount: Account = {
      id: Date.now().toString(),
      tags: [],
      recordType: 'Локальная',
      login: '',
      password: '',
      isValid: false
    }
    accounts.value.push(newAccount)
    saveToStorage()
    return newAccount
  }

  // Удалить учетную запись
  const removeAccount = (id: string) => {
    const index = accounts.value.findIndex(account => account.id === id)
    if (index !== -1) {
      accounts.value.splice(index, 1)
      saveToStorage()
    }
  }

  // Обновить учетную запись
  const updateAccount = (id: string, updates: Partial<Account>) => {
    const account = accounts.value.find(acc => acc.id === id)
    if (account) {
      Object.assign(account, updates)
      saveToStorage()
    }
  }

  // Валидация учетной записи
  const validateAccount = (account: Account): boolean => {
    const isLoginValid = account.login.trim().length > 0 && account.login.length <= 100
    const isPasswordValid = account.recordType === 'LDAP' || 
      (account.recordType === 'Локальная' && account.password && account.password.trim().length > 0 && account.password.length <= 100)
    
    return Boolean(isLoginValid && isPasswordValid)
  }

  // Преобразование строки меток в массив объектов
  const parseTags = (tagsString: string): AccountTag[] => {
    if (!tagsString.trim()) return []
    
    return tagsString
      .split(';')
      .map(tag => tag.trim())
      .filter(tag => tag.length > 0)
      .map(tag => ({ text: tag }))
  }

  // Преобразование массива объектов в строку меток
  const tagsToString = (tags: AccountTag[]): string => {
    return tags.map(tag => tag.text).join('; ')
  }

  // Обновить метки учетной записи
  const updateAccountTags = (id: string, tags: AccountTag[]) => {
    const account = accounts.value.find(acc => acc.id === id)
    if (account) {
      account.tags = tags
      saveToStorage()
    }
  }

  // Обновить тип записи
  const updateRecordType = (id: string, recordType: 'LDAP' | 'Локальная') => {
    const account = accounts.value.find(acc => acc.id === id)
    if (account) {
      account.recordType = recordType
      if (recordType === 'LDAP') {
        account.password = null
      } else if (recordType === 'Локальная' && account.password === null) {
        account.password = ''
      }
      saveToStorage()
    }
  }

  // Обновить логин
  const updateLogin = (id: string, login: string) => {
    const account = accounts.value.find(acc => acc.id === id)
    if (account) {
      account.login = login
      saveToStorage()
    }
  }

  // Обновить пароль
  const updatePassword = (id: string, password: string) => {
    const account = accounts.value.find(acc => acc.id === id)
    if (account) {
      account.password = password
      saveToStorage()
    }
  }

  // Получить валидные учетные записи
  const validAccounts = computed(() => {
    return accounts.value.filter(account => validateAccount(account))
  })

  return {
    accounts,
    validAccounts,
    addAccount,
    removeAccount,
    updateAccount,
    updateAccountTags,
    updateRecordType,
    updateLogin,
    updatePassword,
    validateAccount,
    parseTags,
    tagsToString
  }
})
