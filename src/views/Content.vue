<script setup lang="ts">
import { useRoute } from 'vue-router';
import { computed } from 'vue';

const route = useRoute();
const pageId = computed(() => route.query.id as string | undefined);
</script>

<template>
  <div class="space-y-4">
    <h1 class="text-xl font-semibold">Content</h1>
    <p v-if="pageId" class="text-sm text-gray-600">
      Loaded page id: <span class="font-mono">{{ pageId }}</span>
    </p>
    <p v-else class="text-sm text-gray-400">No page id provided.</p>
  </div>
</template>