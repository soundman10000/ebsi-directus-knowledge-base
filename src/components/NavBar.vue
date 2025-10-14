<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import { gql, runQuery } from '../apollo/client';
import { useRouter, useRoute } from 'vue-router';
import type { MenuQueryDataRaw, KbMenuRaw, KbPageRaw, KBMenuItem } from '../types/kb';
import logoUrl from '../assets/logo.png';
import { sortItems } from 'utilities';

const NESTING_DEPTH = 5;
const ROOT_NODE = 'ROOT';

const MENU_FRAGMENT = gql`
  fragment MenuBaseFields on kb_menu {
    id
    code
    sort
    label
    page { id code }
  }
`;

const buildMenuSelection = (lvl: number): string =>
  lvl <= 0
    ? '...MenuBaseFields'
    : `...MenuBaseFields
  menu { ${buildMenuSelection(lvl - 1)} }`;

const buildMenuQuery = (lvl: number) => gql`
  ${MENU_FRAGMENT}
  query Menu($root: String!) {
    kb_menu(filter: { code: { _eq: $root } }) {
      ${buildMenuSelection(lvl)}
    }
  }
`;

interface MenuVars { root: string }
const menuQueryDoc = buildMenuQuery(NESTING_DEPTH);
const variables: MenuVars = { root: ROOT_NODE };

const mapPage = (raw: KbPageRaw | null) => raw ? { id: raw.id, code: raw.code } : undefined;

type ExtMenuItem = KBMenuItem & { isOpen: boolean; children: ExtMenuItem[] };

const mapMenuItem = (raw: KbMenuRaw): ExtMenuItem => {
  const children = (raw.menu || []).map(m => mapMenuItem(m));
  return {
    id: raw.id,
    code: raw.code,
    sort: raw.sort ?? 0,
    label: raw.label ?? '',
    page: mapPage(raw.page),
    children: sortItems(children),
    isOpen: false
  };
};

const mapMenuQueryData = (data: MenuQueryDataRaw): ExtMenuItem[] =>
  sortItems((data.kb_menu || []).map(m => mapMenuItem(m)));

const menuItems = ref<ExtMenuItem[]>([]);

const loading = ref(true);
const error = ref<Error | null>(null);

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
const route = useRoute();

const toggleNode = (item: ExtMenuItem) => {
  item.isOpen = !item.isOpen;
};

const navigateToPage = (pageId?: string) => {
  if (pageId) router.push({ name: 'content', params: { id: pageId } });
};

const activate = (item: ExtMenuItem) => {
  if (item.children.length) toggleNode(item);
  else navigateToPage(item.page?.id);
};

const activePageId = computed(() =>
  route.name === 'content' ? (route.params.id as string | undefined) : undefined
);
const isActive = (item: ExtMenuItem) => item.page?.id === activePageId.value;

const headerRef = ref<HTMLElement | null>(null);
const hideHeaderText = ref(false);

onMounted(() => {
  const ro = new ResizeObserver(entries => {
    const w = entries[0].contentRect.width;
    hideHeaderText.value = w < 175;
  });
  if (headerRef.value) ro.observe(headerRef.value);
});
</script>

