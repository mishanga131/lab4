import axios from 'axios'
import { useSessionsStore } from '@/stores/sessions'
import { useToast } from '@/composables/useToast'

// Base API — один екземпляр axios на весь застосунок
const http = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  timeout: 10000,
})

// Request Interceptor: додаємо X-Session-ID до кожного запиту
http.interceptors.request.use((config) => {
  const sessions = useSessionsStore()
  if (sessions.activeSessionId) {
    config.headers['X-Session-ID'] = sessions.activeSessionId
  }
  return config
})

// Response Interceptor: повідомлення сервера показуємо в toast
http.interceptors.response.use(
  (response) => {
    if (response.data && response.data.message) {
      useToast().show('success', response.data.message)
    }
    return response
  },
  (error) => {
    const toast = useToast()

    if (!error.response) {
      toast.show('error', 'Немає звʼязку з сервером')
      return Promise.reject(error)
    }

    const status = error.response.status
    const detail = error.response.data?.detail
    const text = typeof detail === 'string' ? detail : 'Помилка сервера (' + status + ')'

    // 409 — автомат заклинило, 429 — занадто швидкі кліки
    if (status === 409 || status === 429) {
      toast.show('warning', text)
    } else {
      // 400 — немає бомб, 404 — сесію не знайдено, 422 — неправильні дані, 500 — сервер
      toast.show('error', text)
    }

    return Promise.reject(error)
  },
)

export default http
