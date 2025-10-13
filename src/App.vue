<script setup lang="ts">
import NavBar from './components/NavBar.vue'
import RightDrawer from './components/RightDrawer.vue'
import { ref, onBeforeUnmount, computed } from 'vue'
import { RouterView } from 'vue-router'

const sidebarWidth = ref(250)
const isResizing = ref(false)
const minWidth = 160
const maxWidth = 600

const onMouseMove = (e: MouseEvent) => {
  if (!isResizing.value) return
  const newWidth = Math.min(maxWidth, Math.max(minWidth, e.clientX))
  sidebarWidth.value = newWidth
}

const stopResize = () => {
  if (!isResizing.value) return
  isResizing.value = false
  window.removeEventListener('mousemove', onMouseMove)
  window.removeEventListener('mouseup', stopResize)
  document.body.classList.remove('select-none', 'cursor-col-resize')
}

const startResize = (e: MouseEvent) => {
  e.preventDefault()
  isResizing.value = true
  window.addEventListener('mousemove', onMouseMove)
  window.addEventListener('mouseup', stopResize)
  document.body.classList.add('select-none', 'cursor-col-resize')
}

onBeforeUnmount(() => stopResize())

const drawerWidth = 360
const drawerOpen = ref(false)
const mainContentStyle = computed(() => ({
  marginRight: drawerOpen.value ? drawerWidth + 'px' : '0',
  transition: 'margin-right 0.28s cubic-bezier(.4,0,.2,1)'
}))
</script>

<template>
  <div class="flex flex-row h-screen overflow-hidden">
    <aside
      class="h-full bg-gray-100 border-r border-gray-100 flex flex-col flex-shrink-0"
      :style="{ width: sidebarWidth + 'px' }"
    >
      <div class="flex-1 overflow-y-auto p-4 text-sm text-gray-600">
        <NavBar />
      </div>
    </aside>

    <div
      class="w-px bg-gray-200 hover:bg-gray-300 active:bg-gray-400 cursor-col-resize transition-colors"
      @mousedown="startResize"
      role="separator"
      aria-orientation="vertical"
      :aria-valuenow="sidebarWidth"
      :aria-valuemin="minWidth"
      :aria-valuemax="maxWidth"
      title="Drag to resize"
    ></div>

    <div class="flex-1 bg-white overflow-y-auto px-6 py-2 main-content" :style="mainContentStyle">
      <RouterView />
    </div>

    <RightDrawer v-model="drawerOpen" :width="drawerWidth">
      <template #title>Audience</template>
      <!-- Optional: content slot (leave empty or populate later) -->
      <template #content></template>
    </RightDrawer>
  </div>
</template>

<style scoped>
div[role="separator"] {
  position: relative;
}
div[role="separator"]::after {
  content: "";
  position: absolute;
  inset: 0;
  transform: translateX(-2px);
  width: 5px;
}
</style>