<script setup lang="ts">
import { useRoute } from 'vue-router';
import { computed, watch, ref, onMounted, onBeforeUnmount } from 'vue';
import { gql, runQuery } from '../apollo/client';
import BlockDispatcher from '../components/BlockDispatcher.vue';
import type { KbPageByIdQueryData, KbPageByIdVars, KbPageByIdRaw } from '../types/kb';
import { eventBus } from '../events/eventBus';
import { useAudienceStore } from '../store/audienceStore';
import { formatDate } from 'utilities';

const { audience } = useAudienceStore();
const audienceCodes = computed(() => audience.value);

const buildPageQuery = (codes: string[]) => {
  const codesLiteral = codes.map(c => `"${c.replace(/"/g, '\\"')}"`).join(', ');
  const filterBody = codes.length
    ? `_or: [
        { audience: { id: { _null: true } } },
        { audience: { metadata: { code: { _in: [${codesLiteral}] } } } }
      ]`
    : `audience: { id: { _null: true } }`;

  return gql`
    fragment UserNameFields on directus_users {
      first_name
      last_name
    }

    query KbPageById($id: ID!) {
      kb_page_by_id(id: $id) {
        code
        title { __typename id }
        date_created
        user_created { ...UserNameFields }
        date_updated
        user_updated { ...UserNameFields }
        components(filter: { ${filterBody} }) {
          kb_container_id { __typename id }
        }
      }
    }
  `;
};

const loading = ref(false);
const error = ref<Error | null>(null);
const page = ref<KbPageByIdRaw | null>(null);

const route = useRoute();
const pageId = computed(() => route.params.id as string | undefined);

let off: (() => void) | null = null;

const fetchPage = async () => {
  const id = pageId.value;
  if (!id) {
    page.value = null;
    return;
  }
  loading.value = true;
  error.value = null;
  page.value = null;
  try {
    const QUERY = buildPageQuery(audienceCodes.value);
    const { data } = await runQuery<KbPageByIdQueryData, KbPageByIdVars>(QUERY, { id });
    page.value = data.kb_page_by_id;
  } catch (e: any) {
    error.value = e;
    page.value = null;
  } finally {
    loading.value = false;
  }
};

watch([pageId, audienceCodes], () => {
  fetchPage();
}, { immediate: true });

onMounted(() => {
  const handler = () => fetchPage();
  eventBus.on('audience-changed', handler);
  off = () => eventBus.off('audience-changed', handler);
});

onBeforeUnmount(() => { off && off(); });

const getName = (u?: { first_name?: string | null; last_name?: string | null } | null): string => {
  const first = (u?.first_name || '').trim();
  const last = (u?.last_name || '').trim();
  const full = `${first} ${last}`.trim();
  return full || 'Unknown User';
};

const metaLine = computed(() => {
  const p = page.value;
  if (!p) return '';
  const createdName = getName(p.user_created);
  const updatedName = p.user_updated ? getName(p.user_updated) : createdName;
  const dateStr = formatDate(p.date_updated || p.date_created);
  return `Created by ${createdName}, last modified by ${updatedName} on ${dateStr}`;
});
</script>

<template>
  <div class="space-y-5 -mt-4" :key="pageId">
    <div class="flex items-center gap-3 mt-0">
      <div v-if="loading"></div>
      <span v-if="error" class="text-sm text-red-600">Error: {{ error.message }}</span>
    </div>

    <div v-if="!loading && !error && !page" class="text-sm text-gray-500">
      {{ pageId ? 'No page found.' : 'No page id provided.' }}
    </div>

    <div v-if="page" class="space-y-4">
      <div class="kb-sticky-header">
        <div v-if="page.title" class="page-title-block">
          <BlockDispatcher
            :key="`title-${page.title.id}`"
            :type-name="page.title.__typename"
            :id="page.title.id"
          />
        </div>
        <p v-if="!loading" class="text-xs text-gray-500 pl-6 my-2">
          {{ metaLine }}
        </p>
      </div>

      <div>
        <div v-if="page.components?.length" class="space-y-4">
          <BlockDispatcher
            v-for="c in page.components"
            :key="c.kb_container_id?.id || JSON.stringify(c)"
            :type-name="c.kb_container_id?.__typename"
            :id="c.kb_container_id?.id"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.kb-sticky-header {
  position: sticky;
  top: 0;
  background: #fff;
  z-index: 30;
  border-bottom: 1px solid #e5e7eb;
  padding-top: .35rem;
  padding-bottom: .55rem;
}
</style>