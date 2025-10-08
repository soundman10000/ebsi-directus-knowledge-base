<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { gql, runQuery } from '../apollo/client';
import type { MenuQueryDataRaw, KbMenuRaw, KbPageRaw, KBMenuItem } from '../types/kb';

const NESTING_DEPTH = 5;
const ROOT_NODE = 'ROOT';

const BASE_MENU_FIELDS = `
  id
  code
  sort
  label
  page {
    id
    code
  }
`.trim();

const buildMenuSelection = (levels: number): string =>
  levels <= 0
    ? BASE_MENU_FIELDS
    : `${BASE_MENU_FIELDS}
  menu {
    ${buildMenuSelection(levels - 1)}
  }`;

const buildMenuQuery = (levels: number) => gql`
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
</script>

<template>
  <div class="space-y-3">
    <div class="flex items-center gap-2">
      <div v-if="loading" class="animate-spin h-4 w-4 border-2 border-gray-400 border-t-transparent rounded-full"></div>
      <span v-if="error" class="text-red-600 text-xs">Error: {{ error.message }}</span>
    </div>

    <div>
      <h3 class="text-sm font-semibold mb-1">Result (mapped)</h3>
      <pre v-if="menuItems.length" class="text-[11px] leading-snug bg-gray-50 border border-gray-200 p-2 rounded overflow-auto max-h-80">
        {{ menuItems }}
      </pre>
      <div v-else-if="!loading && !error" class="text-xs text-gray-500">No data.</div>
    </div>
  </div>
</template>