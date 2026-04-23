<template>
  <form class="task-form" @submit.prevent="handleSubmit">
    <input
      type="text"
      v-model="inputValue"
      placeholder="Wat moet je doen?"
      autofocus
    />
    <button type="submit">Toevoegen</button>
  </form>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const emit = defineEmits<{
  addTask: [text: string]
}>()

const inputValue = ref('')

const handleSubmit = () => {
  if (inputValue.value.trim()) {
    emit('addTask', inputValue.value.trim())
    inputValue.value = ''
  }
}
</script>
