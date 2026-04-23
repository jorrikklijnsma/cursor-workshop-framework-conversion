<template>
  <li :class="['task-item', { completed: task.completed }]">
    <input
      type="checkbox"
      :checked="task.completed"
      @change="emit('toggle')"
    />
    <span>{{ task.text }}</span>
    <button @click="emit('delete')">Verwijder</button>
  </li>
</template>

<script setup lang="ts">
import type { Task } from '../types'

const props = defineProps<{
  task: Task
}>()

const emit = defineEmits<{
  toggle: []
  delete: []
}>()
</script>
