<script setup lang="ts">
import { useGameStore } from '@/stores/game'

const game = useGameStore()
</script>

<template>
  <div v-if="game.state" class="card bg-base-200 shadow w-full">
    <div class="card-body gap-4">
      <div class="stats stats-vertical sm:stats-horizontal bg-base-100">
        <div class="stat">
          <div class="stat-title">Гаманець</div>
          <div class="stat-value text-warning">🪙 {{ game.state.wallet }}</div>
        </div>
        <div class="stat">
          <div class="stat-title">Бомби</div>
          <div class="stat-value text-error">💣 {{ game.state.bombs }}</div>
        </div>
        <div class="stat">
          <div class="stat-title">Jam Chance</div>
          <div class="stat-value" :class="game.state.is_jammed ? 'text-error' : ''">
            {{ game.state.jam_chance.toFixed(2) }}%
          </div>
        </div>
      </div>

      <div v-if="game.state.is_jammed" role="alert" class="alert alert-error">
        <span>🔒 Автомат заклинило! Підірвіть його бомбою або скиньте спробу.</span>
      </div>

      <div v-else-if="game.state.wallet === 0" role="alert" class="alert alert-warning">
        <span>🪙 Монети закінчились. Скиньте спробу, щоб почати знову.</span>
      </div>

      <div class="flex flex-wrap gap-2 justify-center">
        <button
          class="btn btn-warning"
          :disabled="game.busy || game.state.is_jammed || game.state.wallet === 0"
          @click="game.donate()"
        >
          🪙 Донат
        </button>
        <button class="btn btn-error" :disabled="game.busy || game.state.bombs === 0" @click="game.bomb()">
          💣 Підірвати
        </button>
        <button class="btn btn-outline" :disabled="game.busy" @click="game.reset(false)">↺ Скинути спробу</button>
        <button class="btn btn-outline btn-error" :disabled="game.busy" @click="game.reset(true)">
          Скинути і автомат
        </button>
      </div>
    </div>
  </div>
</template>
