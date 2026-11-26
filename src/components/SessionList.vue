<script setup lang="ts">
import { useSessionsStore } from '@/stores/sessions'
import { useGameStore } from '@/stores/game'

const sessions = useSessionsStore()
const game = useGameStore()

// відновлюємо забіг (перед цим сесія перевіряється на сервері)
function open(id: string) {
  game.connect(id)
}
</script>

<template>
  <div class="card bg-base-200 shadow">
    <div class="card-body">
      <h2 class="card-title">Мої забіги</h2>

      <p v-if="sessions.sessions.length === 0" class="opacity-70 text-sm">Збережених забігів ще немає</p>

      <ul class="menu w-full p-0">
        <li v-for="s in sessions.sessions" :key="s.id">
          <div class="flex justify-between" :class="{ 'menu-active': s.id === sessions.activeSessionId }">
            <button class="text-left flex-1" @click="open(s.id)">
              <span class="font-semibold block">{{ s.name }}</span>
              <span class="text-xs opacity-70">{{ s.character }} · {{ s.id }}</span>
            </button>
            <button class="btn btn-ghost btn-xs" title="Прибрати зі списку" @click="game.forgetSession(s.id)">✕</button>
          </div>
        </li>
      </ul>
    </div>
  </div>
</template>
