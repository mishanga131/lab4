import { defineStore } from 'pinia'
import { ref } from 'vue'
import { greedService } from '@/services/greedService'
import { useSessionsStore } from '@/stores/sessions'
import { useToast } from '@/composables/useToast'
import { runPayload } from '@/utils/runPayload'
import type { Character, GameState } from '@/types'

export const useGameStore = defineStore('game', () => {
  const sessions = useSessionsStore()
  const toast = useToast()

  const characters = ref<Character[]>([])
  const state = ref<GameState | null>(null)
  const busy = ref(false)
  const shaking = ref(false)

  // запам'ятовуємо забіг у списку сесій
  function remember(s: GameState) {
    sessions.save({ id: s.session_id, name: s.name, character: s.character.name })
  }

  function shake() {
    shaking.value = true
    setTimeout(() => (shaking.value = false), 600)
  }

  async function loadCharacters() {
    try {
      characters.value = await greedService.getCharacters()
    } catch {
      // помилку вже показав інтерцептор
    }
  }

  async function loadState() {
    try {
      state.value = await greedService.getState()
      remember(state.value)
    } catch (e: any) {
      state.value = null
      // сесії вже немає на сервері — більше не вважаємо її активною
      if (e.response && e.response.status === 404) {
        sessions.setActive('')
      }
    }
  }

  async function newSession(characterId: string, name: string) {
    busy.value = true
    try {
      const s = await greedService.createSession(characterId, name)
      sessions.setActive(s.session_id)
      state.value = s
      remember(s)
      toast.show('info', 'Новий забіг: ' + s.session_id)
    } catch {
      // помилку вже показав інтерцептор
    } finally {
      busy.value = false
    }
  }

  // перед підключенням обов'язково перевіряємо сесію
  async function connect(id: string) {
    try {
      await greedService.verifySession(id)
    } catch {
      return false // 404 — попередження покаже інтерцептор
    }
    sessions.setActive(id)
    await loadState()
    return true
  }

  // прибрати забіг зі списку; якщо він відкритий — закрити його
  function forgetSession(id: string) {
    if (sessions.activeSessionId === id) {
      state.value = null
    }
    sessions.remove(id)
  }

  async function selectCharacter(characterId: string) {
    busy.value = true
    try {
      state.value = await greedService.selectCharacter(characterId)
      remember(state.value)
    } catch {
      // помилку вже показав інтерцептор
    } finally {
      busy.value = false
    }
  }

  async function donate() {
    if (!state.value) return
    busy.value = true
    try {
      const res = await greedService.donate()
      state.value.wallet = res.wallet
      state.value.coins_in_machine = res.coins_in_machine
      state.value.jam_chance = res.jam_chance
      state.value.is_jammed = res.is_jammed
      if (res.payload) {
        runPayload(res.payload)
      }
    } catch (e: any) {
      if (e.response && e.response.status === 409) {
        // автомат заклинило — беремо актуальний стан з сервера
        shake()
        await loadState()
      }
    } finally {
      busy.value = false
    }
  }

  async function bomb() {
    if (!state.value) return
    busy.value = true
    try {
      const res = await greedService.bomb()
      state.value.wallet = res.wallet
      state.value.bombs = res.bombs
      state.value.coins_in_machine = res.coins_in_machine
      state.value.is_jammed = res.is_jammed
      state.value.is_exploded = res.is_exploded
      // шанс клину після вибуху теж міг змінитись
      await loadState()
    } catch {
      // 400 — немає бомб, повідомлення вже показав інтерцептор
    } finally {
      busy.value = false
    }
  }

  async function reset(resetMachine: boolean) {
    if (!state.value) return
    busy.value = true
    try {
      state.value = await greedService.reset(resetMachine)
      toast.show('info', resetMachine ? 'Автомат і спробу скинуто' : 'Спробу скинуто')
    } catch {
      // помилку вже показав інтерцептор
    } finally {
      busy.value = false
    }
  }

  return {
    characters,
    state,
    busy,
    shaking,
    loadCharacters,
    loadState,
    newSession,
    connect,
    forgetSession,
    selectCharacter,
    donate,
    bomb,
    reset,
  }
})
