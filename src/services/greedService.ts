import http from '@/api/http'
import type { BombResponse, Character, DonateResponse, GameState, VerifyResponse } from '@/types'

// Services — тільки запити до API Greed Machine, без логіки
export const greedService = {
  async getCharacters() {
    const { data } = await http.get<Character[]>('/greed/characters')
    return data
  },

  async createSession(characterId: string, name: string) {
    const { data } = await http.post<GameState>('/greed/session/new', {
      character_id: characterId,
      custom_name: name || null,
    })
    return data
  },

  async verifySession(id: string) {
    const { data } = await http.get<VerifyResponse>('/greed/session/' + id + '/verify')
    return data
  },

  async getState() {
    const { data } = await http.get<GameState>('/greed/state')
    return data
  },

  async selectCharacter(characterId: string) {
    const { data } = await http.post<GameState>('/greed/select-character', null, {
      params: { character_id: characterId },
    })
    return data
  },

  async donate() {
    const { data } = await http.post<DonateResponse>('/greed/donate', {})
    return data
  },

  async bomb() {
    const { data } = await http.post<BombResponse>('/greed/bomb')
    return data
  },

  async reset(resetMachine: boolean) {
    const { data } = await http.post<GameState>('/greed/reset', { reset_machine: resetMachine })
    return data
  },
}
