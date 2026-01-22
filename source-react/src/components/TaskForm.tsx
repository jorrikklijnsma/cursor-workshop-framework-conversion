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

export default TaskForm