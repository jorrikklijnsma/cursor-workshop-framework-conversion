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

export default TaskItem