# Framework Conversie

> **Moeilijkheidsgraad:** 3/5  
> **Focus:** Architecture and code abstraction

## 🎯 Wat is het Idee?

Je gaat een werkende React + TypeScript applicatie omzetten naar Vue 3 + TypeScript met behulp van AI-assisted development in Cursor. Door een gestructureerde workflow te volgen, leer je hoe je code abstraheert, architectuur overbrengt en vervolgens idiomatisch opnieuw genereert in een ander framework.

## 🤔 Waarom Dit Project?

Dit project leert je essentiële skills voor modern AI-assisted development:

- **Architectuur abstraheren:** Je leert code te begrijpen op conceptueel niveau, los van framework-specifieke implementatie details
- **AI effectief instructeren:** Door custom rules en prompts te schrijven, train je AI om complexe transformaties uit te voeren
- **Cross-framework denken:** Je ontwikkelt begrip van onderliggende patronen die alle frameworks delen
- **TypeScript migratie:** Leer hoe je type-safe code converteert tussen frameworks
- **Praktische toepassing:** Deze skills zijn direct bruikbaar wanneer je legacy code moet migreren, codebases moet moderniseren, of tussen projecten met verschillende tech stacks moet schakelen

## 📋 Wat Houdt Dit In?

**De opdracht:**
Converteer de Todo applicatie in `/source-react` naar een volledig werkende Vue 3 + TypeScript applicatie in `/target-vue`.

**De workflow:**
1. **Begrijpen** - Analyseer de React + TypeScript code en identificeer de kernfunctionaliteit
2. **Abstraheren** - Extraheer de business logic en architectuur los van React-specifieke concepten
3. **Vertalen** - Map React patterns naar Vue 3 best practices (hooks → Composition API, props → props, state → reactive)
4. **Genereren** - Laat AI de nieuwe Vue + TypeScript code schrijven op basis van jouw instructies

**Eindresultaat:**
Een werkende Vue 3 + TypeScript applicatie die exact dezelfde functionaliteit biedt als de React versie, maar idiomatisch geschreven in Vue met Composition API en volledige type-safety.

## 🚀 Aan de Slag

### Technische Setup

**Vereisten:**
- Node.js 22+
- npm of yarn
- Cursor editor

**Installatie:**
```bash
# Clone de repository
git clone [repo-url]
cd cursor-workshop-framework-conversion

# Installeer dependencies voor React source app
cd source-react
npm install
npm run dev  # Bekijk de originele app op http://localhost:5173

# In een nieuwe terminal: setup Vue target
cd ../target-vue
npm install
npm run dev  # Start op http://localhost:5174
```

### Cognitieve Setup

**Mindset:**
Dit is geen race om code te kopiëren. Focus op het *begrijpen* van de architectuur en het *instrueren* van AI. De kwaliteit van je `.cursorrules` en prompts bepaalt de kwaliteit van de output.

**Suggesties om te starten:**
1. **Verken de React app** - Run hem, klik rond, bekijk alle bestanden en begrijp de TypeScript types
2. **Maak een architectuur document** - Schrijf in natuurlijke taal wat de app doet en hoe components samenwerken
3. **Creëer `.cursorrules`** - Definieer de 4-stappen workflow met concrete instructies voor TypeScript conversie
4. **Start incrementeel** - Begin met één simpel component en valideer de aanpak

## 📦 Wat Zit er in Deze Repo?

**Project structuur:**
```
/source-react          # Werkende React + TypeScript Todo app
  /src
    types.ts           # Type definities (Task, FilterType)
    /components        # TaskList, TaskItem, TaskForm, FilterBar
    /hooks             # useTasks hook met types
    /utils             # Helper functies met types
  tsconfig.json        # TypeScript configuratie
  
/target-vue            # Lege Vue 3 + TypeScript scaffold
  /src                 # Klaar om gevuld te worden
  tsconfig.json        # TypeScript configuratie
  vite-env.d.ts        # Vue type declarations

/target-angular        # Placeholder voor advanced participants
```

**Source React app bevat:**
- ✅ Todo items toevoegen, verwijderen, togglen
- ✅ Filter op status (all/active/completed)
- ✅ LocalStorage persistence
- ✅ Custom hook voor state management
- ✅ Component compositie patterns
- ✅ Volledige TypeScript type-safety
- ✅ Interface definities voor Task en FilterType

