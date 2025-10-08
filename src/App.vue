<script setup lang="ts">
import NavBar from './components/NavBar.vue'
</script>

<template>
  <div class="flex flex-row min-h-screen">
    <aside class="w-[250px] h-screen bg-gray-100 border-r border-gray-200 flex flex-col">
      <div class="flex-1 overflow-y-auto p-4 text-sm text-gray-600">
        <NavBar />
      </div>
    </aside>
    <div class="flex-1 bg-white p-6">
      <h1 class="app-title mb-4">Main Area</h1>
      <p class="text-gray-700">This is the main content column.</p>
    </div>
  </div>
</template>