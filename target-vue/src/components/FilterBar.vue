<template>
  <div class="filter-bar">
    <button
      v-for="filter in filters"
      :key="filter.value"
      :class="{ active: currentFilter === filter.value }"
      @click="emit('filterChange', filter.value)"
    >
      {{ filter.label }}
    </button>
  </div>
</template>

<script setup lang="ts">
import type { FilterType } from '../types'

const props = defineProps<{
  currentFilter: FilterType
}>()

const emit = defineEmits<{
  filterChange: [filter: FilterType]
}>()

const filters: { value: FilterType; label: string }[] = [
  { value: 'all', label: 'Alle' },
  { value: 'active', label: 'Actief' },
  { value: 'completed', label: 'Voltooid' }
]
</script>
