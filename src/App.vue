<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useGameStore } from '@/stores/game'
import { useSessionsStore } from '@/stores/sessions'
import { useCounterDigits } from '@/composables/useCounterDigits'
import GreedMachine from '@/components/GreedMachine.vue'
import CharacterPanel from '@/components/CharacterPanel.vue'
import SessionList from '@/components/SessionList.vue'
import MachineControls from '@/components/MachineControls.vue'
import ToastStack from '@/components/ToastStack.vue'

const game = useGameStore()
const sessions = useSessionsStore()

const coins = computed(() => (game.state ? game.state.coins_in_machine : 0))
const { digits } = useCounterDigits(coins)

onMounted(async () => {
  await game.loadCharacters()
  // якщо була активна сесія — відновлюємо забіг
  if (sessions.activeSessionId) {
    await game.loadState()
  }
})
</script>

<template>
  <div class="min-h-screen bg-base-300">
    <header class="navbar bg-base-100 shadow px-4">
      <span class="text-xl font-bold">🎰 The Greed Machine</span>
      <span v-if="game.state" class="ml-auto badge badge-outline">{{ game.state.session_id }}</span>
    </header>

    <main class="max-w-7xl mx-auto p-4 grid gap-4 lg:grid-cols-[300px_1fr_280px]">
      <CharacterPanel />

      <section class="flex flex-col items-center gap-4">
        <div :class="{ shake: game.shaking }">
          <GreedMachine>
            <!-- кожна цифра — окремий барабан, прокрутка через DaisyUI countdown -->
            <span v-for="(d, i) in digits" :key="i" class="countdown">
              <span :style="{ '--value': d, '--digits': 1 }" aria-live="polite">{{ d }}</span>
            </span>
          </GreedMachine>
        </div>

        <p v-if="!game.state" class="opacity-70">Почніть новий забіг або виберіть збережений</p>
        <MachineControls />
      </section>

      <SessionList />
    </main>

    <ToastStack />
  </div>
</template>
