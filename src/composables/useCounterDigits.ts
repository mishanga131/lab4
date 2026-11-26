import { computed, type Ref } from 'vue'

// 42 -> [0, 4, 2] — три барабани лічильника від 0 до 999
export function useCounterDigits(value: Ref<number>) {
  const digits = computed(() => {
    const text = String(Math.min(Math.max(value.value, 0), 999)).padStart(3, '0')
    return text.split('').map((d) => Number(d))
  })

  return { digits }
}
