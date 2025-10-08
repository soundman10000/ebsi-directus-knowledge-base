<script setup lang="ts">
import type { KBMenuItem } from '../types/kb';

const props = defineProps<{
  item: KBMenuItem;
  depth: number;
  isOpen: (id: string) => boolean;
  toggle: (id: string) => void;
  navigateToPage: (pageId?: string) => void;
}>();

const INDENT_STEP = 12;

const hasChildren = () => props.item.children.length > 0;
const open = () => props.isOpen(props.item.id);

const onToggleClick = (e: MouseEvent) => {
  e.stopPropagation();
  props.toggle(props.item.id);
};

const onLabelClick = () => {
  if (props.item.page) props.navigateToPage(props.item.page.id);
  else if (hasChildren()) props.toggle(props.item.id);
};
</script>

<template>
  <li class="group">
    <div
      class="flex items-center gap-1.5 rounded px-1.5 py-1 hover:bg-gray-100 cursor-pointer text-[13px] leading-tight"
      :style="{ paddingLeft: depth * INDENT_STEP + 'px' }"
    >
      <div
        v-if="hasChildren()"
        class="w-5 h-5 flex items-center justify-center text-gray-500 hover:text-gray-700 transition-colors"
        @click.stop="onToggleClick"
        :aria-label="open() ? 'Collapse' : 'Expand'"
        role="button"
        :aria-expanded="open()"
      >
        <svg
          class="w-3.5 h-3.5 transition-transform duration-150"
          :class="open() ? 'rotate-90' : ''"
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <path d="M7 5l6 5-6 5" />
        </svg>
      </div>
      <span
        v-else
        class="w-5 h-5 flex items-center justify-center text-gray-300"
      >
        <span class="w-1.5 h-1.5 rounded-full bg-gray-300 block"></span>
      </span>

      <span
        class="truncate select-none"
        :class="item.page ? 'text-blue-600 hover:underline' : 'text-gray-700'"
        :title="item.label || item.code"
        @click="onLabelClick"
      >
        {{ item.label || item.code }}
      </span>
    </div>

    <!-- Replace old direct <ul v-if> with animated transition -->
    <transition name="tree-children">
      <ul
        v-if="hasChildren() && open()"
        class="mt-0.5 space-y-0.5 overflow-hidden"
      >
        <TreeNode
          v-for="child in item.children"
          :key="child.id"
          :item="child"
          :depth="depth + 1"
          :is-open="isOpen"
          :toggle="toggle"
          :navigate-to-page="navigateToPage"
        />
      </ul>
    </transition>
  </li>
</template>

<style scoped>
/* Optional: subtle focus outline if you later add keyboard nav */
[role="button"]:focus {
  outline: 2px solid #2563eb;
  outline-offset: 2px;
}

.tree-children-enter-from,
.tree-children-leave-to {
  opacity: 0;
  max-height: 0;
  transform: translateY(-2px);
}

.tree-children-enter-to,
.tree-children-leave-from {
  opacity: 1;
  max-height: 500px; /* large enough to fit typical subtree */
  transform: translateY(0);
}

.tree-children-enter-active,
.tree-children-leave-active {
  transition: max-height 0.18s ease, opacity 0.16s ease, transform 0.16s ease;
  will-change: max-height, opacity, transform;
}
</style>
