<script setup lang="ts">
import { ref } from 'vue';
import RightDrawer from '../components/RightDrawer.vue';

const drawerOpen = ref(false);
const drawerWidth = 360;
</script>

<template>
  <div class="h-full flex flex-col">
    <div class="flex-1 overflow-auto">
      <slot />
    </div>

    <RightDrawer v-model="drawerOpen" :width="drawerWidth">
      <template #title>Audience</template>
      <template #header>
        <h2 class="text-sm font-semibold text-gray-700 truncate">Audience</h2>
      </template>
      <template #content>
        <!-- Audience management content goes here later -->
      </template>
    </RightDrawer>
  </div>
</template>
