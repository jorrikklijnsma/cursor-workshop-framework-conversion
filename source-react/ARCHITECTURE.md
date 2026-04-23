# Framework-Agnostic Architecture Document

## Purpose

This document extracts the **business logic and core architecture** from the React + TypeScript Todo application, making it framework-agnostic. It serves as a blueprint for converting the application to Vue 3 + TypeScript or Angular + TypeScript.

**Reference:** This document builds upon the detailed analysis in `ANALYSIS.md` and extracts the essential patterns that must be preserved across framework conversions.

---

## 1. Core Business Domain

### Application Purpose
A **Todo/Task Management Application** that allows users to:
- Create new tasks
- Mark tasks as completed/incomplete
- Delete tasks
- Filter tasks by status (all, active, completed)
- View task statistics
- Persist tasks to browser localStorage

### Business Rules
1. **Task Creation:**
   - Task text must be non-empty (trimmed)
   - Each task gets a unique ID (timestamp-based)
   - Tasks are created with `completed: false` by default
   - Tasks include a `createdAt` timestamp (ISO string)

2. **Task State:**
   - Tasks can be toggled between completed and active states
   - Completion state is boolean (`true` = completed, `false` = active)

3. **Task Filtering:**
   - Three filter modes: `all`, `active`, `completed`
   - Filtering is computed from the full task list
   - Filter state is UI-only (does not affect persistence)

4. **Persistence:**
   - All tasks are automatically saved to localStorage on any change
   - Tasks are loaded from localStorage on application initialization
   - Storage failures are handled gracefully (errors logged, app continues)

5. **Task Statistics:**
   - Total count: all tasks
   - Active count: tasks where `completed === false`
   - Completed count: tasks where `completed === true`

---

## 2. TypeScript Type Definitions (Framework-Agnostic)

### Core Data Model

```typescript
/**
 * Represents a single task in the application
 */
interface Task {
  id: string              // Unique identifier (timestamp-based: Date.now().toString())
  text: string            // Task description (user-provided, trimmed)
  completed: boolean      // Completion status (false = active, true = completed)
  createdAt: string      // ISO 8601 date string (new Date().toISOString())
}

/**
 * Filter mode for displaying tasks
 */
type FilterType = 'all' | 'active' | 'completed'
```

**Status:** ✅ **Reusable as-is** - These types are framework-agnostic and must be preserved exactly.

### Derived Types

```typescript
/**
 * Statistics about the current task collection
 */
interface TaskStats {
  total: number      // Total number of tasks
  active: number     // Number of incomplete tasks
  completed: number  // Number of completed tasks
}

/**
 * Filter configuration for UI display
 */
interface FilterOption {
  value: FilterType
  label: string      // Display label (localized)
}
```

**Status:** ✅ **Reusable as-is** - These are derived types that can be defined in any framework.

---

## 3. Pure Business Logic Functions

### Storage Utilities (`taskHelpers.ts`)

These functions are **completely framework-agnostic** and can be reused as-is (with optional storage key change).

```typescript
/**
 * Loads tasks from browser localStorage
 * @returns Array of Task objects, or empty array if none exist or on error
 */
function loadTasks(): Task[]

/**
 * Saves tasks to browser localStorage
 * @param tasks - Array of Task objects to persist
 * @returns void (errors are logged to console)
 */
function saveTasks(tasks: Task[]): void

/**
 * Creates a new Task object with generated ID and timestamps
 * @param text - Task description (will be trimmed by caller)
 * @returns New Task object with completed: false
 */
function createTask(text: string): Task
```

**Implementation Details:**
- Storage key: `'react-todo-tasks'` (should be configurable for framework conversion)
- Error handling: Try-catch with console.error, graceful fallbacks
- ID generation: `Date.now().toString()` (timestamp-based, not cryptographically unique)
- Date format: ISO 8601 strings (`new Date().toISOString()`)

**Status:** ✅ **Reusable as-is** - Pure functions with no framework dependencies.

**Conversion Notes:**
- Only change needed: Update `STORAGE_KEY` constant to framework-specific value (e.g., `'vue-todo-tasks'` or `'angular-todo-tasks'`)
- Consider making storage key configurable via parameter or environment variable

