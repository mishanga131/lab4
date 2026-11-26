import { defineStore } from 'pinia'
import { ref, watch } from 'vue'
import type { SavedSession } from '@/types'

// список забігів і активна сесія — зберігаються в localStorage
export const useSessionsStore = defineStore('sessions', () => {
  const saved = localStorage.getItem('greed-sessions')
  const sessions = ref<SavedSession[]>(saved ? JSON.parse(saved) : [])
  const activeSessionId = ref(localStorage.getItem('greed-active') || '')

  watch(
    sessions,
    () => {
      localStorage.setItem('greed-sessions', JSON.stringify(sessions.value))
    },
    { deep: true },
  )

  watch(activeSessionId, () => {
    localStorage.setItem('greed-active', activeSessionId.value)
  })

  // додати нову або оновити існуючу
  function save(session: SavedSession) {
    const old = sessions.value.find((s) => s.id === session.id)
    if (old) {
      old.name = session.name
      old.character = session.character
    } else {
      sessions.value.push(session)
    }
  }

  function setActive(id: string) {
    activeSessionId.value = id
  }

  function remove(id: string) {
    sessions.value = sessions.value.filter((s) => s.id !== id)
    if (activeSessionId.value === id) {
      activeSessionId.value = ''
    }
  }

  return { sessions, activeSessionId, save, setActive, remove }
})
