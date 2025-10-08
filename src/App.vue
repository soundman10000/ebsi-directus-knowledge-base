<script setup lang="ts">
import NavBar from './components/NavBar.vue'
import { ref, onBeforeUnmount } from 'vue'

const sidebarWidth = ref(250)
const isResizing = ref(false)
const minWidth = 160
const maxWidth = 600

function onMouseMove(e: MouseEvent) {
  if (!isResizing.value) return
  const newWidth = Math.min(maxWidth, Math.max(minWidth, e.clientX))
  sidebarWidth.value = newWidth
}

function stopResize() {
  if (!isResizing.value) return
  isResizing.value = false
  window.removeEventListener('mousemove', onMouseMove)
  window.removeEventListener('mouseup', stopResize)
  document.body.classList.remove('select-none', 'cursor-col-resize')
}

function startResize(e: MouseEvent) {
  e.preventDefault()
  isResizing.value = true
  window.addEventListener('mousemove', onMouseMove)
  window.addEventListener('mouseup', stopResize)
  document.body.classList.add('select-none', 'cursor-col-resize')
}

onBeforeUnmount(() => stopResize())
</script>

<template>
  <div class="flex flex-row min-h-screen">
    <aside
      class="h-screen bg-gray-100 border-r border-gray-100 flex flex-col flex-shrink-0"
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

    <div class="flex-1 bg-white p-6">
      <h1 class="app-title mb-4">Main Area</h1>
      <p class="text-gray-700">This is the main content column.</p>
    </div>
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