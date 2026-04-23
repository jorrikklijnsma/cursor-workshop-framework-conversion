# React to Angular 19 Translation Mapping

This document provides a comprehensive mapping of React + TypeScript patterns to **Angular 19+** patterns. It focuses on the modern Signal-based architecture and the new Control Flow syntax.

---

## Table of Contents

1. [Overview](#overview)
2. [Type Definitions](#type-definitions)
3. [Component Patterns (v19)](#component-patterns-v19)
4. [State Management](#state-management)
5. [Event Handling](#event-handling)
6. [Custom Hooks → Services](#custom-hooks--services)
7. [Component-by-Component Translation](#component-by-component-translation)
8. [Conversion Blueprint](#conversion-blueprint)

---

## Overview

### Key Translation Principles (Angular 19 Edition)

1.  **React Hooks → Angular Signals**: React's `useState` becomes `signal()`. `useMemo` becomes `computed()`. `useEffect` becomes `effect()`.
2.  **Props → Signal Inputs**: React prop interfaces become `input()` or `input.required()` (replacing the old `@Input` decorator).
3.  **Event Handlers → Signal Outputs**: React callback props become `output()` (replacing the old `@Output` decorator).
4.  **JSX → Control Flow**: React's `{condition && <div/>}` becomes `@if`. React's `.map()` becomes `@for`.
5.  **Controlled Components → ngModel / Signals**: Local form state uses signals bound via `[ngModel]` and `(ngModelChange)`.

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

**Angular (`types.ts`):**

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

---

## Component Patterns (v19)

### Pattern 1: Props Interface → input()

**React:**

```typescript
interface TaskFormProps {
  label: string
  isRequired?: boolean
}

function TaskForm({ label, isRequired = false }: TaskFormProps) { ... }

```

**Angular 19:**

```typescript
import { Component, input } from '@angular/core';

@Component({ ... })
export class TaskFormComponent {
  // input.required() implies it must be passed by parent
  label = input.required<string>(); 
  
  // Standard input() has an initial value (default prop)
  isRequired = input(false); 
}

```

### Pattern 2: useState → signal()

**React:**

```typescript
const [inputValue, setInputValue] = useState('')
const [filter, setFilter] = useState<FilterType>('all')

// Usage
setInputValue('new value')

```

**Angular 19:**

```typescript
import { signal } from '@angular/core';

inputValue = signal('');
filter = signal<FilterType>('all');

// Usage
this.inputValue.set('new value');
// or
this.inputValue.update(old => old + ' updated');

```

### Pattern 3: useEffect → effect()

**React:**

```typescript
useEffect(() => {
  saveTasks(tasks)
}, [tasks])

```

**Angular 19:**

```typescript
import { effect } from '@angular/core';

constructor() {
  // dependencies are tracked automatically
  effect(() => {
    saveTasks(this.tasks());
  });
}

```

### Pattern 4: Computed Values

**React:**

```typescript
const stats = useMemo(() => ({
  total: tasks.length,
  active: tasks.filter(t => !t.completed).length
}), [tasks]);

```

**Angular 19:**

```typescript
import { computed } from '@angular/core';

stats = computed(() => ({
  total: this.tasks().length,
  active: this.tasks().filter(t => !t.completed).length
}));

```

---

## State Management

### Pattern: Custom Hook → Service

**React (`useTasks.ts`):**

```typescript
// (See original document for React code)

```

**Angular 19 (`task.service.ts`):**

```typescript
import { Injectable, signal, effect } from '@angular/core';
import { loadTasks, saveTasks, createTask } from './utils/task-helpers';
import type { Task } from './types';

@Injectable({
  providedIn: 'root'
})
export class TaskService {
  // Initialize with loaded tasks
  readonly tasks = signal<Task[]>(loadTasks());

  constructor() {
    // Persist to localStorage whenever tasks signal changes
    effect(() => {
      saveTasks(this.tasks());
    });
  }

  addTask(text: string): void {
    const newTask = createTask(text);
    this.tasks.update(tasks => [...tasks, newTask]);
  }

  toggleTask(id: string): void {
    this.tasks.update(tasks =>
      tasks.map(task =>
        task.id === id ? { ...task, completed: !task.completed } : task
      )
    );
  }

  deleteTask(id: string): void {
    this.tasks.update(tasks => tasks.filter(task => task.id !== id));
  }
}

```

---

## Event Handling

### Pattern 1: Callback Props → output()

**React:**

```typescript
interface Props {
  onAddTask: (text: string) => void
}

```

**Angular 19:**

```typescript
import { Component, output } from '@angular/core';

@Component({ ... })
export class TaskFormComponent {
  // Replaces @Output() and EventEmitter
  addTask = output<string>();

  handleSubmit() {
    this.addTask.emit('some text');
  }
}

```

### Pattern 2: JSX Map → @for

**React:**

```typescript
<ul>
  {tasks.map(task => (
    <TaskItem key={task.id} task={task} />
  ))}
</ul>

```

**Angular 19:**

```html
<ul>
  @for (task of tasks(); track task.id) {
    <app-task-item [task]="task" />
  }
</ul>

```

### Pattern 3: Conditional Rendering → @if

**React:**

```typescript
{tasks.length === 0 ? (
  <p>Empty</p>
) : (
  <List />
)}

```

**Angular 19:**

```html
@if (tasks().length === 0) {
  <p>Empty</p>
} @else {
  <app-list />
}

```

---

## Component-by-Component Translation

### 1. App Component

**React (`App.tsx`):**

```typescript
// Logic: Composes components, holds filter state, injects useTasks

```

**Angular 19 (`app.component.ts`):**

```typescript
import { Component, inject, signal, computed } from '@angular/core';
import { TaskFormComponent } from './components/task-form.component';
import { FilterBarComponent } from './components/filter-bar.component';
import { TaskListComponent } from './components/task-list.component';
import { TaskService } from './services/task.service';
import type { FilterType } from './types';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [TaskFormComponent, FilterBarComponent, TaskListComponent],
  template: `
    <div class="app">
      <header class="app-header">
        <h1>📝 Todo App</h1>
        <p>Angular 19+ Version</p>
      </header>
      
      <div class="app-content">
        <app-task-form (addTask)="taskService.addTask($event)" />
        
        <app-filter-bar 
          [currentFilter]="filter()" 
          (filterChange)="filter.set($event)" 
        />
        
        <app-task-list 
          [tasks]="filteredTasks()"
          (toggleTask)="taskService.toggleTask($event)"
          (deleteTask)="taskService.deleteTask($event)"
        />
        
        <div class="task-stats">
          {{ stats().total }} totaal • {{ stats().active }} actief • {{ stats().completed }} voltooid
        </div>
      </div>
    </div>
  `
})
export class AppComponent {
  // Dependency Injection via inject()
  protected readonly taskService = inject(TaskService);
  
  // Local State
  protected readonly filter = signal<FilterType>('all');

  // Computed State
  protected readonly filteredTasks = computed(() => {
    const tasks = this.taskService.tasks();
    const currentFilter = this.filter();

    if (currentFilter === 'active') return tasks.filter(t => !t.completed);
    if (currentFilter === 'completed') return tasks.filter(t => t.completed);
    return tasks;
  });

  protected readonly stats = computed(() => {
    const tasks = this.taskService.tasks();
    return {
      total: tasks.length,
      active: tasks.filter(t => !t.completed).length,
      completed: tasks.filter(t => t.completed).length
    };
  });
}

```

---

### 2. TaskForm Component

**React (`TaskForm.tsx`):**

```typescript
// Logic: Controlled input, form submission

```

**Angular 19 (`task-form.component.ts`):**

```typescript
import { Component, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-task-form',
  standalone: true,
  imports: [FormsModule],
  template: `
    <form class="task-form" (ngSubmit)="handleSubmit()">
      <input
        type="text"
        [ngModel]="inputValue()"
        (ngModelChange)="inputValue.set($event)"
        placeholder="Wat moet je doen?"
        autofocus
        name="taskInput"
      />
      <button type="submit">Toevoegen</button>
    </form>
  `
})
export class TaskFormComponent {
  // New Signal Output API
  addTask = output<string>();
  
  // Internal state as signal
  inputValue = signal('');

  handleSubmit(): void {
    const val = this.inputValue().trim();
    if (val) {
      this.addTask.emit(val);
      this.inputValue.set('');
    }
  }
}

```

*Note: We use `[ngModel]` with a signal getter and `(ngModelChange)` with a signal setter for strict signal architecture, though standard `[(ngModel)]="classProp"` works too.*

---

### 3. FilterBar Component

**React (`FilterBar.tsx`):**

```typescript
// Logic: Receives current filter, emits change

```

**Angular 19 (`filter-bar.component.ts`):**

```typescript
import { Component, input, output } from '@angular/core';
import type { FilterType } from '../types';

@Component({
  selector: 'app-filter-bar',
  standalone: true,
  template: `
    <div class="filter-bar">
      @for (filter of filters; track filter.value) {
        <button
          [class.active]="currentFilter() === filter.value"
          (click)="filterChange.emit(filter.value)"
        >
          {{ filter.label }}
        </button>
      }
    </div>
  `
})
export class FilterBarComponent {
  // New Signal Input API (required input)
  currentFilter = input.required<FilterType>();
  
  // New Signal Output API
  filterChange = output<FilterType>();

  // Constant data
  readonly filters: { value: FilterType; label: string }[] = [
    { value: 'all', label: 'Alle' },
    { value: 'active', label: 'Actief' },
    { value: 'completed', label: 'Voltooid' }
  ];
}

```

---

### 4. TaskList Component

**React (`TaskList.tsx`):**

```typescript
// Logic: Lists items, handles empty state

```

**Angular 19 (`task-list.component.ts`):**

```typescript
import { Component, input, output } from '@angular/core';
import { TaskItemComponent } from './task-item.component';
import type { Task } from '../types';

@Component({
  selector: 'app-task-list',
  standalone: true,
  imports: [TaskItemComponent],
  template: `
    @if (tasks().length === 0) {
      <div class="empty-state">
        <p>Geen taken gevonden</p>
        <span>✨</span>
      </div>
    } 
    
    @if (tasks().length > 0) {
      <ul class="task-list">
        @for (task of tasks(); track task.id) {
          <app-task-item
            [task]="task"
            (toggle)="toggleTask.emit($event)"
            (delete)="deleteTask.emit($event)"
          />
        }
      </ul>
    }
  `
})
export class TaskListComponent {
  tasks = input.required<Task[]>();
  
  // Note: Outputting the ID directly
  toggleTask = output<string>();
  deleteTask = output<string>();
}

```

---

### 5. TaskItem Component

**React (`TaskItem.tsx`):**

```typescript
// Logic: Individual item render

```

**Angular 19 (`task-item.component.ts`):**

```typescript
import { Component, input, output } from '@angular/core';
import type { Task } from '../types';

@Component({
  selector: 'app-task-item',
  standalone: true,
  template: `
    <li [class.task-item]="true" [class.completed]="task().completed">
      <input
        type="checkbox"
        [checked]="task().completed"
        (change)="toggle.emit(task().id)"
      />
      <span>{{ task().text }}</span>
      <button (click)="delete.emit(task().id)">Verwijder</button>
    </li>
  `
})
export class TaskItemComponent {
  task = input.required<Task>();
  
  // Emitting the ID back up
  toggle = output<string>();
  delete = output<string>();
}

```

---

## Conversion Blueprint

### File Structure

```
src/
  app/
    app.component.ts          (Standalone Root)
    app.config.ts             (Global Config/Providers)
    types.ts                  (Identical copy)
    components/
      task-form.component.ts  (Standalone)
      filter-bar.component.ts (Standalone)
      task-list.component.ts  (Standalone)
      task-item.component.ts  (Standalone)
    services/
      task.service.ts         (Injectable)
    utils/
      task-helpers.ts         (Identical copy)

```

### Modern Angular 19 Checklist

1. **Inputs**: Use `prop = input<Type>()` instead of `@Input() prop`. Access value via `prop()`.
2. **Outputs**: Use `event = output<Type>()` instead of `@Output() event`.
3. **Events**: Use `.emit()` on the output signal.
4. **Control Flow**: Strictly use `@if`, `@for (item of items; track item.id)`, and `@switch`. Do not use `*ngIf` or `*ngFor`.
5. **Reactivity**: Prefer `signal`, `computed`, and `effect` over `BehaviorSubject` or manual change detection.
6. **Dependency Injection**: Use `inject(Service)` instead of constructor injection.
7. **Standalone**: Ensure all components have `standalone: true` and import what they need.