---

## 4. State Management Architecture

### State Structure

The application manages two types of state:

#### 4.1 Application State (Persistent)

**State:** `tasks: Task[]`

**Location:** Managed by custom hook/composable/service (currently `useTasks`)

**Characteristics:**
- **Source of truth** for all tasks
- **Persisted** to localStorage automatically on every change
- **Loaded** from localStorage on application initialization
- **Immutable updates** - new arrays created on mutations

**Operations:**
1. **Add Task:**
   - Input: `text: string` (trimmed, non-empty)
   - Process: Create new Task → Append to array
   - Output: Updated `tasks` array

2. **Toggle Task:**
   - Input: `id: string`
   - Process: Find task by ID → Invert `completed` property → Return new array
   - Output: Updated `tasks` array with one task's `completed` flipped

3. **Delete Task:**
   - Input: `id: string`
   - Process: Filter out task with matching ID → Return new array
   - Output: Updated `tasks` array without the deleted task

**State Management Pattern:**
- **Current (React):** Custom hook with `useState` + `useEffect` for persistence
- **Vue 3:** Composable with `ref()` + `watch()` for persistence
- **Angular:** Service with RxJS `BehaviorSubject` or simple class with properties + lifecycle hooks

#### 4.2 UI State (Transient)

**State:** `filter: FilterType`

**Location:** Managed by root component (currently `App`)

**Characteristics:**
- **UI-only** - does not affect persistence
- **Local to root component** - not shared globally
- **Default value:** `'all'`
- **Changes:** User interaction (filter button clicks)

**Operations:**
- **Set Filter:**
  - Input: `filter: FilterType`
  - Process: Update filter state
  - Output: Component re-renders with new filter applied

**State Management Pattern:**
- **Current (React):** `useState` in root component
- **Vue 3:** `ref()` in root component
- **Angular:** Component property with `@Input()` if needed, or simple class property

---

## 5. Data Flow Architecture

### 5.1 State Flow Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                    Application State                         │
│  tasks: Task[] (persistent, managed by useTasks/composable) │
└───────────────────────┬─────────────────────────────────────┘
                        │
                        ▼
┌─────────────────────────────────────────────────────────────┐
│                    Root Component (App)                      │
│  - Receives: tasks, addTask, toggleTask, deleteTask         │
│  - Manages: filter: FilterType                              │
│  - Computes: filteredTasks, stats                           │
└───────┬─────────────────────────────────────────────────────┘
        │
        ├──────────────────────────────────────────────────────┐
        │                                                      │
        ▼                                                      ▼
┌───────────────────┐                              ┌───────────────────┐
│   TaskForm        │                              │   FilterBar        │
│   - inputValue    │                              │   - currentFilter  │
│   - onSubmit      │                              │   - onFilterChange │
└─────────┬─────────┘                              └───────────────────┘
          │
          │ onAddTask(text)
          ▼
┌─────────────────────────────────────────────────────────────┐
│              useTasks Hook/Composable/Service              │
│  addTask(text) → createTask() → update tasks → localStorage │
└─────────────────────────────────────────────────────────────┘
                        │
                        ▼
┌─────────────────────────────────────────────────────────────┐
│                    TaskList Component                        │
│  - Receives: filteredTasks, onToggleTask, onDeleteTask      │
│  - Renders: TaskItem components (or empty state)            │
└─────────┬───────────────────────────────────────────────────┘
          │
          ▼
┌─────────────────────────────────────────────────────────────┐
│                    TaskItem Component                        │
│  - Receives: task, onToggle, onDelete                        │
│  - Renders: checkbox, text, delete button                   │
└─────────────────────────────────────────────────────────────┘
```

### 5.2 Event Flow Patterns

#### Pattern 1: User Input → State Update → Persistence → UI Update

**Example: Add Task**
```
1. User types in TaskForm input
   → Updates local inputValue state

2. User submits form
   → TaskForm.handleSubmit() validates (trim, non-empty)
   → Calls onAddTask(inputValue.trim())

3. Root component receives onAddTask
   → Calls addTask() from useTasks

