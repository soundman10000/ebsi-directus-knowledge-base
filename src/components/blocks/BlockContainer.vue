<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { gql, runQuery } from '../../apollo/client';
import BlockDispatcher from '../BlockDispatcher.vue';
import SkeletonLoader from '../SkeletonLoader.vue';

const props = defineProps<{ id: string }>();

const loading = ref(true);
const error = ref<Error | null>(null);
const container = ref<any | null>(null);

const QUERY = gql`
  fragment IdBlockMarkdown on kb_block_markdown { id }
  fragment IdBlockText on kb_block_text { id }
  fragment IdBlockTitle on kb_block_title { id }
  fragment IdContainer on kb_container { id }
  fragment IdBlockImage on kb_block_image { id }
  fragment IdBlockDateRange on kb_date_range { id }

  query KbPageKbContainerById($id: ID!) {
    kb_container_by_id(id: $id) {
      id
      components {
        id
        kb_container_id { id code }
        item {
          __typename
          ...IdBlockMarkdown
          ...IdBlockText
          ...IdBlockTitle
          ...IdContainer
          ...IdBlockImage
          ...IdBlockDateRange
        }
      }
    }
  }
`;

const load = async () => {
  loading.value = true;
  error.value = null;
  try {
    const { data } = await runQuery<any, { id: string }>(QUERY, { id: props.id });
    container.value = data?.kb_container_by_id || null;
  } catch (e: any) {
    error.value = e;
  } finally {
    loading.value = false;
  }
};

onMounted(load);
</script>

<template>
  <div v-if="error" class="text-xs text-red-600">Error: {{ error.message }}</div>
  <SkeletonLoader v-else-if="loading" :lines="2" />
  <template v-else-if="container">
    <template v-if="container.components?.length">
      <BlockDispatcher
        v-for="(c, i) in container.components"
        :key="c.id || i"
        :type-name="c.item?.__typename"
        :id="c.item?.id"
      />
    </template>
  </template>
</template>