<template>
  <div class="kb-nav h-full flex flex-col">
    <div class="kb-header" ref="headerRef" :class="{ collapsed: hideHeaderText }">
      <img :src="logoUrl" alt="Knowledge Base Logo" class="logo" />
      <div class="info" v-if="!hideHeaderText">
        <div class="title">Knowledge Base</div>
      </div>
    </div>

    <div class="flex-1 overflow-y-auto px-2 py-3">
      <div class="flex items-center gap-2">
        <div
          v-if="loading"
          class="h-4 w-4 border-2 border-[var(--emp-blue)] border-t-transparent rounded-full animate-spin"
        ></div>
        <span v-if="error" class="text-red-600 text-xs">Error: {{ error.message }}</span>
      </div>

      <ul
        v-if="menuItems.length"
        class="kb-menu"
        role="tree"
        aria-label="Knowledge Base Navigation"
      >
        <li v-for="item in menuItems" :key="item.id" role="none">
          <div
            class="kb-menu-row"
            :class="{ open: item.isOpen, active: isActive(item) }"
            role="treeitem"
            :aria-current="isActive(item) ? 'page' : undefined"
            :aria-expanded="item.children.length ? item.isOpen : undefined"
            :title="item.label"
            tabindex="0"
            @click="activate(item)"
          >
            <span v-if="item.children.length" class="chevron" :class="{ open: item.isOpen }">▸</span>
            <span class="label truncate">{{ item.label }}</span>
          </div>

          <transition name="kb-slide">
            <ul v-if="item.children.length && item.isOpen" class="kb-submenu" role="group">
              <li v-for="c in item.children" :key="c.id" role="none">
                <div
                  class="kb-menu-row child"
                  :class="{ open: c.isOpen, active: isActive(c) }"
                  role="treeitem"
                  :aria-current="isActive(c) ? 'page' : undefined"
                  :aria-expanded="c.children.length ? c.isOpen : undefined"
                  :title="c.label"
                  tabindex="0"
                  @click="activate(c)"
                >
                  <span v-if="c.children.length" class="chevron" :class="{ open: c.isOpen }">▸</span>
                  <span class="label truncate">{{ c.label }}</span>
                </div>

                <transition name="kb-slide">
                  <ul v-if="c.children.length && c.isOpen" class="kb-submenu" role="group">
                    <li v-for="g in c.children" :key="g.id" role="none">
                      <div
                        class="kb-menu-row child"
                        :class="{ open: g.isOpen, active: isActive(g) }"
                        role="treeitem"
                        :aria-current="isActive(g) ? 'page' : undefined"
                        :aria-expanded="g.children.length ? g.isOpen : undefined"
                        :title="g.label"
                        tabindex="0"
                        @click="activate(g)"
                      >
                        <span v-if="g.children.length" class="chevron" :class="{ open: g.isOpen }">▸</span>
                        <span class="label truncate">{{ g.label }}</span>
                      </div>

                      <transition name="kb-slide">
                        <ul v-if="g.children.length && g.isOpen" class="kb-submenu" role="group">
                          <li v-for="rest in g.children" :key="rest.id" role="none">
                            <div
                              class="kb-menu-row child leaf"
                              :class="{ active: isActive(rest) }"
                              role="treeitem"
                              :aria-current="isActive(rest) ? 'page' : undefined"
                              :title="rest.label"
                              tabindex="0"
                              @click="activate(rest)"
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
  background: linear-gradient(60deg, var(--emp-blue) 0%, var(--emp-blue-100) 100%);
  padding: .65rem .7rem;
  display: flex;
  align-items: center;
  gap: .85rem;
  color: #fff;
  border-radius: 0;
  box-shadow: 0 2px 4px rgba(30, 41, 59, .18);
}

.kb-header.collapsed {
  justify-content: center;
}

.kb-header.collapsed .logo {
  margin: 0;
}

.kb-header .logo {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  object-fit: cover;
  box-shadow: 0 4px 8px -2px rgba(0,0,0,.35);
  background: rgba(255,255,255,.15);
  padding: 4px;
  backdrop-filter: blur(4px);
}

.kb-header .info {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.kb-header .title {
  font-size: 15px;
  font-weight: 600;
  letter-spacing: .5px;
  line-height: 1.1;
  text-shadow: 0 1px 2px rgba(0,0,0,.35);
  white-space: nowrap;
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
  padding: .3rem .375rem;
  font-size: 13px;
  line-height: 24px;
  color: #1f2937;
  border-radius: 4px;
  cursor: pointer;
  position: relative;
  user-select: none;
  transition: background-color .18s, color .18s, font-weight .25s;
  outline: none;
}
.kb-menu-row:focus-visible {
  box-shadow: 0 0 0 2px color-mix(in srgb, var(--emp-blue) 65%, white);
}

.kb-menu-row:hover {
  background: color-mix(in srgb, var(--emp-blue) 10%, white);
}

.kb-menu-row.active {
  background: color-mix(in srgb, var(--emp-blue) 16%, white);
  font-weight: 600;
}

.kb-menu-row.leaf:hover {
  background: color-mix(in srgb, var(--emp-blue) 13%, white);
}

.kb-menu-row.child {
  padding-left: .55rem;
}

.chevron {
  font-size: 18px;
  width: 18px;
  line-height: 1;
  font-weight: 600;
  transition: transform .25s, color .15s;
  display: inline-block;
  color: #374151;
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
  border-left: 1px solid color-mix(in srgb, var(--emp-blue) 25%, #e5e7eb);
}

.kb-menu > li + li .kb-menu-row,
.kb-submenu > li + li .kb-menu-row {
  margin-top: 2px;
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

@media (prefers-reduced-motion: reduce) {
  .kb-menu-row,
  .kb-menu-row::before,
  .kb-slide-enter-active,
  .kb-slide-leave-active {
    transition: none !important;
  }
}
</style>