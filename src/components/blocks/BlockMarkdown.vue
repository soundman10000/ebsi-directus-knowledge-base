<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import { gql, runQuery } from '../../apollo/client';
import type { KbBlockMarkdownRaw } from '../../types/kb';
import MarkdownIt from 'markdown-it';

const props = defineProps<{ id: string }>();

const loading = ref(true);
const error = ref<Error | null>(null);
const block = ref<KbBlockMarkdownRaw | null>(null);

const QUERY = gql`
  query BlockMarkdown($id: ID!) {
    kb_block_markdown_by_id(id: $id) {
      __typename
      id
      content
    }
  }
`;

const md = new MarkdownIt({
  linkify: true,
  breaks: true,
  html: true
});

const rawContent = computed<string>(() => block.value?.content ?? '');

const sanitizedContent = computed<string>(() => {
  let c = rawContent.value;
  c = c.replace(/<\/br>\s*/gi, '\n\n');
  c = c.replace(/\r\n/g, '\n');
  c = c.replace(/^\t+/gm, m => '  '.repeat(m.length));
  c = c.replace(/(^|\n)([^|\n].*)\n\|/g, (_m, p1, prev) => `${p1}${prev}\n\n|`);
  return c.trim();
});

const rendered = computed<string>(() =>
  sanitizedContent.value ? md.render(sanitizedContent.value) : ''
);

const load = async () => {
  loading.value = true;
  error.value = null;
  try {
    const { data } = await runQuery<{ kb_block_markdown_by_id: KbBlockMarkdownRaw | null }, { id: string }>(
      QUERY,
      { id: props.id }
    );
    block.value = data.kb_block_markdown_by_id;
  } catch (e) {
    error.value = e instanceof Error ? e : new Error(String(e));
  } finally {
    loading.value = false;
  }
};

onMounted(load);
</script>

<template>
  <section class="max-w-none">
    <div v-if="loading" class="animate-spin h-4 w-4 border-2 border-gray-400 border-t-transparent rounded-full"></div>
    <div v-else-if="error" class="text-xs text-red-600">
      Error: {{ error.message }}
    </div>
    <div v-else-if="block">
      <div
        v-if="rendered"
        class="prose prose-sm max-w-none"
        v-html="rendered"
      />
      <p v-else class="text-xs text-gray-400">No markdown content.</p>
    </div>
  </section>
</template>

<style scoped>
.prose :first-child {
  margin-top: 0;
}

:deep(.prose ul) {
  list-style-type: disc;
  padding-left: 1.25rem;
  margin: 0 0 1em 1.25rem;
}
:deep(.prose ol) {
  list-style-type: decimal;
  padding-left: 1.25rem;
  margin: 0 0 1em 1.25rem;
}
:deep(.prose ul ul),
:deep(.prose ul ol),
:deep(.prose ol ul),
:deep(.prose ol ol) {
  margin-top: 0.25em;
  margin-bottom: 0.25em;
}

:deep(.prose table) {
  width: 100%;
  border-collapse: collapse;
  margin: 1em 0;
  font-size: 0.875rem;
}
:deep(.prose th),
:deep(.prose td) {
  border: 1px solid #e5e7eb;
  padding: 0.5rem 0.625rem;
  vertical-align: top;
}
:deep(.prose th) {
  background: #f9fafb;
  font-weight: 600;
}
:deep(.prose tbody tr:nth-child(even)) {
  background: #f3f4f6;
}
:deep(.prose table) {
  overflow: hidden;
}
</style>
