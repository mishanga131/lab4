<script setup lang="ts">
import { useToast } from '@/composables/useToast'

const { toasts, remove } = useToast()

const alertClass = {
  info: 'alert-info',
  success: 'alert-success',
  warning: 'alert-warning',
  error: 'alert-error',
}
</script>

<template>
  <!-- DaisyUI toast у правому верхньому куті -->
  <div class="toast toast-top toast-end z-50">
    <div
      v-for="t in toasts"
      :key="t.id"
      role="alert"
      class="alert max-w-sm cursor-pointer"
      :class="alertClass[t.type]"
      @click="remove(t.id)"
    >
      <span>{{ t.text }}</span>
    </div>
  </div>
</template>
