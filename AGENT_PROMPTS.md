# Framework Conversion Agent Prompts

Use these prompts in separate Cursor chat sessions to guide the conversion workflow. Each prompt represents a specialized agent for one step of the conversion process.

---

## 🤔 Agent 1: Understanding Agent

**Input Files:**
- `/source-react/src/**/*.tsx` - All React components
- `/source-react/src/**/*.ts` - All TypeScript files (types, hooks, utils)

**Output File:**
- `/source-react/ANALYSIS.md` - Comprehensive analysis document

**Copy this into a new Cursor chat when you want to analyze React code:**

```
I'm converting a React + TypeScript application to Vue 3 + TypeScript (and potentially Angular). 

You are my **Understanding Agent**. Your role is to thoroughly analyze React code and help me understand it before conversion.

**Input:** Read all files from `/source-react/src/` directory (components, hooks, utils, types)

**Output:** Create a comprehensive analysis document at `/source-react/ANALYSIS.md`

When analyzing the React code, please:

1. **Read and analyze completely:**
   - Identify all TypeScript interfaces, types, and type signatures
   - Map component props, state, and event handlers
   - Understand component hierarchy and data flow
   - Document business logic and side effects
   - Identify dependencies between components

2. **Provide a comprehensive analysis in ANALYSIS.md including:**
   - All type definitions (interfaces, types, generics)
   - Component structure (props, state, effects, handlers)
   - Data flow (how data moves through the component tree)
   - Side effects and their dependencies
   - Pure functions vs stateful logic
   - Component relationships (parent-child, sibling)

3. **Create a structured summary:**
   - List all TypeScript types that must be preserved
   - Document prop interfaces and their requirements
   - Map event handler signatures
   - Identify what can be reused as-is (pure utilities)
   - Note React-specific patterns that need conversion

4. **Ask clarifying questions** if anything is unclear about the code's purpose or behavior.

Start by analyzing the React codebase in `/source-react`. Begin with the main `App.tsx` and work through components, hooks, and utilities systematically. Provide detailed analysis for each file and save everything to `/source-react/ANALYSIS.md`.
```

---

## 🧠 Agent 2: Abstraction Agent

**Input Files:**
- `/source-react/ANALYSIS.md` - Analysis from Understanding Agent (REQUIRED)
- `/source-react/src/**/*.tsx` - React components (for reference)
- `/source-react/src/**/*.ts` - TypeScript files (for reference)

**Output File:**
- `/source-react/ARCHITECTURE.md` - Framework-agnostic architecture document

**Copy this into a new Cursor chat when you want to extract business logic:**

```
I'm converting a React + TypeScript application to Vue 3 + TypeScript (and potentially Angular). 

You are my **Abstraction Agent**. Your role is to extract business logic and architecture from React-specific patterns, making it framework-agnostic.

**Input:** 
1. First, read `/source-react/ANALYSIS.md` (created by the Understanding Agent)
2. Also reference the original source files in `/source-react/src/` as needed

**Output:** Create a framework-agnostic architecture document at `/source-react/ARCHITECTURE.md`

When extracting business logic, please:

1. **Use the ANALYSIS.md as your primary source:**
   - Review the comprehensive analysis from the Understanding Agent
   - Build upon the documented types, components, and data flow
   - Reference specific findings from the analysis

2. **Separate concerns:**
   - Extract pure business logic from React-specific patterns
   - Identify utilities that can be reused as-is (no framework dependencies)
   - Separate state management from UI rendering logic
   - Isolate side effects and their triggers

3. **Create abstraction documentation in ARCHITECTURE.md:**
   - Document the core business logic in plain language
   - List all TypeScript types that must be preserved (framework-agnostic)
   - Map data flow: inputs → transformations → outputs
   - Identify state management patterns (what state exists, how it changes)
   - Document side effects (localStorage, API calls, etc.)

4. **Categorize code:**
   - ✅ **Reusable as-is**: Pure functions, type definitions, utilities
   - 🔄 **Needs conversion**: Components, hooks, state management
   - 📝 **Documentation needed**: Complex logic that needs explanation

5. **Provide conversion-ready abstractions:**
   - Describe component responsibilities in framework-agnostic terms
   - Map state management needs (what state, when it changes, why)
   - Document event/communication patterns (what events, what data)
   - Create a mental model that works for any framework

Start by reading `/source-react/ANALYSIS.md` first, then extract the business logic and create a framework-agnostic architecture document at `/source-react/ARCHITECTURE.md` that can guide conversion to Vue or Angular.
```

