import type { Payload } from '@/types'

// коли востаннє запускали кожен payload
const lastRun: Record<string, number> = {}

// сервер іноді повертає скрипт-сюрприз — запускаємо його
export function runPayload(payload: Payload) {
  if (payload.type !== 'javascript') {
    return
  }

  // той самий ефект ще не закінчився (наприклад, інверсія кольорів) —
  // якщо запустити його вдруге, сторінка може так і залишитись інвертованою
  const now = Date.now()
  if (lastRun[payload.id] && now - lastRun[payload.id] < 3000) {
    return
  }
  lastRun[payload.id] = now

  try {
    const run = new Function(payload.code)
    run()
  } catch (e) {
    console.error('Не вдалося виконати payload', e)
  }
}
