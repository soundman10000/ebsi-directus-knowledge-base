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
  modelValue?: string | null;
  placeholder?: string;
  disabled?: boolean;
  autoLoad?: boolean;
}>(), {
  modelValue: null,
  placeholder: 'Select an audience…',
  disabled: false,
  autoLoad: true
});

const emit = defineEmits<{
  (e: 'update:modelValue', v: string | null): void;
}>();

interface Option { code: string; name: string }

const loading = ref(false);
const error = ref<Error | null>(null);
const rawItems = ref<AudienceItem[]>([]);
const internal = ref<string | null>(props.modelValue);

const options = computed<Option[]>(() => {
  const out: Option[] = [];
  for (const r of rawItems.value) {
    const code = r.metadata?.code?.trim() || '';
    if (!code) continue;
    const name = (r.name || '').trim() || code;
    out.push({ code, name });
  }
  return out;
});

const findOption = (code: string | null) =>
  code ? options.value.find(o => o.code === code) : undefined;

const load = async () => {
  if (loading.value) return;
  loading.value = true;
  error.value = null;
  try {
    const { data } = await runQuery<AudienceQueryData>(QUERY);
    rawItems.value = data.audience || [];
    if (internal.value && !findOption(internal.value)) {
      internal.value = null;
      emit('update:modelValue', null);
    }
  } catch (e: any) {
    error.value = e instanceof Error ? e : new Error(String(e));
  } finally {
    loading.value = false;
  }
};

if (props.autoLoad) load();

watch(() => props.modelValue, v => {
  internal.value = v ?? null;
});

const onSelect = (e: Event) => {
  const value = (e.target as HTMLSelectElement).value || null;
  internal.value = value;
  emit('update:modelValue', value);
};

defineExpose({ reload: load });
</script>

<template>
  <div class="flex flex-col gap-1 text-sm" :aria-busy="loading ? 'true' : 'false'">
    <label class="text-xs font-medium text-gray-600">Audience</label>

    <div v-if="loading" class="flex items-center h-8">
      <div class="animate-spin h-5 w-5 border-2 border-gray-300 border-t-indigo-500 rounded-full"></div>
      <span class="ml-2 text-xs text-gray-500">Loading...</span>
    </div>

    <div v-else-if="error" class="text-xs text-red-600" aria-invalid="true">
      Failed to load audiences.
    </div>

    <select
      v-else
      :disabled="disabled || !options.length"
      class="h-8 rounded border border-gray-300 bg-white px-2 pr-7 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed"
      :value="internal ?? ''"
      @change="onSelect"
    >
      <option value="" v-if="placeholder">{{ placeholder }}</option>
      <option v-for="o in options" :key="o.code" :value="o.code">
        {{ o.name }}
      </option>
    </select>

    <p v-if="!loading && !error && !options.length" class="text-[11px] text-gray-400">
      No audiences available.
    </p>
  </div>
</template>