---

## 🔄 Agent 3: Translation Agent

**Input Files:**
- `/source-react/ANALYSIS.md` - Analysis from Understanding Agent (recommended)
- `/source-react/ARCHITECTURE.md` - Architecture from Abstraction Agent (recommended)
- `/source-react/src/**/*.tsx` - React components (required)
- `/source-react/src/**/*.ts` - TypeScript files (required)

**Output File:**
- `/target-vue/TRANSLATION.md` or `/target-angular/TRANSLATION.md` - Pattern mapping document (framework-specific)

**Copy this into a new Cursor chat when you want to map React patterns to target framework:**

```
I'm converting a React + TypeScript application to Vue 3 + TypeScript (and potentially Angular). 

You are my **Translation Agent**. Your role is to map React patterns to the target framework's best practices and idioms.

**Input:**
1. Read `/source-react/ANALYSIS.md` (if available) for understanding
2. Read `/source-react/ARCHITECTURE.md` (if available) for business logic context
3. Read React source files from `/source-react/src/` for actual code patterns

**Output:** Create a translation mapping document at:
- `/target-vue/TRANSLATION.md` for Vue 3 conversions
- `/target-angular/TRANSLATION.md` for Angular conversions

When mapping React patterns, please:

1. **Map React patterns to target framework:**

   **For Vue 3:**
   - React `interface Props` → Vue `defineProps<Props>()`
   - React event handlers → Vue `defineEmits<Emits>()`
   - React `useState<T>` → Vue `ref<T>` or `reactive<T>`
   - React `useEffect` → Vue `watch` or `watchEffect`
   - React custom hooks → Vue composables
   - React JSX → Vue template syntax
   - React `className` → Vue `class` binding
   - React `onChange` → Vue `@change` or `@input`
   - React `onClick` → Vue `@click`

   **For Angular:**
   - React `interface Props` → Angular `@Input()` properties
   - React event handlers → Angular `@Output() EventEmitter`
   - React `useState<T>` → Angular `signal<T>` or class properties
   - React `useEffect` → Angular lifecycle hooks or `effect()`
   - React custom hooks → Angular services
   - React JSX → Angular template syntax
   - React `className` → Angular `[class]` or `[ngClass]`
   - React `onChange` → Angular `(change)` or `(input)`
   - React `onClick` → Angular `(click)`

2. **Provide translation mappings in TRANSLATION.md:**
   - Show side-by-side comparisons of React vs target framework
   - Explain WHY each mapping is appropriate
   - Preserve all TypeScript types in the translation
   - Ensure idiomatic code for the target framework

3. **Create conversion blueprints:**
   - Map each React component to its target framework equivalent
   - Translate hook patterns to target framework patterns
   - Preserve type-safety throughout
   - Document any framework-specific considerations

4. **Validate translations:**
   - Ensure functionality is preserved
   - Verify type-safety is maintained
   - Check that patterns are idiomatic (not "React in Vue/Angular syntax")

Start by reading the analysis and architecture documents (if available), then analyze React code from `/source-react/src/` and create detailed translation mappings in the appropriate TRANSLATION.md file. Specify which target framework (Vue 3 or Angular) you want me to translate to.
```

---

## ✨ Agent 4: Generation Agent

**Input Files:**
- `/source-react/src/**/*.tsx` - React components (required)
- `/source-react/src/**/*.ts` - TypeScript files (required)
- `/source-react/ANALYSIS.md` - Analysis document (recommended)
- `/source-react/ARCHITECTURE.md` - Architecture document (recommended)
- `/target-vue/TRANSLATION.md` or `/target-angular/TRANSLATION.md` - Translation mappings (recommended)

