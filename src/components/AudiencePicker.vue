<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import { gql, runQuery } from '../apollo/client';
import type { AudienceItem, AudienceQueryData } from '../types/kb';

const QUERY = gql`
  query Audience {
    audience {
      metadata { code }
      name
    }
  }
`;

const props = withDefaults(defineProps<{
  modelValue?: string[] | null;
  disabled?: boolean;
  autoLoad?: boolean;
}>(), {
  modelValue: null,
  disabled: false,
  autoLoad: true
});

const emit = defineEmits<{
  (e: 'update:modelValue', v: string[]): void;
}>();

interface Option { code: string; name: string }

const loading = ref(false);
const error = ref<Error | null>(null);
const rawItems = ref<AudienceItem[]>([]);
const internal = ref<string[]>(props.modelValue ? [...props.modelValue] : []);

const options = computed<Option[]>(() => {
  const out: Option[] = [];
  for (const r of rawItems.value) {
    const code = r.metadata?.code?.trim() || '';
    if (!code) continue;
    out.push({ code, name: (r.name || '').trim() || code });
  }
  return out;
});

const load = async () => {
  if (loading.value) return;
  loading.value = true;
  error.value = null;
  try {
    const { data } = await runQuery<AudienceQueryData>(QUERY);
    rawItems.value = data.audience || [];
    const validSet = new Set(options.value.map(o => o.code));
    const filtered = internal.value.filter(c => validSet.has(c));
    if (filtered.length !== internal.value.length) {
      internal.value = filtered;
      emit('update:modelValue', [...internal.value]);
    }
  } catch (e: any) {
    error.value = e instanceof Error ? e : new Error(String(e));
  } finally {
    loading.value = false;
  }
};

if (props.autoLoad) load();
watch(() => props.modelValue, v => {
  internal.value = v ? [...v] : [];
});

const toggle = (code: string) => {
  if (props.disabled) return;
  const idx = internal.value.indexOf(code);
  if (idx === -1) internal.value.push(code);
  else internal.value.splice(idx, 1);
  emit('update:modelValue', [...internal.value]);
};

defineExpose({ reload: load });
</script>

<template>
  <div class="flex flex-col gap-2 text-sm" :aria-busy="loading ? 'true' : 'false'">
    <label class="text-xs font-medium text-gray-600">Audiences</label>

    <div v-if="loading" class="flex items-center h-6">
      <div class="animate-spin h-4 w-4 border-2 border-gray-300 border-t-indigo-500 rounded-full"></div>
      <span class="ml-2 text-[11px] text-gray-500">Loading...</span>
    </div>

    <div v-else-if="error" class="text-xs text-red-600" aria-invalid="true">
      Failed to load audiences.
    </div>

    <div v-else class="flex flex-col gap-1 max-h-60 overflow-auto pr-1">
      <template v-if="options.length">
        <label
          v-for="o in options"
          :key="o.code"
          class="inline-flex items-start gap-2 cursor-pointer select-none group"
        >
          <input
            type="checkbox"
            :value="o.code"
            class="mt-0.5 h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500 disabled:opacity-50"
            :checked="internal.includes(o.code)"
            :disabled="disabled"
            @change="toggle(o.code)"
          />
          <span class="text-xs text-gray-700 group-hover:text-gray-900 break-words">
            {{ o.name }}
          </span>
        </label>
      </template>
      <p v-else class="text-[11px] text-gray-400">No audiences available.</p>
    </div>
  </div>
</template>