4. useTasks.addTask() executes:
   → createTask(text) creates new Task
   → setTasks([...prevTasks, newTask]) updates state
   → useEffect/watch detects change
   → saveTasks(tasks) persists to localStorage

5. Root component re-renders
   → filteredTasks recomputed
   → TaskList receives new filteredTasks
   → UI updates with new task
```

**Framework Conversion:**
- **Vue 3:** `v-model` for input, `@submit.prevent`, `watch()` for persistence
- **Angular:** `[(ngModel)]` for input, `(ngSubmit)`, service method + `ngOnChanges` or RxJS subscription

#### Pattern 2: User Action → Callback → State Update → Persistence → UI Update

**Example: Toggle Task**
```
1. User clicks checkbox in TaskItem
   → Calls onToggle() (id captured in closure)

2. TaskList receives onToggle
   → Calls onToggleTask(task.id)

3. Root component receives onToggleTask
   → Calls toggleTask(id) from useTasks

4. useTasks.toggleTask() executes:
   → Maps over tasks, flips completed for matching id
   → setTasks(newArray) updates state
   → useEffect/watch detects change
   → saveTasks(tasks) persists to localStorage

5. Root component re-renders
   → filteredTasks recomputed (if filter affects this task)
   → TaskList/TaskItem updates
```

**Framework Conversion:**
- **Vue 3:** `@change` or `v-model` on checkbox, `@click` on button, `watch()` for persistence
- **Angular:** `(change)` or `[(ngModel)]` on checkbox, `(click)` on button, service method

#### Pattern 3: Computed Values (Derived State)

**Example: Filtered Tasks & Statistics**
```
1. Root component has:
   - tasks: Task[] (from useTasks)
   - filter: FilterType (local state)

2. On every render/reactive update:
   → filteredTasks = tasks.filter(applyFilter)
   → stats = { total, active, completed } computed from tasks

3. These values are passed to child components
   → TaskList receives filteredTasks
   → Stats displayed inline
