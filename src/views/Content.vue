<script setup lang="ts">
import { useRoute } from 'vue-router';
import { computed, watch, ref } from 'vue';
import { gql, runQuery } from '../apollo/client';
import BlockDispatcher from '../components/BlockDispatcher.vue';
import type {
  KbPageByIdQueryData,
  KbPageByIdVars,
  KbPageByIdRaw
} from '../types/kb';

const PAGE_QUERY = gql`
  fragment UserNameFields on directus_users {
    first_name
    last_name
  }

  query KbPageById($id: ID!) {
    kb_page_by_id(id: $id) {
      code
      title {
        __typename
        id
      }
      date_created
      user_created {
        ...UserNameFields
      }
      date_updated
      user_updated {
        ...UserNameFields
      }
      components {
        kb_container_id {
          __typename
          id
        }
      }
    }
  }
`;

const loading = ref(false);
const error = ref<Error | null>(null);
const page = ref<KbPageByIdRaw | null>(null);

const route = useRoute();
const pageId = computed(() => route.params.id as string | undefined);

const fetchPage = async () => {
  const id = pageId.value;
  if (!id) {
    page.value = null;
    return;
  }
  loading.value = true;
  error.value = null;
  try {
    const { data } = await runQuery<KbPageByIdQueryData, KbPageByIdVars>(PAGE_QUERY, { id });
    page.value = data.kb_page_by_id;
  } catch (e: any) {
    error.value = e;
    page.value = null;
  } finally {
    loading.value = false;
  }
};

watch(pageId, () => {
  fetchPage();
}, { immediate: true });

const formatDate = (iso?: string | null) => {
  if (!iso) return 'Unknown Date';
  try {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: '2-digit',
      year: 'numeric'
    }).format(new Date(iso));
  } catch {
    return iso;
  }
};

const metaLine = computed(() => {
  if (!page.value) return '';
  const createdName = page.value.user_created
    ? `${(page.value.user_created.first_name || '').trim()} ${(page.value.user_created.last_name || '').trim()}`.trim() || 'Unknown User'
    : 'Unknown User';
  const updatedName = page.value.user_updated
    ? `${(page.value.user_updated.first_name || '').trim()} ${(page.value.user_updated.last_name || '').trim()}`.trim() || createdName
    : createdName;
  const dateRef = page.value.date_updated || page.value.date_created;
  const dateStr = formatDate(dateRef);
  return `Created by ${createdName}, last modified by ${updatedName} on ${dateStr}`;
});
</script>

<template>
  <div class="space-y-5 -mt-4">
    <div class="flex items-center gap-3 mt-0">
      <div v-if="loading" class="animate-spin h-5 w-5 border-2 border-gray-400 border-t-transparent rounded-full"></div>
      <span v-if="error" class="text-sm text-red-600">Error: {{ error.message }}</span>
    </div>

    <div v-if="!loading && !error && !page" class="text-sm text-gray-500">
      {{ pageId ? 'No page found.' : 'No page id provided.' }}
    </div>

    <div v-if="page" class="space-y-5">
      <BlockDispatcher
        v-if="page.title"
        :type-name="page.title.__typename"
        :id="page.title.id"
      />
      <p v-if="metaLine" class="text-xs text-gray-500">
        {{ metaLine }}
      </p>

      <div>
        <div v-if="page.components?.length" class="space-y-4">
          <BlockDispatcher
            v-for="(c, idx) in page.components"
            :key="idx"
            :type-name="c.kb_container_id?.__typename"
            :id="c.kb_container_id?.id"
          />
        </div>
        <div v-else class="text-xs text-gray-400">No components.</div>
      </div>
    </div>
  </div>
</template>