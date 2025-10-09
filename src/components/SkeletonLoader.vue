<script setup lang="ts">
const props = withDefaults(defineProps<{
  lines?: number;
  lineHeight?: string;
  gap?: string;
  rounded?: string;
}>(), {
  lines: 3,
  lineHeight: '1.50rem',
  gap: '0.55rem',
  rounded: '4px'
});
</script>

<template>
  <div class="skeleton-wrapper" :style="{ rowGap: props.gap }" aria-busy="true" aria-live="polite">
    <div
      v-for="n in props.lines"
      :key="n"
      class="skeleton-line"
      :style="{
        height: lineHeight,
        borderRadius: rounded,
        width: n === props.lines && props.lines > 1 ? '70%' : '100%'
      }"
    />
  </div>
</template>

<style scoped>
.skeleton-wrapper {
  display: flex;
  flex-direction: column;
}
.skeleton-line {
  position: relative;
  overflow: hidden;
  background: #e5e7eb;
}
.skeleton-line::after {
  content: "";
  position: absolute;
  inset: 0;
  background: linear-gradient(90deg,
    rgba(229,231,235,0) 0%,
    rgba(255,255,255,0.65) 45%,
    rgba(229,231,235,0) 90%);
  animation: shimmer 1.25s ease-in-out infinite;
  transform: translateX(-100%);
}
@keyframes shimmer {
  100% {
    transform: translateX(100%);
  }
}
</style>
