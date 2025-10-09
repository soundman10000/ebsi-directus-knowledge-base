<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { gql, runQuery } from '../apollo/client';
import { useRouter } from 'vue-router';
import type { MenuQueryDataRaw, KbMenuRaw, KbPageRaw, KBMenuItem } from '../types/kb';
import TreeNode from './TreeNode.vue';
import logoUrl from '../assets/logo.png';

const NESTING_DEPTH = 5;
const ROOT_NODE = 'ROOT';

const MENU_FRAGMENT = gql`
  fragment MenuBaseFields on kb_menu {
    id
    code
    sort
    label
    page {
      id
      code
    }
  }
`;

const buildMenuSelection = (levels: number): string =>
  levels <= 0
    ? '...MenuBaseFields'
    : `...MenuBaseFields
  menu {
    ${buildMenuSelection(levels - 1)}
  }`;

const buildMenuQuery = (levels: number) => gql`
  ${MENU_FRAGMENT}
  query Menu($root: String!) {
    kb_menu(filter: { code: { _eq: $root } }) {
      ${buildMenuSelection(levels)}
    }
  }
`;

interface MenuVars {
  root: string;
}

const menuQueryDoc = buildMenuQuery(NESTING_DEPTH);
const variables: MenuVars = { root: ROOT_NODE };

const mapPage = (raw: KbPageRaw | null) =>
  raw ? { id: raw.id, code: raw.code } : undefined;

const mapMenuItem = (raw: KbMenuRaw): KBMenuItem => ({
  id: raw.id,
  code: raw.code,
  sort: raw.sort ?? 0,
  label: raw.label ?? '',
  page: mapPage(raw.page),
  children: (raw.menu || []).map(m => mapMenuItem(m))
});

const mapMenuQueryData = (data: MenuQueryDataRaw): KBMenuItem[] =>
  (data.kb_menu || []).map(m => mapMenuItem(m));

const loading = ref(true);
const error = ref<Error | null>(null);
const menuItems = ref<KBMenuItem[]>([]);

const fetchMenu = async () => {
  loading.value = true;
  error.value = null;
  try {
    const { data } = await runQuery<MenuQueryDataRaw, MenuVars>(menuQueryDoc, variables);
    menuItems.value = mapMenuQueryData(data);
  } catch (e: any) {
    error.value = e;
  } finally {
    loading.value = false;
  }
};

onMounted(fetchMenu);

const router = useRouter();

const openIds = ref<Set<string>>(new Set());

const toggle = (id: string) => {
  const next = new Set(openIds.value);
  next.has(id) ? next.delete(id) : next.add(id);
  openIds.value = next;
};

const isOpen = (id: string) => openIds.value.has(id);

const navigateToPage = (pageId?: string) => {
  if (!pageId) return;
  router.push({ name: 'content', params: { id: pageId } });
};
</script>

<template>
  <div class="-m-4 flex flex-col h-full">
    <div class="kb-header rounded-none !p-0 text-[18px] leading-snug font-semibold tracking-wide">
      <div class="flex items-center gap-4 px-4 py-2">
        <img :src="logoUrl" alt="Logo" class="h-10 w-10 object-contain" />
        <span>Knowledge Base</span>
      </div>
    </div>

    <div class="flex-1 overflow-y-auto px-4 pt-0 pb-4">
      <div class="flex items-center gap-2 mb-2">
        <div v-if="loading" class="animate-spin h-4 w-4 border-2 border-gray-400 border-t-transparent rounded-full"></div>
        <span v-if="error" class="text-red-600 text-xs">Error: {{ error.message }}</span>
      </div>

      <ul v-if="menuItems.length" class="text-xs space-y-1">
        <TreeNode
          v-for="item in menuItems"
          :key="item.id"
          :item="item"
          :depth="0"
          :is-open="isOpen"
          :toggle="toggle"
          :navigate-to-page="navigateToPage"
        />
      </ul>
      <div v-else-if="!loading && !error" class="text-xs text-gray-500">No items.</div>
    </div>
  </div>
</template>