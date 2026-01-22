import { useState, useEffect } from 'react'
import { loadTasks, saveTasks, createTask } from '../utils/taskhelpers.ts'
import { Task } from '../types'

interface UseTasksReturn {
  tasks: Task[]
  addTask: (text: string) => void
  toggleTask: (id: string) => void
  deleteTask: (id: string) => void
}

export function useTasks(): UseTasksReturn {
  const [tasks, setTasks] = useState<Task[]>(() => loadTasks())

  useEffect(() => {
    saveTasks(tasks)
  }, [tasks])

  const addTask = (text: string) => {
    const newTask = createTask(text)
    setTasks(prevTasks => [...prevTasks, newTask])
  }

  const toggleTask = (id: string) => {
    setTasks(prevTasks =>
      prevTasks.map(task =>
        task.id === id ? { ...task, completed: !task.completed } : task
      )
    )
  }

  const deleteTask = (id: string) => {
    setTasks(prevTasks => prevTasks.filter(task => task.id !== id))
  }

  return {
    tasks,
    addTask,
    toggleTask,
    deleteTask
  }
}