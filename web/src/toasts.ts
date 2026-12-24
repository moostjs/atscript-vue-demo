import { ref } from 'vue'

export const toasts = ref<{ id: number; ok: boolean; text: string }[]>([])
let last = 0

export function toast(ok: boolean, text: string) {
  const id = ++last
  toasts.value = [...toasts.value, { id, ok, text }]
  setTimeout(() => (toasts.value = toasts.value.filter(one => one.id !== id)), 5000)
}
