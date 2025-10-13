<script setup lang="ts">
import { ref, watch } from 'vue';
import RightDrawer from '../components/RightDrawer.vue';
import AudiencePicker from '../components/AudiencePicker.vue';
import { useAudienceStore } from '../store/audienceStore';

const props = withDefaults(defineProps<{
  open?: boolean;
  width?: number;
}>(), {
  open: false,
  width: 360
});

const emit = defineEmits<{
  (e: 'update:open', v: boolean): void;
}>();

const internalOpen = ref<boolean>(props.open);
watch(() => props.open, v => { internalOpen.value = v; });
watch(internalOpen, v => emit('update:open', v));

const { audience, set } = useAudienceStore();
const selectedAudience = ref<string[] | null>(audience.value.length ? [...audience.value] : []);

watch(selectedAudience, v => {
  set(v || []);
});

watch(audience, v => {
  if (!selectedAudience.value || JSON.stringify([...selectedAudience.value].sort()) !== JSON.stringify([...v].sort())) {
    selectedAudience.value = [...v];
  }
});
</script>

<template>
  <div class="h-full flex flex-col">
    <RightDrawer
      v-model="internalOpen"
      :width="props.width"
    >
      <template #title>Audience</template>
      <template #header>
        <h2 class="text-sm font-semibold text-gray-700 truncate">Audience</h2>
      </template>
      <template #content>
        <AudiencePicker v-model="selectedAudience" />
      </template>
    </RightDrawer>
  </div>
</template>