```

**Framework Conversion:**
- **Vue 3:** Use `computed()` for filteredTasks and stats
- **Angular:** Use getter methods or `@computed` decorator, or compute in template

---

## 6. Component Responsibilities (Framework-Agnostic)

### 6.1 Root Component (App)

**Responsibilities:**
- Orchestrate child components
- Manage filter UI state
- Compute derived values (filteredTasks, stats)
- Bridge between task management logic and UI components

**Inputs:**
- Task management functions: `addTask`, `toggleTask`, `deleteTask`
- Task data: `tasks: Task[]`

**Outputs:**
- Passes callbacks and data to child components
- Displays statistics

**State:**
- `filter: FilterType` (UI-only, transient)

**Computed Values:**
- `filteredTasks: Task[]` - Tasks filtered by current filter
- `stats: TaskStats` - Statistics object

**Framework Conversion:**
- **Vue 3:** `App.vue` with `<script setup>`, use `computed()` for derived values
- **Angular:** `app.component.ts` with getter methods or template expressions

### 6.2 TaskForm Component

**Responsibilities:**
- Capture user input for new tasks
- Validate input (non-empty after trim)
- Submit task creation request
- Reset form after submission

**Inputs:**
- `onAddTask: (text: string) => void` - Callback to create task

**State:**
- `inputValue: string` - Current input field value

**Events:**
- Form submission → validate → call `onAddTask` → reset input

**Framework Conversion:**
- **Vue 3:** `v-model` for input, `@submit.prevent`, `ref()` for inputValue
- **Angular:** `[(ngModel)]` for input, `(ngSubmit)`, component property for inputValue

### 6.3 FilterBar Component

**Responsibilities:**
- Display filter options
- Indicate current active filter
- Handle filter selection

**Inputs:**
- `currentFilter: FilterType` - Currently active filter
- `onFilterChange: (filter: FilterType) => void` - Callback to change filter

**Static Data:**
- `filters: FilterOption[]` - Array of filter options with labels

**Events:**
- Button click → call `onFilterChange` with selected filter value

**Framework Conversion:**
- **Vue 3:** `v-for` for buttons, `:class` for active state, `@click` handlers
- **Angular:** `*ngFor` for buttons, `[class.active]` for active state, `(click)` handlers

### 6.4 TaskList Component

**Responsibilities:**
- Display list of tasks or empty state
- Delegate individual task rendering to TaskItem
- Pass callbacks to TaskItem components

**Inputs:**
- `tasks: Task[]` - Tasks to display (already filtered)
- `onToggleTask: (id: string) => void` - Callback to toggle completion
- `onDeleteTask: (id: string) => void` - Callback to delete task

**Conditional Rendering:**
- If `tasks.length === 0` → render empty state
- Otherwise → render list of TaskItem components

**Framework Conversion:**
- **Vue 3:** `v-if`/`v-else`, `v-for` for tasks, `:key` for list items
- **Angular:** `*ngIf`/`*ngElse`, `*ngFor` for tasks, trackBy function

### 6.5 TaskItem Component

**Responsibilities:**
- Display single task (checkbox, text, delete button)
- Apply styling based on completion status
- Handle user interactions (toggle, delete)

**Inputs:**
- `task: Task` - Task data to display
- `onToggle: () => void` - Callback to toggle (id captured in parent)
- `onDelete: () => void` - Callback to delete (id captured in parent)

**Rendering:**
- Checkbox reflects `task.completed`
- Text with conditional styling (strikethrough if completed)
- Delete button

**Framework Conversion:**
- **Vue 3:** `v-model` or `:checked` + `@change` for checkbox, `:class` for styling
- **Angular:** `[(ngModel)]` or `[checked]` + `(change)` for checkbox, `[class.completed]` for styling

---

## 7. Side Effects and External Dependencies

### 7.1 localStorage Persistence

**What:** Automatic saving of tasks to browser localStorage

**When:** After every change to the `tasks` array

**How:**
- React: `useEffect(() => { saveTasks(tasks) }, [tasks])`
- Vue 3: `watch(tasks, (newTasks) => { saveTasks(newTasks) })`
- Angular: Service method called after state updates, or `ngOnChanges` lifecycle hook

**Error Handling:**
- Try-catch in `saveTasks()` function
- Errors logged to console
- Application continues normally on failure

**Storage Key:**
- Current: `'react-todo-tasks'`
- Recommendation: Make configurable or use framework-specific key

### 7.2 localStorage Loading

**What:** Loading tasks from browser localStorage on application initialization

**When:** Once, when application starts

**How:**
- React: `useState(() => loadTasks())` (lazy initializer)
- Vue 3: `ref(loadTasks())` in composable initialization
- Angular: Service constructor or `ngOnInit` calls `loadTasks()`

**Error Handling:**
- Try-catch in `loadTasks()` function
- Returns empty array on error or if no data exists
- Errors logged to console

### 7.3 No Other Side Effects

- ❌ No API calls
- ❌ No timers/intervals
- ❌ No WebSocket subscriptions
- ❌ No DOM manipulation outside framework
- ❌ No external library dependencies (beyond framework)

---

## 8. Code Categorization

### ✅ Reusable As-Is (No Changes Needed)

1. **Type Definitions** (`types.ts`)
   - `Task` interface
   - `FilterType` type
   - All can be copied directly

2. **Utility Functions** (`taskHelpers.ts`)
   - `loadTasks()` - Pure function, framework-agnostic
   - `saveTasks()` - Pure function, framework-agnostic
   - `createTask()` - Pure function, framework-agnostic
   - **Only change:** Update `STORAGE_KEY` constant

3. **Business Logic Patterns**
   - Task creation logic (trim, validate, generate ID)
   - Task filtering logic (all/active/completed)
   - Statistics calculation (total/active/completed counts)
   - These patterns are framework-agnostic

### 🔄 Needs Conversion (Framework-Specific)

1. **Custom Hook → Composable/Service**
   - `useTasks` hook → Vue composable or Angular service
   - State management (`useState` → `ref()` or class properties)
   - Side effects (`useEffect` → `watch()` or lifecycle hooks)

2. **Components**
   - All `.tsx` components → `.vue` or Angular component files
   - JSX syntax → Template syntax
   - React hooks → Vue composition API or Angular lifecycle

3. **Event Handling**
   - React event handlers → Vue event directives or Angular event bindings
   - Form submission patterns
   - Input binding patterns

4. **State Management**
   - `useState` → `ref()` (Vue) or component properties (Angular)
   - State updates (immutability patterns may differ)

### 📝 Documentation Needed (Complex Logic)

1. **Task Filtering Logic**
   ```typescript
   // Framework-agnostic filtering function
   function filterTasks(tasks: Task[], filter: FilterType): Task[] {
     if (filter === 'active') return tasks.filter(t => !t.completed)
     if (filter === 'completed') return tasks.filter(t => t.completed)
     return tasks // 'all'
   }
   ```

2. **Statistics Calculation**
   ```typescript
   // Framework-agnostic statistics function
   function calculateStats(tasks: Task[]): TaskStats {
     return {
       total: tasks.length,
       active: tasks.filter(t => !t.completed).length,
       completed: tasks.filter(t => t.completed).length
     }
   }
   ```

3. **Task ID Generation Strategy**
   - Current: `Date.now().toString()` (timestamp-based)
   - Consider: UUID, crypto.randomUUID(), or incrementing counter
   - **Note:** Timestamp-based IDs are sufficient for single-user, single-device apps

---

## 9. Conversion-Ready Abstractions

### 9.1 Task Management Abstraction

**Purpose:** Encapsulate all task CRUD operations and persistence

**Interface:**
```typescript
interface TaskManager {
  tasks: Task[]                                    // Read-only access to tasks
  addTask(text: string): void                      // Create new task
  toggleTask(id: string): void                     // Toggle completion
  deleteTask(id: string): void                     // Remove task
  // Optional: loadTasks(): void                    // Explicit load (if needed)
  // Optional: saveTasks(): void                   // Explicit save (if needed)
}
```

**Implementation Requirements:**
- Initialize with tasks from localStorage
- Automatically persist to localStorage on changes
- Provide reactive/observable tasks array
- Handle errors gracefully

**Framework Implementations:**
- **React:** Custom hook (`useTasks`)
- **Vue 3:** Composable function (`useTasks.ts`)
- **Angular:** Injectable service (`TaskService`)

### 9.2 Component Communication Pattern

**Pattern:** Unidirectional data flow with callback props

**Flow:**
```
Parent Component
  ↓ (data via props)
