import type { Payload } from '@/types'

// сервер іноді повертає скрипт-сюрприз — запускаємо його
export function runPayload(payload: Payload) {
  if (payload.type !== 'javascript') {
    return
  }
  try {
    const run = new Function(payload.code)
    run()
  } catch (e) {
    console.error('Не вдалося виконати payload', e)
  }
}
