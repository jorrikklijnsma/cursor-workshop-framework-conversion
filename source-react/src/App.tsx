import { useState } from 'react'
import TaskForm from './components/TaskForm'
import TaskList from './components/TaskList'
import FilterBar from './components/FilterBar'
import { useTasks } from './hooks/useTasks'
import { FilterType } from './types'

function App() {
  const { tasks, addTask, toggleTask, deleteTask } = useTasks()
  const [filter, setFilter] = useState<FilterType>('all')

  const filteredTasks = tasks.filter(task => {
    if (filter === 'active') return !task.completed
    if (filter === 'completed') return task.completed
    return true
  })

  const stats = {
    total: tasks.length,
    active: tasks.filter(t => !t.completed).length,
    completed: tasks.filter(t => t.completed).length
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>📝 Todo App</h1>
        <p>React + TypeScript versie - Klaar voor conversie!</p>
      </header>
      
      <div className="app-content">
        <TaskForm onAddTask={addTask} />
        <FilterBar 
          currentFilter={filter} 
          onFilterChange={setFilter} 
        />
        <TaskList 
          tasks={filteredTasks}
          onToggleTask={toggleTask}
          onDeleteTask={deleteTask}
        />
        
        <div className="task-stats">
          {stats.total} totaal • {stats.active} actief • {stats.completed} voltooid
        </div>
      </div>
    </div>
  )
}

export default App