**Beschikbare tooling:**
- Vite voor beide projecten (snelle hot reload)
- TypeScript strict mode
- ESLint configuratie
- React 19 + TypeScript (source) en Vue 3 + TypeScript (target)

**Handige commando's:**
```bash
# In source-react/
npm run dev          # Start React app
npm run build        # TypeScript check + build

# In target-vue/
npm run dev          # Start Vue app (port 5174)
npm run build        # TypeScript check + build
```

## 🎯 Doel van het Project

**Primair doel:**
Een volledig werkende Vue 3 + TypeScript applicatie die feature-pariteit heeft met de React versie.

**Success criteria:**
- ✅ Alle components zijn geconverteerd naar Vue SFC (Single File Components) met TypeScript
- ✅ Composition API wordt gebruikt (geen Options API)
- ✅ Type-safety is behouden (geen `any` types!)
- ✅ Interfaces en types zijn correct gedefinieerd
- ✅ LocalStorage functionaliteit werkt identiek
- ✅ Filtering werkt zoals in React versie
- ✅ Code is idiomatisch Vue (niet "React in Vue syntax")

**Bonus challenges:**
- Converteer ook naar Angular met TypeScript (gebruik `/target-angular`)
- Voeg extra type-safety toe (branded types, discriminated unions)
- Implementeer Pinia met TypeScript voor state management

## 💡 Tips voor Cursor

**Effectief prompten:**
- Wees specifiek over wat je wilt: "Convert this React component to Vue 3 using Composition API with `<script setup lang="ts">` syntax"
- Geef context over types: "This component receives `Task[]` as props and emits a delete event with task id: string"
- Vraag om uitleg: "Explain how you mapped the TypeScript interfaces from React to Vue"

**TypeScript conversie tips:**
- React props interface → Vue `defineProps<Props>()`
- React event handlers → Vue `defineEmits<Emits>()`
- React useState<T> → Vue ref<T> / reactive<T>
- React custom hook return type → Vue composable return type

**Veelvoorkomende uitdagingen:**
- **AI genereert Options API** → Specificeer expliciet "use Composition API with script setup and TypeScript"
- **Types zijn te breed** → Vraag AI om specifieke type definities te behouden
- **Props/events typing onduidelijk** → Vraag AI eerst om de type signatures te analyseren
- **Code werkt niet** → Check TypeScript errors met `npm run build`
- **Te veel in één keer** → Converteer één component tegelijk en test type-safety

**Voorbeeldprompt:**
```
Analyze the TaskList.tsx component and:
1. Identify its TypeScript interfaces for props and events
2. Map React types to Vue 3 Composition API equivalents
3. Generate a Vue SFC using <script setup lang="ts"> syntax
4. Preserve all type-safety including prop types and emit signatures
5. Ensure the Task interface is imported from types
```

## 📚 Resources

- [Vue 3 Composition API Docs](https://vuejs.org/guide/extras/composition-api-faq.html)
- [Vue 3 TypeScript Guide](https://vuejs.org/guide/typescript/overview.html)
- [React to Vue Migration Guide](https://vuejs.org/guide/extras/ways-of-using-vue.html)
- [Cursor Documentation](https://docs.cursor.com)

## ✅ Checklist

Gebruik deze checklist om je voortgang bij te houden:

- [ ] React app draait en je begrijpt de functionaliteit en types
- [ ] `.cursorrules` bestand aangemaakt met TypeScript conversie workflow
- [ ] Architectuur en type structuur gedocumenteerd
- [ ] Types file (types.ts) geconverteerd naar Vue project
- [ ] Eerste component (bijv. TaskItem) succesvol geconverteerd met types
- [ ] State management (useTasks hook) omgezet naar Vue composable met types
- [ ] Alle components geconverteerd en type-safe
- [ ] LocalStorage persistence werkt in Vue versie
- [ ] Filter functionaliteit werkt identiek
- [ ] TypeScript build succesvol (`npm run build`)
- [ ] Code review: is het idiomatisch Vue + TypeScript?
- [ ] App gedeploy of demo-klaar

---

**Vragen?** Neem contact op met Jorrik of de andere workshop organisatoren.

**Tip:** De kwaliteit van je conversie hangt af van hoe goed je AI instrueert over TypeScript patronen. Investeer tijd in goede `.cursorrules` die type-safety waarborgen!