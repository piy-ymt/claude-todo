import { Todo } from "@/app/page";
import TodoItem from "./TodoItem";

interface TodoListProps {
  todos: Todo[];
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onEdit: (id: string, text: string) => void;
}

export default function TodoList({
  todos,
  onToggle,
  onDelete,
  onEdit,
}: TodoListProps) {
  if (todos.length === 0) {
    return (
      <p className="text-center text-gray-400 py-12">
        タスクがありません
      </p>
    );
  }

  return (
    <ul>
      {todos.map((todo, index) => (
        <li key={todo.id} className={index !== 0 ? "border-t border-gray-100" : ""}>
          <TodoItem
            todo={todo}
            onToggle={onToggle}
            onDelete={onDelete}
            onEdit={onEdit}
          />
        </li>
      ))}
    </ul>
  );
}
