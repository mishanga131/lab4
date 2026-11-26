import { ref } from 'vue'
import type { Toast, ToastType } from '@/types'

// менеджер повідомлень: список спільний для всього застосунку
const toasts = ref<Toast[]>([])
let nextId = 1

function remove(id: number) {
  toasts.value = toasts.value.filter((t) => t.id !== id)
}

function show(type: ToastType, text: string) {
  const id = nextId++
  toasts.value.push({ id, type, text })
  // не більше 4 повідомлень, щоб не закривали пів екрана
  if (toasts.value.length > 4) {
    toasts.value.shift()
  }
  setTimeout(() => remove(id), 4000)
}

export function useToast() {
  return { toasts, show, remove }
}
