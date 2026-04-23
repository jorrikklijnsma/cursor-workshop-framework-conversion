# React Codebase Analysis

## Comprehensive Analysis for Framework Conversion

This document provides a detailed analysis of the React + TypeScript Todo application to facilitate conversion to Vue 3 + TypeScript (and potentially Angular).

---

## 1. TypeScript Type Definitions

### Core Types (`types.ts`)

```typescript
// Main data model
interface Task {
  id: string              // Unique identifier (timestamp-based)
  text: string            // Task description
  completed: boolean      // Completion status
  createdAt: string      // ISO date string
}

// Filter state type
type FilterType = 'all' | 'active' | 'completed'
```

### Component Prop Interfaces

**TaskFormProps:**
```typescript
interface TaskFormProps {
  onAddTask: (text: string) => void  // Callback with task text
}
```

**TaskListProps:**
```typescript
interface TaskListProps {
  tasks: Task[]                       // Array of tasks to display
  onToggleTask: (id: string) => void // Callback to toggle completion
  onDeleteTask: (id: string) => void // Callback to delete task
}
```

**TaskItemProps:**
```typescript
interface TaskItemProps {
  task: Task          // Single task object
  onToggle: () => void // No-arg callback (id captured in closure)
  onDelete: () => void // No-arg callback (id captured in closure)
}
```

**FilterBarProps:**
```typescript
interface FilterBarProps {
  currentFilter: FilterType                    // Current active filter
  onFilterChange: (filter: FilterType) => void // Filter change callback
}
```

### Hook Return Type

**UseTasksReturn:**
```typescript
interface UseTasksReturn {
  tasks: Task[]                       // Current tasks array
  addTask: (text: string) => void     // Add new task
  toggleTask: (id: string) => void    // Toggle task completion
  deleteTask: (id: string) => void   // Remove task
}
```

---

## 2. Component Structure and Hierarchy

### Component Tree

```
App (root)
├── TaskForm
├── FilterBar
├── TaskList
│   └── TaskItem (rendered multiple times)
└── task-stats (inline div)
```

### Component Details

#### **App.tsx** (Root Component)
- **State:**
  - `filter: FilterType` - Managed with `useState`
- **Computed Values:**
  - `filteredTasks` - Derived from `tasks` and `filter`
  - `stats` - Object with `total`, `active`, `completed`
- **Props Passed:**
  - `TaskForm`: `onAddTask={addTask}`
  - `FilterBar`: `currentFilter={filter}`, `onFilterChange={setFilter}`
  - `TaskList`: `tasks={filteredTasks}`, `onToggleTask={toggleTask}`, `onDeleteTask={deleteTask}`
- **Side Effects:** None

#### **TaskForm.tsx** (Controlled Input Form)
- **State:**
  - `inputValue: string` - Managed with `useState`
- **Event Handlers:**
  - `handleSubmit(e: FormEvent<HTMLFormElement>)` - Prevents default, validates, calls `onAddTask`, resets input
  - `onChange` - Updates `inputValue`
- **Props:**
  - `onAddTask: (text: string) => void`
- **Side Effects:** None

#### **FilterBar.tsx** (Stateless Filter Buttons)
- **State:** None
- **Props:**
  - `currentFilter: FilterType`
  - `onFilterChange: (filter: FilterType) => void`
- **Local Data:**
  - `filters` array with `{ value, label }`
- **Side Effects:** None

#### **TaskList.tsx** (List Container)
- **State:** None
- **Props:**
  - `tasks: Task[]`
  - `onToggleTask: (id: string) => void`
  - `onDeleteTask: (id: string) => void`
- **Rendering:**
  - Empty state when `tasks.length === 0`
  - Maps tasks to `TaskItem` components
- **Side Effects:** None

#### **TaskItem.tsx** (Individual Task Display)
- **State:** None
- **Props:**
  - `task: Task`
  - `onToggle: () => void` (id captured in parent)
  - `onDelete: () => void` (id captured in parent)
- **Rendering:**
  - Checkbox (controlled by `task.completed`)
  - Task text with conditional styling
  - Delete button
- **Side Effects:** None

---

## 3. Data Flow

### State Management Flow

```
┌─────────────────────────────────────────┐
│  useTasks Hook (Custom Hook)            │
│  - tasks: Task[] (state)                │
│  - addTask, toggleTask, deleteTask      │
│  - localStorage persistence (effect)    │
└──────────────┬──────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────┐
│  App Component                           │
│  - Receives tasks & handlers from hook  │
│  - Manages filter state locally         │
│  - Computes filteredTasks               │
└──────┬───────────────────────────────────┘
       │
       ├──► TaskForm ──► addTask(text) ──► useTasks ──► localStorage
       │
       ├──► FilterBar ──► setFilter ──► App re-renders with new filter
       │
       └──► TaskList ──► TaskItem ──► onToggle/onDelete ──► useTasks ──► localStorage
```

### Event Flow

1. **Add Task:**
   - User types → `TaskForm` updates `inputValue`
   - Submit → `handleSubmit` → `onAddTask(inputValue.trim())`
   - `App` → `addTask` from `useTasks`
   - `useTasks` creates task → updates state → `useEffect` saves to localStorage
   - `App` re-renders with new `tasks`

2. **Toggle Task:**
   - User clicks checkbox → `TaskItem.onToggle()`
   - `TaskList` → `onToggleTask(task.id)`
   - `App` → `toggleTask(id)` from `useTasks`
   - `useTasks` updates state → `useEffect` saves to localStorage
   - `App` re-renders

