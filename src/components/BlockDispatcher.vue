<script setup lang="ts">
import { computed } from 'vue';
import BlockTitle from './blocks/BlockTitle.vue';
import BlockContainer from './blocks/BlockContainer.vue';
import BlockMarkdown from './blocks/BlockMarkdown.vue';
import BlockImage from './blocks/BlockImage.vue';
import DateRangeBlock from './blocks/DateRangeBlock.vue';

defineOptions({ inheritAttrs: false });

const props = defineProps<{
  typeName?: string | null;
  id?: string | null;
}>();

const registry: Record<string, any> = {
  kb_block_title: BlockTitle,
  kb_container: BlockContainer,
  kb_block_markdown: BlockMarkdown,
  kb_block_image: BlockImage,
  kb_date_range: DateRangeBlock
};

const resolved = computed(() =>
  props.typeName && props.id && registry[props.typeName] ? registry[props.typeName] : null
);
</script>

<template>
  <component v-if="resolved" :is="resolved" :id="id!" />
  <div v-else class="text-xs text-gray-400">
    Unknown block ({{ typeName || 'missing type'}} / {{ id || 'no id'}})
  </div>
</template>
