# React to Vue 3 Translation Mapping

This document provides a comprehensive mapping of React + TypeScript patterns to Vue 3 + TypeScript patterns for the Todo application conversion.

---

## Table of Contents

1. [Overview](#overview)
2. [Type Definitions](#type-definitions)
3. [Component Patterns](#component-patterns)
4. [State Management](#state-management)
5. [Event Handling](#event-handling)
6. [Custom Hooks → Composables](#custom-hooks--composables)
7. [Component-by-Component Translation](#component-by-component-translation)
8. [Conversion Blueprint](#conversion-blueprint)

---

## Overview

### Key Translation Principles

1. **React Hooks → Vue Composition API**: React's `useState`, `useEffect`, and custom hooks translate to Vue's `ref()`, `reactive()`, `watch()`, and composables.
2. **Props → Props**: React prop interfaces become Vue `defineProps<T>()` with the same TypeScript types.
3. **Event Handlers → Emits**: React callback props become Vue `defineEmits<T>()` for type-safe events.
4. **JSX → Templates**: React JSX syntax translates to Vue template syntax with directives.
5. **Controlled Components → v-model**: React controlled inputs use Vue's `v-model` for two-way binding.

---

## Type Definitions

### ✅ Reusable As-Is

**React (`types.ts`):**
```typescript
export interface Task {
  id: string
  text: string
  completed: boolean
  createdAt: string
}

export type FilterType = 'all' | 'active' | 'completed'
```

**Vue 3 (`types.ts`):**
```typescript
// IDENTICAL - No changes needed
export interface Task {
  id: string
  text: string
  completed: boolean
  createdAt: string
}

export type FilterType = 'all' | 'active' | 'completed'
```

**Why:** TypeScript types are framework-agnostic. These can be copied directly.

---

## Component Patterns

### Pattern 1: Props Interface → defineProps

**React:**
```typescript
interface TaskFormProps {
  onAddTask: (text: string) => void
}

function TaskForm({ onAddTask }: TaskFormProps) {
  // ...
}
```

**Vue 3:**
```typescript
// Option 1: Using defineProps with interface
interface TaskFormProps {
  onAddTask: (text: string) => void
}

const props = defineProps<TaskFormProps>()

// Option 2: Using defineProps with inline type (recommended for callbacks)
const props = defineProps<{
  onAddTask: (text: string) => void
}>()
```

**Why:** Vue 3's `<script setup>` uses `defineProps<T>()` for type-safe props. For callback props, we can use them directly or convert to emits (see Event Handling section).

---

### Pattern 2: useState → ref

**React:**
```typescript
const [inputValue, setInputValue] = useState('')
const [filter, setFilter] = useState<FilterType>('all')
```

**Vue 3:**
```typescript
const inputValue = ref('')
const filter = ref<FilterType>('all')

// Usage:
inputValue.value = 'new value'  // Note: .value is required
filter.value = 'active'
```

**Why:** Vue's `ref()` creates reactive references. Access/modify via `.value` in script, but Vue automatically unwraps in templates.

---

### Pattern 3: useEffect → watch / watchEffect

**React:**
```typescript
useEffect(() => {
  saveTasks(tasks)
}, [tasks])
```

**Vue 3:**
```typescript
// Option 1: watch (explicit dependency)
watch(tasks, (newTasks) => {
  saveTasks(newTasks)
})

// Option 2: watchEffect (automatic dependency tracking)
watchEffect(() => {
  saveTasks(tasks.value)
})
```

**Why:** `watch()` is equivalent to `useEffect` with dependencies. `watchEffect()` automatically tracks reactive dependencies (like React's effect without dependency array).

---

### Pattern 4: Computed Values

**React:**
```typescript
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
```

**Vue 3:**
```typescript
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
```

**Why:** Vue's `computed()` creates cached, reactive derived values that only recompute when dependencies change. More efficient than recalculating on every render.

---

## State Management

### Pattern: Custom Hook → Composable

**React (`useTasks.ts`):**
```typescript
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

  return { tasks, addTask, toggleTask, deleteTask }
}
```

**Vue 3 (`composables/useTasks.ts`):**
```typescript
export function useTasks() {
  const tasks = ref<Task[]>(loadTasks())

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
    tasks,
    addTask,
    toggleTask,
    deleteTask
  }
}
```

**Why:** 
- Vue composables follow the same pattern as React hooks but use `ref()` for reactivity
- `watch()` with `{ deep: true }` ensures nested array changes trigger persistence
- State updates use `.value` to modify the reactive reference
- Return the `ref` directly (Vue automatically unwraps in templates)

---

## Event Handling

### Pattern 1: Callback Props → Emits

**React:**
```typescript
interface TaskFormProps {
  onAddTask: (text: string) => void
}

function TaskForm({ onAddTask }: TaskFormProps) {
  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    onAddTask(inputValue.trim())
  }
}
```

**Vue 3 (Option 1 - Using Emits):**
```typescript
// Component definition
const emit = defineEmits<{
  addTask: [text: string]
}>()

const handleSubmit = () => {
  if (inputValue.value.trim()) {
    emit('addTask', inputValue.value.trim())
    inputValue.value = ''
  }
}
```

```vue
<!-- Template -->
<form @submit.prevent="handleSubmit">
  <!-- ... -->
</form>
```

**Vue 3 (Option 2 - Using Callback Props):**
```typescript
// Keep callback prop pattern (simpler for this use case)
const props = defineProps<{
  onAddTask: (text: string) => void
}>()

const handleSubmit = () => {
  if (inputValue.value.trim()) {
    props.onAddTask(inputValue.value.trim())
    inputValue.value = ''
  }
}
```

**Why:** 
- **Option 1 (Emits)**: More idiomatic Vue - follows Vue's event system pattern
- **Option 2 (Callbacks)**: Simpler migration, preserves React pattern. Both are valid.

**Recommendation:** Use **emits** for better Vue idiomaticity, but callbacks work fine for simple cases.

---

### Pattern 2: onClick → @click

**React:**
```typescript
<button onClick={() => onFilterChange(filter.value)}>
  {filter.label}
</button>
```

**Vue 3:**
```vue
<button @click="onFilterChange(filter.value)">
  {{ filter.label }}
</button>
```

**Why:** Vue uses `@click` (shorthand for `v-on:click`) for event handlers. Template expressions use `{{ }}` for interpolation.

---

### Pattern 3: onChange → @change or v-model

**React:**
```typescript
<input
  value={inputValue}
  onChange={(e) => setInputValue(e.target.value)}
/>
```

**Vue 3:**
```vue
<!-- Option 1: v-model (recommended for two-way binding) -->
<input v-model="inputValue" />

<!-- Option 2: Manual binding -->
<input
  :value="inputValue"
  @input="inputValue = $event.target.value"
/>
```

**Why:** `v-model` is Vue's idiomatic way to create two-way data binding. It's equivalent to React's controlled component pattern but more concise.

---

### Pattern 4: Checkbox onChange

**React:**
```typescript
<input
  type="checkbox"
  checked={task.completed}
  onChange={onToggle}
/>
```

**Vue 3:**
```vue
<!-- Option 1: v-model (if you want two-way binding) -->
<input
  type="checkbox"
  v-model="task.completed"
  @change="onToggle"
/>

<!-- Option 2: Controlled (recommended - matches React pattern) -->
<input
  type="checkbox"
  :checked="task.completed"
  @change="onToggle"
/>
```

**Why:** For controlled checkboxes that don't directly modify the task object, use `:checked` + `@change`. If the component owns the task state, `v-model` is simpler.

---

## Custom Hooks → Composables

### Complete Translation: useTasks Hook

**React (`hooks/useTasks.ts`):**
```typescript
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

  return { tasks, addTask, toggleTask, deleteTask }
}
```

**Vue 3 (`composables/useTasks.ts`):**
```typescript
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
```

**Key Differences:**
1. `useState(() => loadTasks())` → `ref(loadTasks())` - Lazy initialization works the same
2. `useEffect([tasks])` → `watch(tasks, ...)` - Explicit dependency tracking
3. `setTasks(prev => [...])` → `tasks.value = [...]` - Direct assignment with `.value`
4. Return `ref` directly - Vue automatically unwraps in templates (no `.value` needed)

---

## Component-by-Component Translation

### 1. App Component

**React (`App.tsx`):**
```typescript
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
```

**Vue 3 (`App.vue`):**
```vue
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
```

**Key Translations:**
- `className` → `class` (Vue uses standard HTML `class`)
- `{expression}` → `{{ expression }}` (Vue template interpolation)
- `useState` → `ref()`
- Manual filtering → `computed()` for reactive derived values
- Props: `currentFilter` → `:current-filter` (kebab-case in templates)
- Events: `onFilterChange` → `@filter-change` (kebab-case, emit-based)

---

### 2. TaskForm Component

**React (`TaskForm.tsx`):**
```typescript
import { useState, FormEvent } from 'react'

interface TaskFormProps {
  onAddTask: (text: string) => void
}

function TaskForm({ onAddTask }: TaskFormProps) {
  const [inputValue, setInputValue] = useState('')

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (inputValue.trim()) {
      onAddTask(inputValue.trim())
      setInputValue('')
    }
  }

  return (
    <form className="task-form" onSubmit={handleSubmit}>
      <input
        type="text"
        value={inputValue}
        onChange={(e) => setInputValue(e.target.value)}
        placeholder="Wat moet je doen?"
        autoFocus
      />
      <button type="submit">Toevoegen</button>
    </form>
  )
}
```

**Vue 3 (`TaskForm.vue`):**
```vue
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
```

**Key Translations:**
- `onSubmit={handleSubmit}` → `@submit.prevent="handleSubmit"` (`.prevent` = `e.preventDefault()`)
- `value={inputValue} onChange={...}` → `v-model="inputValue"` (two-way binding)
- `autoFocus` → `autofocus` (HTML attribute, lowercase)
- `onAddTask` callback → `emit('addTask', ...)` (Vue event system)

---

### 3. FilterBar Component

**React (`FilterBar.tsx`):**
```typescript
import { FilterType } from '../types'

interface FilterBarProps {
  currentFilter: FilterType
  onFilterChange: (filter: FilterType) => void
}

function FilterBar({ currentFilter, onFilterChange }: FilterBarProps) {
  const filters: { value: FilterType; label: string }[] = [
    { value: 'all', label: 'Alle' },
    { value: 'active', label: 'Actief' },
    { value: 'completed', label: 'Voltooid' }
  ]

  return (
    <div className="filter-bar">
      {filters.map(filter => (
        <button
          key={filter.value}
          className={currentFilter === filter.value ? 'active' : ''}
          onClick={() => onFilterChange(filter.value)}
        >
          {filter.label}
        </button>
      ))}
    </div>
  )
}
```

**Vue 3 (`FilterBar.vue`):**
```vue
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
```

**Key Translations:**
- `{filters.map(...)}` → `v-for="filter in filters"`
- `key={filter.value}` → `:key="filter.value"`
- `className={condition ? 'active' : ''}` → `:class="{ active: condition }"`
- `onClick={() => ...}` → `@click="emit('filterChange', ...)"`

---

### 4. TaskList Component

**React (`TaskList.tsx`):**
```typescript
import TaskItem from './TaskItem'
import { Task } from '../types'

interface TaskListProps {
  tasks: Task[]
  onToggleTask: (id: string) => void
  onDeleteTask: (id: string) => void
}

function TaskList({ tasks, onToggleTask, onDeleteTask }: TaskListProps) {
  if (tasks.length === 0) {
    return (
      <div className="empty-state">
        <p>Geen taken gevonden</p>
        <span>✨</span>
      </div>
    )
  }

  return (
    <ul className="task-list">
      {tasks.map(task => (
        <TaskItem
          key={task.id}
          task={task}
          onToggle={() => onToggleTask(task.id)}
          onDelete={() => onDeleteTask(task.id)}
        />
      ))}
    </ul>
  )
}
```

**Vue 3 (`TaskList.vue`):**
```vue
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
```

**Key Translations:**
- Early return `if` → `v-if` / `v-else` (Vue templates don't support early returns)
- `{tasks.map(...)}` → `v-for="task in tasks"`
- Callback props → Event handlers: `onToggle={() => ...}` → `@toggle="onToggleTask(task.id)"`
- Note: Can also use emits here, but callback props work fine for simple cases

---

### 5. TaskItem Component

**React (`TaskItem.tsx`):**
```typescript
import { Task } from '../types'

interface TaskItemProps {
  task: Task
  onToggle: () => void
  onDelete: () => void
}

function TaskItem({ task, onToggle, onDelete }: TaskItemProps) {
  return (
    <li className={`task-item ${task.completed ? 'completed' : ''}`}>
      <input
        type="checkbox"
        checked={task.completed}
        onChange={onToggle}
      />
      <span>{task.text}</span>
      <button onClick={onDelete}>Verwijder</button>
    </li>
  )
}
```

**Vue 3 (`TaskItem.vue`):**
```vue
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
```

**Key Translations:**
- `` className={`task-item ${condition ? 'completed' : ''}`} `` → `:class="['task-item', { completed: condition }]"`
- `checked={task.completed}` → `:checked="task.completed"`
- `onChange={onToggle}` → `@change="emit('toggle')"`
- `onClick={onDelete}` → `@click="emit('delete')"`

---

## Conversion Blueprint

### File Structure Mapping

```
React Structure              →  Vue 3 Structure
─────────────────────────────────────────────────
src/
  App.tsx                   →  src/App.vue
  types.ts                  →  src/types.ts (identical)
  components/
    TaskForm.tsx            →  src/components/TaskForm.vue
    FilterBar.tsx           →  src/components/FilterBar.vue
    TaskList.tsx            →  src/components/TaskList.vue
    TaskItem.tsx            →  src/components/TaskItem.vue
  hooks/
    useTasks.ts             →  src/composables/useTasks.ts
  utils/
    taskHelpers.ts          →  src/utils/taskHelpers.ts (update STORAGE_KEY)
```

### Step-by-Step Conversion Process

1. **Copy Types** (`types.ts`)
   - ✅ Copy as-is, no changes needed

2. **Update Utilities** (`taskHelpers.ts`)
   - ✅ Copy functions as-is
   - ⚠️ Change `STORAGE_KEY` from `'react-todo-tasks'` to `'vue-todo-tasks'`
   - ⚠️ Fix import case: `taskhelpers.ts` → `taskHelpers.ts`

3. **Convert Custom Hook** (`useTasks.ts` → `composables/useTasks.ts`)
   - `useState` → `ref()`
   - `useEffect` → `watch()`
   - Update state mutations to use `.value`
   - Return ref directly (Vue unwraps in templates)

4. **Convert Components** (`.tsx` → `.vue`)
   - Split into `<template>`, `<script setup>`, and `<style>` sections
   - Convert JSX to template syntax
   - Convert props to `defineProps<T>()`
   - Convert callbacks to `defineEmits<T>()` or keep as props
   - Convert `useState` to `ref()`
   - Convert event handlers to Vue directives
   - Convert `className` to `class`
   - Convert interpolation `{...}` to `{{ ... }}`

5. **Update Root Component** (`App.vue`)
   - Use `<script setup>` syntax
   - Convert computed values to `computed()`
   - Update prop/event bindings to kebab-case

### Type Safety Preservation

All TypeScript types are preserved:
- ✅ Component props: `defineProps<T>()` maintains full type checking
- ✅ Emits: `defineEmits<T>()` provides type-safe event definitions
- ✅ Composables: Return types inferred from implementation
- ✅ Template bindings: Vue's template compiler validates types

### Framework-Specific Considerations

1. **Reactivity System:**
   - Vue uses Proxy-based reactivity (more efficient than React's reconciliation)
   - `.value` is required in `<script>` but not in `<template>`

2. **Template Syntax:**
   - Vue templates are compiled, not JSX
   - Directives (`v-if`, `v-for`, `v-model`) are compile-time optimizations

3. **Event System:**
   - Vue uses kebab-case for event names in templates (`@add-task`)
   - Emit names can be camelCase in `defineEmits` but use kebab-case in templates

4. **Performance:**
   - `computed()` caches results (more efficient than recalculating on every render)
   - Vue's reactivity tracks dependencies automatically

---

## Summary

This translation mapping provides a complete guide for converting the React Todo application to Vue 3. Key takeaways:

1. **Types**: Copy as-is (framework-agnostic)
2. **State**: `useState` → `ref()`, `useEffect` → `watch()`
3. **Computed**: Manual calculations → `computed()`
4. **Components**: JSX → Templates, Props → `defineProps`, Callbacks → `defineEmits`
5. **Events**: `onClick` → `@click`, `onChange` → `@change` or `v-model`
6. **Hooks**: Custom hooks → Composables (same pattern, different API)

All functionality is preserved while adapting to Vue 3's idiomatic patterns.