Child Component
  ↓ (events via callbacks)
Parent Component
  ↓ (updates state)
Re-render with new data
```

**Framework Equivalents:**
- **React:** Props + callback functions
- **Vue 3:** Props + `@emit` events or callback props
- **Angular:** `@Input()` + `@Output()` events or callback `@Input()`

### 9.3 Form Handling Abstraction

**Pattern:** Controlled input with validation

**Steps:**
1. Maintain local input state
2. Validate on submit (trim, non-empty)
3. Call parent callback with validated value
4. Reset input state

**Framework Equivalents:**
- **React:** `useState` + controlled input + `onSubmit`
- **Vue 3:** `ref()` + `v-model` + `@submit.prevent`
- **Angular:** Component property + `[(ngModel)]` + `(ngSubmit)`

### 9.4 List Rendering Abstraction

**Pattern:** Map array to components with keys

**Requirements:**
- Iterate over array
- Render component for each item
- Provide unique key for each item
- Handle empty state

**Framework Equivalents:**
- **React:** `tasks.map(task => <TaskItem key={task.id} ... />)`
- **Vue 3:** `v-for="task in tasks" :key="task.id"`
- **Angular:** `*ngFor="let task of tasks; trackBy: trackByTaskId"`

---

## 10. Mental Model for Framework Conversion

### Core Principles

1. **Separation of Concerns:**
   - **Business Logic:** Framework-agnostic (types, utilities, pure functions)
   - **State Management:** Framework-specific (hooks, composables, services)
   - **UI Rendering:** Framework-specific (components, templates)

2. **Data Flow:**
   - Always unidirectional (parent → child via props/data, child → parent via events/callbacks)
   - State lives in parent or shared state management
   - Derived values computed from source state

3. **Persistence:**
   - Automatic on state changes
   - Loaded on initialization
   - Errors handled gracefully

4. **Component Hierarchy:**
   ```
   App (orchestrator)
   ├── TaskForm (input capture)
   ├── FilterBar (UI state)
   └── TaskList (display)
       └── TaskItem[] (individual items)
   ```

### Conversion Strategy

1. **Start with Types:**
   - Copy `types.ts` as-is (framework-agnostic)

2. **Preserve Utilities:**
   - Copy `taskHelpers.ts` (update storage key only)

3. **Convert State Management:**
   - Extract business logic from `useTasks`
   - Implement in framework-specific pattern (composable/service)
   - Maintain same interface (tasks, addTask, toggleTask, deleteTask)

4. **Convert Components:**
   - Map each component's responsibilities
   - Convert JSX to framework template syntax
   - Convert event handlers to framework patterns
   - Maintain same prop/event interfaces

5. **Test Equivalency:**
   - Same functionality
   - Same data persistence
   - Same user interactions

---

## 11. Conversion Checklist

### Types & Utilities
- [ ] Copy `types.ts` (no changes)
- [ ] Copy `taskHelpers.ts` (update `STORAGE_KEY` only)
- [ ] Verify all types are framework-compatible

### State Management
- [ ] Implement task management (composable/service)
- [ ] Implement localStorage persistence
- [ ] Implement localStorage loading on init
- [ ] Test state updates trigger persistence

### Components
- [ ] Convert `App` component
- [ ] Convert `TaskForm` component
- [ ] Convert `FilterBar` component
- [ ] Convert `TaskList` component
- [ ] Convert `TaskItem` component
- [ ] Verify all props/events work correctly

### Functionality
- [ ] Add task works
- [ ] Toggle task works
- [ ] Delete task works
- [ ] Filter tasks works
- [ ] Statistics display correctly
- [ ] Persistence works (refresh page, tasks remain)
- [ ] Empty state displays correctly

### Polish
- [ ] Update storage key to framework-specific value
- [ ] Verify error handling (localStorage failures)
- [ ] Test edge cases (empty input, rapid clicks, etc.)

---

## 12. Open Questions & Recommendations

### Questions from ANALYSIS.md

1. **Storage Key:** Should use framework-specific key (e.g., `'vue-todo-tasks'`, `'angular-todo-tasks'`) to avoid conflicts if multiple versions run in same browser.

2. **ID Generation:** Current `Date.now().toString()` is sufficient for single-user apps. Consider `crypto.randomUUID()` for multi-user or distributed scenarios.

3. **Error Handling:** Current console.error is acceptable for this app size. Consider user-facing notifications for production apps.

4. **Validation:** Current trim + non-empty is minimal. Consider:
   - Max length validation
   - XSS prevention (if user input displayed)
   - Duplicate task detection

5. **Accessibility:** Current implementation lacks ARIA labels. Recommended additions:
   - `aria-label` on form inputs
   - `aria-checked` on checkboxes
   - Keyboard navigation support
   - Focus management

### Additional Recommendations

1. **Type Safety:** All types are well-defined. Maintain strict TypeScript configuration.

2. **Performance:** Current implementation is performant for typical use cases (< 1000 tasks). For larger datasets:
   - Consider virtualization for list rendering
   - Debounce localStorage writes
   - Use IndexedDB instead of localStorage

3. **Testing:** Consider adding:
   - Unit tests for utility functions
   - Unit tests for business logic
   - Component tests for UI interactions
   - Integration tests for full workflows

---

## Summary

This architecture document extracts the **framework-agnostic core** of the React Todo application:

- **Business Logic:** Task CRUD operations, filtering, statistics
- **Data Model:** Task interface, FilterType, derived types
- **State Management:** Tasks (persistent), Filter (UI-only)
- **Side Effects:** localStorage persistence and loading
- **Component Responsibilities:** Clear separation of concerns
- **Data Flow:** Unidirectional, parent-child communication

All React-specific patterns have been abstracted into framework-agnostic concepts that can be implemented in Vue 3, Angular, or any other framework following the same architectural principles.

**Next Steps:** Use this document to guide the conversion process, ensuring all business logic is preserved while adapting to framework-specific patterns.
