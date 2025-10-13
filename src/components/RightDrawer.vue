<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, computed, watch } from 'vue';

const props = withDefaults(defineProps<{
  modelValue?: boolean;
  width?: number;
  zIndex?: number;
  defaultOpen?: boolean; // added back
}>(), {
  modelValue: undefined,
  width: 360,
  zIndex: 40,
  defaultOpen: false
});

const emit = defineEmits<{
  (e: 'update:modelValue', v: boolean): void;
}>();

const internal = ref(false);
const panelEl = ref<HTMLElement | null>(null);
const tabEl = ref<HTMLElement | null>(null);

const isControlled = computed(() => props.modelValue !== undefined);
const open = computed<boolean>({
  get: () => (isControlled.value ? !!props.modelValue : internal.value),
  set: (v) => {
    if (isControlled.value) emit('update:modelValue', v);
    else internal.value = v;
  }
});

const toggle = () => { open.value = !open.value; };
const close = () => { if (open.value) open.value = false; };
const onGlobalPointer = (e: Event) => {
  const target = e.target as Node | null;
  if (!target) return;
  if (open.value && panelEl.value && tabEl.value && !panelEl.value.contains(target) && !tabEl.value.contains(target)) close();
};

onMounted(() => {
  window.addEventListener('mousedown', onGlobalPointer, true);
  window.addEventListener('touchstart', onGlobalPointer, true);
  if (!isControlled.value && props.defaultOpen) open.value = true; // auto-open
});
onBeforeUnmount(() => {
  window.removeEventListener('mousedown', onGlobalPointer, true);
  window.removeEventListener('touchstart', onGlobalPointer, true);
});

watch(() => props.defaultOpen, v => {
  if (v && !isControlled.value) open.value = true;
});
</script>

<template>
  <div
    class="right-drawer pointer-events-none"
    :style="{ zIndex: String(zIndex) }"
    :data-open="open ? 'true' : 'false'"
  >
    <div
      ref="panelEl"
      class="drawer-panel pointer-events-auto bg-white shadow-lg border-l border-gray-200 flex flex-col"
      :style="{
        width: width + 'px',
        transform: open ? 'translateX(0)' : `translateX(${width}px)`
      }"
      role="complementary"
      :aria-expanded="open ? 'true' : 'false'"
    >
      <header class="flex items-center justify-between px-4 py-2 border-b border-gray-100">
        <div class="min-w-0 flex-1">
          <slot name="title">
            <slot name="header">
              <h2 class="text-sm font-semibold text-gray-700 truncate">Panel</h2>
            </slot>
          </slot>
        </div>
        <button
          type="button"
          class="ml-2 text-gray-400 hover:text-gray-600 focus:outline-none focus-visible:ring focus-visible:ring-indigo-500 rounded p-1 shrink-0"
          @click.stop="toggle"
          :aria-label="open ? 'Close drawer' : 'Open drawer'"
        >
          <svg v-if="open" xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
            <path fill-rule="evenodd" d="M10 8.586l4.95-4.95 1.414 1.414L11.414 10l4.95 4.95-1.414 1.414L10 11.414l-4.95 4.95-1.414-1.414L8.586 10l-4.95-4.95L5.05 3.636 10 8.586z" clip-rule="evenodd"/>
          </svg>
          <svg v-else xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24"
               stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M4 6h16M4 12h16M4 18h16"/>
          </svg>
        </button>
      </header>
      <div class="flex-1 overflow-y-auto p-4" @click.stop>
        <!-- New content slot (name='content'); fallback to default slot for backward compat -->
        <slot name="content">
          <slot />
        </slot>
      </div>
      <footer v-if="$slots.footer" class="border-t border-gray-100 p-3 text-xs text-gray-500" @click.stop>
        <slot name="footer" />
      </footer>
    </div>

    <button
      ref="tabEl"
      type="button"
      :class="[
        'drawer-tab pointer-events-auto bg-white shadow-md border border-gray-200 rounded-l flex flex-col items-center justify-center text-gray-600 hover:text-gray-800 focus:outline-none focus-visible:ring focus-visible:ring-indigo-500',
        open ? 'border-r-0' : ''
      ]"
      @click.stop="toggle"
      :aria-label="open ? 'Collapse drawer' : 'Expand drawer'"
      :style="{
        top: '100px',
        width: '50px',
        height: '46px',
        right: open ? width + 'px' : '0'
      }"
    >
      <svg v-if="open" xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
        <path d="M7 5l6 5-6 5V5z" />
      </svg>
      <svg v-else xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
        <path d="M13 5l-6 5 6 5V5z" />
      </svg>
    </button>
  </div>
</template>

<style scoped>
.right-drawer {
  position: fixed;
  inset: 0;
}
.drawer-panel {
  position: fixed;
  top: 0;
  right: 0;
  height: 100vh;
  transition: transform 0.28s cubic-bezier(.4,0,.2,1);
  will-change: transform;
  background-clip: padding-box;
}
.drawer-tab {
  position: fixed;
  transition: right 0.28s cubic-bezier(.4,0,.2,1), background-color .15s;
}
</style>