<template>
  <div v-if="tasks.length === 0" class="empty-state">
    <p>Geen taken gevonden</p>
    <span>✨</span>
  </div>
  <ul v-else class="task-list">
    <TaskItem
      v-for="task in tasks"
      :key="task.id"
      :task="task"
      @toggle="onToggleTask(task.id)"
      @delete="onDeleteTask(task.id)"
    />
  </ul>
</template>

<script setup lang="ts">
import TaskItem from './TaskItem.vue'
import type { Task } from '../types'

const props = defineProps<{
  tasks: Task[]
  onToggleTask: (id: string) => void
  onDeleteTask: (id: string) => void
}>()
</script>