3. **Delete Task:**
   - User clicks delete → `TaskItem.onDelete()`
   - `TaskList` → `onDeleteTask(task.id)`
   - `App` → `deleteTask(id)` from `useTasks`
   - `useTasks` filters out task → `useEffect` saves to localStorage
   - `App` re-renders

4. **Filter Change:**
   - User clicks filter button → `FilterBar.onFilterChange(filter)`
   - `App.setFilter(filter)`
   - `App` re-renders → `filteredTasks` recomputed
   - `TaskList` receives new filtered array

---

## 4. Side Effects and Dependencies

### Side Effects

#### **useTasks Hook (`useTasks.ts`):**
```typescript
useEffect(() => {
  saveTasks(tasks)
}, [tasks])
```
- **Purpose:** Persist tasks to localStorage whenever `tasks` changes
- **Dependency:** `tasks` array
- **Behavior:** Runs after every `tasks` update

### No Other Side Effects

- No API calls
- No timers/intervals
- No subscriptions
- No DOM manipulation outside React

---

## 5. Pure Functions vs Stateful Logic

### Pure Functions (Reusable As-Is)

**taskHelpers.ts:**
- `loadTasks(): Task[]` - Reads from localStorage, returns Task array
- `saveTasks(tasks: Task[]): void` - Writes to localStorage
- `createTask(text: string): Task` - Creates new Task object with generated ID

All three functions are pure and framework-agnostic.

### Stateful Logic

**useTasks Hook:**
- Manages `tasks` state
- Provides CRUD operations
- Handles localStorage persistence via `useEffect`
- **Needs conversion:** To Vue composable or Angular service

**App Component:**
- Manages `filter` state
- Computes `filteredTasks` and `stats`
- **Needs conversion:** To Vue component or Angular component

---

## 6. Component Relationships

### Parent-Child Relationships

- `App` → `TaskForm`, `FilterBar`, `TaskList`
- `TaskList` → `TaskItem` (multiple instances)

### Data Flow Direction

- **Down:** Props (tasks, callbacks, filter state)
- **Up:** Callbacks (onAddTask, onToggleTask, onDeleteTask, onFilterChange)

### Sibling Communication

- None. All communication goes through `App`.

---

## 7. Issues and Notes

### Critical Issue

**Import Case Mismatch in `useTasks.ts`:**
```typescript
import { loadTasks, saveTasks, createTask } from '../utils/taskhelpers.ts'
```
- **Actual file:** `taskHelpers.ts` (capital H)
- **Issue:** Works on case-insensitive filesystems (macOS/Windows), may fail on Linux
- **Recommendation:** Fix import to match actual filename

### Design Patterns

- **Controlled Components:** `TaskForm` input is controlled
- **Lifting State Up:** All state managed in `App` or `useTasks`
- **Custom Hook Pattern:** `useTasks` encapsulates task management logic
- **Callback Props:** Event handlers passed down as props

### Localization

- UI text is in Dutch:
  - "Geen taken gevonden"
  - "Wat moet je doen?"
  - "Toevoegen", "Verwijder"
  - "Alle", "Actief", "Voltooid"
  - "totaal", "actief", "voltooid"

---

## 8. Conversion Mapping Summary

### TypeScript Types (Preserve As-Is)

- `Task` interface
- `FilterType` type
- All prop interfaces (rename to Vue/Angular conventions)

### Components → Vue/Angular

- `App` → Vue `App.vue` / Angular `app.component.ts`
- `TaskForm` → Vue component / Angular component
- `FilterBar` → Vue component / Angular component
- `TaskList` → Vue component / Angular component
- `TaskItem` → Vue component / Angular component

### React Hooks → Vue/Angular

- `useState` → Vue `ref()` / Angular component properties
- `useEffect` → Vue `watch()` / Angular `ngOnChanges` or service
- `useTasks` custom hook → Vue composable (`useTasks.ts`) / Angular service

### Utilities (Reuse As-Is)

- `taskHelpers.ts` - Can be reused with minimal changes (only storage key name)

### State Management

- **React:** `useState` + custom hook
- **Vue:** `ref()` + composable
- **Angular:** Component properties + service (or NgRx/state management)

---

## 9. Questions for Clarification

1. **Storage Key:** Should the Vue/Angular versions use a different localStorage key, or keep `'react-todo-tasks'`?
2. **ID Generation:** Currently uses `Date.now().toString()`. Keep this or switch to UUID/crypto.randomUUID()?
3. **Error Handling:** Add user-facing error messages for localStorage failures?
4. **Validation:** Add validation for task text (max length, special characters)?
5. **Accessibility:** Add ARIA labels and keyboard navigation support?

---

## File Structure

```
source-react/
├── src/
│   ├── App.tsx              # Root component
│   ├── App.css              # App-specific styles
│   ├── main.tsx             # Entry point
│   ├── index.css            # Global styles
│   ├── types.ts             # TypeScript type definitions
│   ├── components/
│   │   ├── TaskForm.tsx     # Form for adding tasks
│   │   ├── TaskList.tsx     # List container component
│   │   ├── TaskItem.tsx     # Individual task item
│   │   └── FilterBar.tsx    # Filter buttons
│   ├── hooks/
│   │   └── useTasks.ts      # Custom hook for task management
│   └── utils/
│       └── taskHelpers.ts   # Pure utility functions
└── package.json
```

---

## Dependencies

### Runtime Dependencies
- `react: ^19.2.0`
- `react-dom: ^19.2.0`

### Dev Dependencies
- `typescript: ~5.9.3`
- `vite: ^7.2.4`
- `@vitejs/plugin-react: ^5.1.1`
- ESLint configuration

---

*Analysis completed for framework conversion preparation.*
