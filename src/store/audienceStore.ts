import { ref, watch } from 'vue';
import { eventBus } from '../events/eventBus.ts';

const STORAGE_KEY = 'audienceSelection';

const get = (): string[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter(x => typeof x === 'string') : [];
  } catch {
    return [];
  }
};

const audienceRef = ref<string[]>(get());

watch(
  audienceRef,
  val => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(val));
    } catch {
      /* nah */
    }
    eventBus.emit('audience-changed', val);
  },
  { deep: true }
);

export const useAudienceStore = () => {
  const get = () => audienceRef.value;
  const set = (codes: string[] | null | undefined) => {
    audienceRef.value = Array.isArray(codes) ? [...new Set(codes.filter(c => !!c))] : [];
  };
  const clear = () => {
    audienceRef.value = [];
  };
  return { audience: audienceRef, get, set, clear };
};
