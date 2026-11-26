<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useGameStore } from '@/stores/game'

const game = useGameStore()

const selectedId = ref('isaac')

// коли відкрили забіг — підсвічуємо його персонажа
watch(
  () => game.state,
  (state) => {
    if (state) {
      selectedId.value = state.character.id
    }
  },
  { immediate: true },
)
const runName = ref('')
const connectId = ref('')
const connectError = ref('')

// адреса картинок відносно сервера, а не API
const serverOrigin = new URL(import.meta.env.VITE_API_URL).origin

const selected = computed(() => game.characters.find((c) => c.id === selectedId.value))

function avatar(url: string) {
  return serverOrigin + url
}

async function startRun() {
  await game.newSession(selectedId.value, runName.value.trim())
  runName.value = ''
}

async function changeCharacter() {
  await game.selectCharacter(selectedId.value)
}

async function connect() {
  const id = connectId.value.trim()
  if (!id) {
    connectError.value = 'Введіть session_id'
    return
  }
  connectError.value = ''
  const ok = await game.connect(id)
  if (ok) {
    connectId.value = ''
  } else {
    connectError.value = 'Сесію з таким ID не знайдено'
  }
}
</script>

<template>
  <div class="flex flex-col gap-4">
    <div class="card bg-base-200 shadow">
      <div class="card-body">
        <h2 class="card-title">Персонаж</h2>

        <div class="grid grid-cols-3 gap-2">
          <button
            v-for="c in game.characters"
            :key="c.id"
            class="btn h-auto py-2 flex-col"
            :class="selectedId === c.id ? 'btn-primary' : 'btn-ghost'"
            @click="selectedId = c.id"
          >
            <img :src="avatar(c.avatar_url)" :alt="c.name" class="w-10 h-10" style="image-rendering: pixelated" />
            <span class="text-xs">{{ c.name }}</span>
          </button>
        </div>

        <div v-if="selected" class="text-sm">
          <p class="opacity-80">{{ selected.description }}</p>
          <div class="flex flex-wrap gap-1 mt-2">
            <span class="badge badge-warning">🪙 {{ selected.starting_coins }}</span>
            <span class="badge badge-error">💣 {{ selected.starting_bombs }}</span>
            <span class="badge badge-success">🍀 {{ selected.luck }}</span>
          </div>
        </div>

        <input v-model="runName" type="text" placeholder="Назва забігу (необов'язково)" class="input input-sm w-full" />
        <button class="btn btn-primary btn-sm" :disabled="game.busy" @click="startRun">Новий забіг</button>
        <!-- вибір того самого персонажа скидає гаманець, тому кнопка неактивна -->
        <button
          v-if="game.state"
          class="btn btn-outline btn-sm"
          :disabled="game.busy || selectedId === game.state.character.id"
          @click="changeCharacter"
        >
          Змінити персонажа в поточному забігу
        </button>
      </div>
    </div>

    <div class="card bg-base-200 shadow">
      <div class="card-body">
        <h2 class="card-title">Підключитись до сесії</h2>
        <input
          v-model="connectId"
          type="text"
          placeholder="greed_xxxxxxxxxxxx"
          class="input input-sm w-full"
          :class="{ 'input-error': connectError }"
          @input="connectError = ''"
        />
        <p v-if="connectError" class="text-error text-sm">{{ connectError }}</p>
        <button class="btn btn-secondary btn-sm" @click="connect">Підключитись</button>
      </div>
    </div>
  </div>
</template>