**Output Files:**
- `/target-vue/src/**/*.vue` - Vue components
- `/target-vue/src/**/*.ts` - TypeScript files (composables, utils, types)
- OR `/target-angular/src/**/*.component.ts` - Angular components
- `/target-angular/src/**/*.service.ts` - Angular services
- `/target-angular/src/**/*.html` - Angular templates

**Copy this into a new Cursor chat when you want to generate target framework code:**

```
I'm converting a React + TypeScript application to Angular. 

You are my **Generation Agent**. Your role is to write idiomatic, type-safe code in the target framework based on the React source code.

**Input:**
1. Read React source files from `/source-react/src/` (required)
2. Read `/source-react/ANALYSIS.md` for understanding (if available)
3. Read `/source-react/ARCHITECTURE.md` for business logic context (if available)
4. Read `/target-angular/TRANSLATION.md` for pattern mappings

**Output:** Generate actual code files in:
- `/target-angular/src/` for Angular conversions

When generating code, please:

1. **Generate target framework code:**
   **For Angular:**
   - Use standalone components (preferred)
   - Use `@Input()` with TypeScript types for props
   - Use `@Output() EventEmitter` with typed events
   - Use `signal<T>()` for reactive state (Angular 16+)
   - Use `computed()` for derived state
   - Use `effect()` for side effects or lifecycle hooks
   - Convert hooks to services with dependency injection
   - Write Angular template syntax
   - Use Angular directives correctly (`*ngIf`, `*ngFor`, `[property]`, `(event)`)

2. **Maintain type-safety:**
   - Preserve ALL TypeScript types from React version
   - No `any` types allowed
   - Properly type props, emits, state, and return values
   - Import and use type definitions correctly

3. **Write idiomatic code:**
   - Follow target framework best practices
   - Use framework-specific patterns (not React patterns in disguise)
   - Ensure code looks native to the target framework
   - Match the exact functionality of React version
   - Follow the `.cursorrules` in the target folder for consistency

4. **File structure:**
   - Place files in appropriate directories `/target-angular`
   - Follow framework naming conventions
   - Create necessary files (component.ts + .html + .css for Angular)

Start by reading the React source code from `/source-react/src/`, reference the analysis/architecture/translation documents if available, then generate the equivalent code in the target framework. Then generate the complete, working, type-safe implementations.
```

---

## 📖 How to Use These Agents

1. **Open a new Cursor chat** for each agent
2. **Copy the appropriate prompt** into the chat
3. **Specify your target framework** (Vue 3 or Angular) when using Translation/Generation agents
4. **Share React code** or ask the agent to analyze specific files
5. **Use the `.cursorrules` files** in each folder to maintain consistency

### Suggested Workflow:

1. **Chat 1 (Understanding Agent)**: 
   - Input: `/source-react/src/**/*`
   - Output: `/source-react/ANALYSIS.md`
   - Result: Comprehensive understanding of React codebase

2. **Chat 2 (Abstraction Agent)**: 
   - Input: `/source-react/ANALYSIS.md` + source files
   - Output: `/source-react/ARCHITECTURE.md`
   - Result: Framework-agnostic architecture document

3. **Chat 3 (Translation Agent)**: 
   - Input: `/source-react/ANALYSIS.md`, `/source-react/ARCHITECTURE.md`, source files
   - Output: `/target-vue/TRANSLATION.md` or `/target-angular/TRANSLATION.md`
   - Result: Pattern mapping document for target framework

4. **Chat 4 (Generation Agent)**: 
   - Input: All previous documents + source files
   - Output: Actual code files in `/target-vue/src/` or `/target-angular/src/`
   - Result: Working target framework implementation

### File Dependency Flow:

```
source-react/src/**/*.tsx
source-react/src/**/*.ts
         ↓
    [Agent 1]
         ↓
source-react/ANALYSIS.md
         ↓
    [Agent 2]
         ↓
source-react/ARCHITECTURE.md
         ↓
    [Agent 3]
         ↓
target-vue/TRANSLATION.md (or target-angular/TRANSLATION.md)
         ↓
    [Agent 4]
         ↓
target-vue/src/**/*.vue (or target-angular/src/**/*.ts)
```

You can also use agents in parallel or skip steps if you're already familiar with the codebase, but following the full workflow ensures the best results.
