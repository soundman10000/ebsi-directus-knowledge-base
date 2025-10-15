<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue';
import { gql, runQuery } from '../../apollo/client';
import { Calendar } from 'v-calendar';
import 'v-calendar/style.css';

interface KbDateRange {
  id: string;
  from_date: string | null;
  to_date: string | null;
  code: string | null;
}
interface QueryData {
  kb_date_range_by_id: KbDateRange | null;
}

const props = defineProps<{ id: string }>();

const loading = ref(true);
const error = ref<Error | null>(null);
const record = ref<KbDateRange | null>(null);

const QUERY = gql`
  query KbDateRange($id: ID!) {
    kb_date_range_by_id(id: $id) {
      id
      from_date
      to_date
      code
    }
  }
`;

const fromDate = computed(() =>
  record.value?.from_date ? new Date(record.value.from_date) : null
);
const toDate = computed(() =>
  record.value?.to_date ? new Date(record.value.to_date) : null
);

const attrs = computed(() => {
  if (!fromDate.value || !toDate.value) return [];
  return [{
    key: 'range',
    dates: { start: fromDate.value, end: toDate.value },
    highlight: {
      start: { class: 'kb-dr-start' },
      end: { class: 'kb-dr-end' },
      base: { class: 'kb-dr-base' }
    },
    order: 10
  }];
});

const monthSpan = computed(() => {
  if (!fromDate.value || !toDate.value) return 1;
  return Math.min(
    24,
    (toDate.value.getFullYear() - fromDate.value.getFullYear()) * 12 +
      (toDate.value.getMonth() - fromDate.value.getMonth()) + 1
  );
});

const initialPage = computed(() =>
  fromDate.value
    ? { month: fromDate.value.getMonth() + 1, year: fromDate.value.getFullYear() }
    : undefined
);

const fetchData = async () => {
  loading.value = true;
  error.value = null;
  try {
    const { data } = await runQuery<QueryData, { id: string }>(QUERY, { id: props.id });
    record.value = data.kb_date_range_by_id;
  } catch (e: any) {
    error.value = e instanceof Error ? e : new Error(String(e));
  } finally {
    loading.value = false;
  }
};

onMounted(fetchData);
watch(() => props.id, () => fetchData());
</script>

<template>
  <div class="kb-date-range-block">
    <div v-if="loading" class="loading text-xs text-gray-500">Loading date range…</div>
    <div v-else-if="error" class="error text-xs text-red-600">Failed to load date range.</div>
    <div v-else-if="!fromDate || !toDate" class="text-xs text-gray-500">
      Incomplete date range.
    </div>
    <div
      v-else
      class="calendar-wrapper"
      :class="{ 'many-months': monthSpan > 3 }"
    >
      <Calendar
        :attributes="attrs"
        :min-date="fromDate"
        :max-date="toDate"
        :columns="monthSpan"
        :initial-page="initialPage"
        :transition="false"
        :show-weeknumbers="false"
        class="kb-dr-calendar"
      />
    </div>
  </div>
</template>

<style scoped>
.kb-date-range-block {
  border: none;
  padding: 0;
  border-radius: 8px;
  background: #fff;
}

.loading {
  padding: .25rem 0;
}

.calendar-wrapper {
  display: block;
  max-width: 100%;
}
.calendar-wrapper.many-months {
  overflow-x: auto;
  padding-bottom: .4rem;
  -webkit-overflow-scrolling: touch;
}

.kb-dr-calendar :deep(.vc-pane) {
  width: 270px;
  min-width: 270px;
  border: 1px solid #e5e7eb;
  border-radius: 10px;
  background: #fff;
  padding: 4px 6px 8px;
  margin-right: 14px;
  box-sizing: border-box;
}
.kb-dr-calendar :deep(.vc-pane:last-child) { margin-right: 0; }

.kb-dr-calendar :deep(.vc-container) {
  display: flex;
  align-items: flex-start;
}

.kb-dr-calendar {
  font-size: 12px;
}

.kb-dr-base {
  background: color-mix(in srgb, var(--emp-blue) 20%, white) !important;
  color: #111827 !important;
}

.kb-dr-start,
.kb-dr-end {
  background: var(--emp-blue) !important;
  color: #fff !important;
  box-shadow: 0 0 0 1px var(--emp-blue);
  font-weight: 600;
  border-radius: 6px !important;
}

.kb-dr-base:not(.kb-dr-start):not(.kb-dr-end) { border-radius: 0 !important; }

.kb-dr-calendar :deep(.kb-dr-base .vc-day-content) {
  background: color-mix(in srgb, var(--emp-blue) 20%, white);
  color: #111827;
}

.kb-dr-calendar :deep(.kb-dr-start .vc-day-content),
.kb-dr-calendar :deep(.kb-dr-end .vc-day-content) {
  background: var(--emp-blue);
  color: #fff;
  font-weight: 600;
  box-shadow: 0 0 0 1px var(--emp-blue);
  border-radius: 6px;
}

.kb-dr-calendar :deep(.vc-day:not(.is-disabled) .vc-day-content:hover) {
  outline: 1px solid color-mix(in srgb, var(--emp-blue) 55%, white);
}

</style>
