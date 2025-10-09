<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import { gql, runQuery } from '../../apollo/client';
import type { KbBlockTitleQueryData, KbBlockTitleVars, KbBlockTitleRaw } from '../../types/kb';

const props = defineProps<{
  id: string;
}>();

const loading = ref(true);
const error = ref<Error | null>(null);
const block = ref<KbBlockTitleRaw | null>(null);

const QUERY = gql`
  query BlockTitle($id: ID!) {
    kb_block_title_by_id(id: $id) {
      __typename
      id
      variant
      content
      code
    }
  }
`;

const load = async () => {
  loading.value = true;
  error.value = null;
  try {
    const { data } = await runQuery<KbBlockTitleQueryData, KbBlockTitleVars>(QUERY, { id: props.id });
    block.value = data.kb_block_title_by_id;
  } catch (e: any) {
    error.value = e;
  } finally {
    loading.value = false;
  }
};

onMounted(load);

const variantClasses: Record<string, string> = {
  h1: 'text-4xl font-bold',
  h2: 'text-3xl font-semibold',
  h3: 'text-2xl font-semibold',
  h4: 'text-xl font-semibold',
  h5: 'text-lg font-semibold'
};

const headingTag = computed(() => {
  const v = block.value?.variant?.toLowerCase();
  return v && variantClasses[v] ? v : 'h2';
});

const headingClass = computed(() => variantClasses[headingTag.value] || variantClasses.h2);
</script>

<template>
  <div class="mb-6">
    <div v-if="loading" class="animate-spin h-5 w-5 border-2 border-gray-400 border-t-transparent rounded-full"></div>
    <div v-else-if="error" class="text-sm text-red-600">Error: {{ error.message }}</div>
    <div v-else-if="block">
      <component
        :is="headingTag"
        :class="headingClass"
      >
        {{ block.content || block.code || 'Untitled' }}
      </component>
    </div>
  </div>
</template>
