import { ref, watch } from 'vue'
import { loadTasks, saveTasks, createTask } from '../utils/taskHelpers'
import type { Task } from '../types'

export function useTasks() {
  // Initialize with loaded tasks
  const tasks = ref<Task[]>(loadTasks())

  // Persist to localStorage whenever tasks change
  watch(tasks, (newTasks) => {
    saveTasks(newTasks)
  }, { deep: true })

  const addTask = (text: string) => {
    const newTask = createTask(text)
    tasks.value = [...tasks.value, newTask]
  }

  const toggleTask = (id: string) => {
    tasks.value = tasks.value.map(task =>
      task.id === id ? { ...task, completed: !task.completed } : task
    )
  }

  const deleteTask = (id: string) => {
    tasks.value = tasks.value.filter(task => task.id !== id)
  }

  return {
    tasks,        // Return ref - Vue unwraps in templates
    addTask,
    toggleTask,
    deleteTask
  }
}
