<template>
  <div class="app">
    <header class="app-header">
      <h1>📝 Todo App</h1>
      <p>Vue 3 + TypeScript versie - Geconverteerd!</p>
    </header>
    
    <div class="app-content">
      <TaskForm @add-task="addTask" />
      <FilterBar 
        :current-filter="filter" 
        @filter-change="setFilter" 
      />
      <TaskList 
        :tasks="filteredTasks"
        @toggle-task="toggleTask"
        @delete-task="deleteTask"
      />
      
      <div class="task-stats">
        {{ stats.total }} totaal • {{ stats.active }} actief • {{ stats.completed }} voltooid
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import TaskForm from './components/TaskForm.vue'
import TaskList from './components/TaskList.vue'
import FilterBar from './components/FilterBar.vue'
import { useTasks } from './composables/useTasks'
import type { FilterType } from './types'

const { tasks, addTask, toggleTask, deleteTask } = useTasks()
const filter = ref<FilterType>('all')

const filteredTasks = computed(() => {
  if (filter.value === 'active') return tasks.value.filter(t => !t.completed)
  if (filter.value === 'completed') return tasks.value.filter(t => t.completed)
  return tasks.value
})

const stats = computed(() => ({
  total: tasks.value.length,
  active: tasks.value.filter(t => !t.completed).length,
  completed: tasks.value.filter(t => t.completed).length
}))

const setFilter = (newFilter: FilterType) => {
  filter.value = newFilter
}
</script>
