import { Task } from '../types'

const STORAGE_KEY = 'react-todo-tasks'

export function loadTasks(): Task[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    return saved ? JSON.parse(saved) : []
  } catch (error) {
    console.error('Failed to load tasks:', error)
    return []
  }
}

export function saveTasks(tasks: Task[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks))
  } catch (error) {
    console.error('Failed to save tasks:', error)
  }
}

export function createTask(text: string): Task {
  return {
    id: Date.now().toString(),
    text,
    completed: false,
    createdAt: new Date().toISOString()
  }
}