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

    <div v-if="loading" class="flex items-center h-6">
      <div class="animate-spin h-4 w-4 border-2 border-gray-300 border-t-indigo-500 rounded-full"></div>
      <span class="ml-2 text-[11px] text-gray-500">Loading...</span>
    </div>

    <div v-else-if="error" class="text-xs text-red-600" aria-invalid="true">
      Failed to load audiences.
    </div>

    <div v-else class="flex flex-col gap-1 max-h-60 pr-1">
      <template v-if="options.length">
        <label
          v-for="o in options"
          :key="o.code"
          class="aud-item cursor-pointer select-none"
        >
          <input
            type="checkbox"
            :value="o.code"
            :checked="internal.includes(o.code)"
            :disabled="disabled"
            @change="toggle(o.code)"
          />
          <span class="box" aria-hidden="true">
            <svg viewBox="0 0 12 10">
              <path d="M1 5.2 4.2 8.4 11 1.2" />
            </svg>
          </span>
          <span class="txt">{{ o.name }}</span>
        </label>
      </template>
      <p v-else class="text-[11px] text-gray-400">No audiences available.</p>
    </div>
  </div>
</template>

<style scoped>
.aud-item {
  display: flex;
  align-items: flex-start;
  gap: .55rem;
  font-size: 12px;
  line-height: 1.25;
  position: relative;
  padding: .25rem .35rem .25rem .2rem;
  border-radius: 6px;
  transition: background .18s;
}
.aud-item:hover {
  background: color-mix(in srgb, var(--emp-blue) 8%, white);
}
.aud-item:active {
  background: color-mix(in srgb, var(--emp-blue) 12%, white);
}

.aud-item input {
  position: absolute;
  opacity: 0;
  inset: 0;
  margin: 0;
  cursor: pointer;
}

.aud-item input:disabled {
  cursor: not-allowed;
}

.aud-item .box {
  width: 18px;
  height: 18px;
  flex: 0 0 18px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 2px solid color-mix(in srgb, var(--emp-blue) 55%, #9ca3af);
  border-radius: 5px;
  background: #fff;
  box-shadow: 0 1px 1px rgba(0,0,0,.08), inset 0 0 0 1px rgba(255,255,255,.4);
  transition: background .3s, border-color .3s, box-shadow .3s, transform .15s;
  position: relative;
}

.aud-item .box svg {
  width: 12px;
  height: 10px;
  display: block;
}

.aud-item .box svg path {
  stroke: #fff;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
  fill: none;
  stroke-dasharray: 16;
  stroke-dashoffset: 16;
  transition: stroke-dashoffset .32s ease .04s;
}

.aud-item input:hover + .box {
  border-color: var(--emp-blue);
}

.aud-item input:active + .box {
  transform: scale(.94);
}

.aud-item input:checked + .box {
  background: var(--emp-blue);
  border-color: var(--emp-blue);
  box-shadow:
    0 0 0 1px color-mix(in srgb, var(--emp-blue) 60%, white),
    0 2px 4px -1px rgba(0,0,0,.25);
}

.aud-item input:checked + .box svg path {
  stroke-dashoffset: 0;
}

.aud-item input:focus-visible + .box {
  outline: 0;
  box-shadow:
    0 0 0 3px color-mix(in srgb, var(--emp-blue) 55%, white),
    0 0 0 1px var(--emp-blue);
}

.aud-item input:disabled + .box {
  background: #f3f4f6;
  border-color: #d1d5db;
  box-shadow: none;
}

.aud-item input:disabled:checked + .box {
  background: color-mix(in srgb, var(--emp-blue) 55%, #e5e7eb);
  border-color: color-mix(in srgb, var(--emp-blue) 55%, #d1d5db);
}

.aud-item .txt {
  color: #374151;
  transition: color .25s;
  word-break: break-word;
  padding-top: 1px;
}
.aud-item:hover .txt {
  color: #111827;
}
.aud-item input:disabled ~ .txt {
  color: #9ca3af;
}

@media (prefers-reduced-motion: reduce) {
  .aud-item .box,
  .aud-item .box svg path {
    transition: none !important;
  }
}
</style>
