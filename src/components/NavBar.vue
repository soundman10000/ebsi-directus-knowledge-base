<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { gql, runQuery } from '../apollo/client';
import { useRouter } from 'vue-router';
import type { MenuQueryDataRaw, KbMenuRaw, KbPageRaw, KBMenuItem } from '../types/kb';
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

const toggleNode = (id: string) => {
  const next = new Set(openIds.value);
  next.has(id) ? next.delete(id) : next.add(id);
  openIds.value = next;
};

const isOpen = (id: string) => openIds.value.has(id);

const navigateToPage = (pageId?: string) => {
  if (!pageId) return;
  router.push({ name: 'content', params: { id: pageId } });
};

const sorted = (kids: KBMenuItem[]) =>
  [...kids].sort((a, b) => (a.sort ?? 0) - (b.sort ?? 0));
</script>

<template>
  <div class="kb-nav h-full flex flex-col">
    <!-- Header (kept simple) -->
    <div class="kb-header flex items-center gap-3 px-4 py-3">
      <img :src="logoUrl" alt="Logo" class="h-9 w-9 object-contain" />
      <span class="text-sm font-semibold tracking-wide">Knowledge Base</span>
    </div>

    <div class="flex-1 overflow-y-auto px-2 py-3">
      <div class="flex items-center gap-2">
        <div
          v-if="loading"
          class="h-4 w-4 border-2 border-[var(--emp-blue)] border-t-transparent rounded-full animate-spin"
        ></div>
        <span v-if="error" class="text-red-600 text-xs">Error: {{ error.message }}</span>
      </div>

      <ul v-if="menuItems.length" class="kb-menu">
        <li v-for="item in sorted(menuItems)" :key="item.id">
          <div
            class="kb-menu-row"
            :class="{ open: isOpen(item.id) }"
            @click="item.children.length ? toggleNode(item.id) : navigateToPage(item.page?.id)"
          >
            <span
              v-if="item.children.length"
              class="chevron"
              :class="{ open: isOpen(item.id) }"
            >▸</span>
            <span class="label truncate">{{ item.label }}</span>
          </div>

          <transition name="kb-slide">
            <ul
              v-if="item.children.length && isOpen(item.id)"
              class="kb-submenu"
            >
              <li
                v-for="c in sorted(item.children)"
                :key="c.id"
              >
                <div
                  class="kb-menu-row child"
                  :class="{ open: isOpen(c.id) }"
                  @click="c.children.length ? toggleNode(c.id) : navigateToPage(c.page?.id)"
                >
                  <span
                    v-if="c.children.length"
                    class="chevron"
                    :class="{ open: isOpen(c.id) }"
                  >▸</span>
                  <span class="label truncate">{{ c.label }}</span>
                </div>

                <transition name="kb-slide">
                  <ul
                    v-if="c.children.length && isOpen(c.id)"
                    class="kb-submenu"
                  >
                    <li
                      v-for="g in sorted(c.children)"
                      :key="g.id"
                    >
                      <div
                        class="kb-menu-row child"
                        :class="{ open: isOpen(g.id) }"
                        @click="g.children.length ? toggleNode(g.id) : navigateToPage(g.page?.id)"
                      >
                        <span
                          v-if="g.children.length"
                          class="chevron"
                          :class="{ open: isOpen(g.id) }"
                        >▸</span>
                        <span class="label truncate">{{ g.label }}</span>
                      </div>

                      <transition name="kb-slide">
                        <ul
                          v-if="g.children.length && isOpen(g.id)"
                          class="kb-submenu"
                        >
                          <li
                            v-for="rest in sorted(g.children)"
                            :key="rest.id"
                          >
                            <div
                              class="kb-menu-row child leaf"
                              @click="navigateToPage(rest.page?.id)"
                            >
                              <span class="label truncate">{{ rest.label }}</span>
                            </div>
                          </li>
                        </ul>
                      </transition>
                    </li>
                  </ul>
                </transition>
              </li>
            </ul>
          </transition>
        </li>
      </ul>
      <div v-else-if="!loading && !error" class="text-xs text-gray-500">No items.</div>
    </div>
  </div>
</template>

<style scoped>
.kb-nav {
  background: #fff;
}

.kb-header {
  border-radius: 0 !important;
}

.kb-menu {
  list-style: none;
  margin: 0;
  padding: 0;
}
.kb-menu-row {
  display: flex;
  align-items: center;
  gap: .4rem;
  padding: .5rem .6rem;
  font-size: 13px;
  line-height: 1.1;
  color: #1f2937;
  border-radius: 4px;
  cursor: pointer;
  position: relative;
  user-select: none;
  transition: background-color .15s, color .15s;
}
.kb-menu-row:hover {
  background: color-mix(in srgb, var(--emp-blue) 12%, white);
}
.kb-menu-row.open {
  background: color-mix(in srgb, var(--emp-blue) 18%, white);
  font-weight: 600;
}
.kb-menu-row.leaf:hover {
  background: color-mix(in srgb, var(--emp-blue) 15%, white);
}

.kb-menu-row.child {
  padding-left: .55rem;
}

.chevron {
  font-size: 14px;
  line-height: 1;
  transition: transform .25s;
  display: inline-block;
  color: #4b5563;
  width: 14px;
}
.chevron.open {
  transform: rotate(90deg);
}

.label {
  flex: 1;
  min-width: 0;
}

.kb-submenu {
  margin: 2px 0 6px 0;
  padding-left: .75rem;
  border-left: 1px solid #e5e7eb;
}

.kb-slide-enter-active,
.kb-slide-leave-active {
  transition: all .22s ease;
  overflow: hidden;
}
.kb-slide-enter-from,
.kb-slide-leave-to {
  opacity: 0;
  max-height: 0;
  transform: translateY(-4px);
}
.kb-slide-enter-to,
.kb-slide-leave-from {
  opacity: 1;
  max-height: 600px;
  transform: translateY(0);
}
</style>