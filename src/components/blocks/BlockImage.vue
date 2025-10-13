<script setup lang="ts">
import { ref, watch, onBeforeUnmount } from 'vue';
import { gql, runQuery, fetchAssetBlob } from '../../apollo/client';
import SkeletonLoader from '../SkeletonLoader.vue';
import type { BlockImageQueryData } from '../../types/kb';

const props = defineProps<{ id: string }>();

const QUERY = gql`
  query BlockImage($id: ID!) {
    kb_block_image_by_id(id: $id) {
      id
      code
      content { id }
      date_created
      date_updated
    }
  }
`;

const loading = ref(true);
const error = ref<Error | null>(null);
const block = ref<BlockImageQueryData['kb_block_image_by_id']>(null);
const objectUrl = ref<string | null>(null);
let currentAbort: AbortController | null = null;

function revokeObjectUrl() {
  if (objectUrl.value) {
    URL.revokeObjectURL(objectUrl.value);
    objectUrl.value = null;
  }
}

async function fetchImage(fileId: string) {
  if (currentAbort) currentAbort.abort();
  currentAbort = new AbortController();
  try {
    const blob = await fetchAssetBlob(fileId, currentAbort.signal);
    revokeObjectUrl();
    objectUrl.value = URL.createObjectURL(blob);
  } catch (e: unknown) {
    if ((e as any)?.name === 'AbortError') return;
    error.value = e instanceof Error ? e : new Error(String(e));
  }
}

const load = async () => {
  loading.value = true;
  error.value = null;
  block.value = null;
  revokeObjectUrl();
  try {
    const { data } = await runQuery<BlockImageQueryData, { id: string }>(QUERY, { id: props.id });
    block.value = data.kb_block_image_by_id;
    const fileId = block.value?.content?.id;
    if (fileId) await fetchImage(fileId);
  } catch (e: unknown) {
    error.value = e instanceof Error ? e : new Error(String(e));
  } finally {
    loading.value = false;
  }
};

watch(() => props.id, load, { immediate: true });

onBeforeUnmount(() => {
  if (currentAbort) currentAbort.abort();
  revokeObjectUrl();
});
</script>

<template>
  <div class="inline-block max-w-full">
    <SkeletonLoader v-if="loading" :lines="1" line-height="150px" />
    <div v-else-if="error" class="text-xs text-red-600">Image error: {{ error.message }}</div>
    <div v-else-if="block && objectUrl" class="overflow-hidden rounded bg-white">
      <img
        :src="objectUrl"
        :alt="block.code || 'Image'"
        class="block max-w-full h-auto max-h-[400px]"
        loading="lazy"
        decoding="async"
      />
    </div>
    <div v-else class="text-xs text-gray-400">No image.</div>
  </div>
</template>

<style scoped>
/* ...existing styles... */
</style>