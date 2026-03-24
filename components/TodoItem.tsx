"use client";

import { useState } from "react";
import { Todo } from "@/app/page";

interface TodoItemProps {
  todo: Todo;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onEdit: (id: string, text: string, dueDate?: string) => void;
}

function getDueDateStyle(dueDate: string, completed: boolean): string {
  if (completed) return "text-gray-400";
  const today = new Date().toISOString().slice(0, 10);
  if (dueDate < today) return "text-red-500 font-medium";
  if (dueDate === today) return "text-orange-500 font-medium";
  return "text-blue-400";
}

function formatDueDate(dueDate: string): string {
  const [, m, d] = dueDate.split("-");
  return `${parseInt(m)}月${parseInt(d)}日`;
}

export default function TodoItem({
  todo,
  onToggle,
  onDelete,
  onEdit,
}: TodoItemProps) {
  const [editing, setEditing] = useState(false);
  const [editValue, setEditValue] = useState(todo.text);
  const [editDueDate, setEditDueDate] = useState(todo.dueDate ?? "");

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = editValue.trim();
    if (!trimmed) return;
    onEdit(todo.id, trimmed, editDueDate || undefined);
    setEditing(false);
  };

  const handleEditCancel = () => {
    setEditValue(todo.text);
    setEditDueDate(todo.dueDate ?? "");
    setEditing(false);
  };

  return (
    <div className="flex items-center gap-3 px-4 py-3 group hover:bg-gray-50 transition-colors">
      <button
        onClick={() => onToggle(todo.id)}
        className={`w-5 h-5 rounded-full border-2 flex-shrink-0 flex items-center justify-center transition-colors ${
          todo.completed
            ? "bg-indigo-500 border-indigo-500"
            : "border-gray-300 hover:border-indigo-400"
        }`}
        aria-label={todo.completed ? "未完了にする" : "完了にする"}
      >
        {todo.completed && (
          <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        )}
      </button>

      {editing ? (
        <form onSubmit={handleEditSubmit} className="flex-1 flex gap-2 flex-wrap">
          <input
            autoFocus
            value={editValue}
            onChange={(e) => setEditValue(e.target.value)}
            className="flex-1 px-2 py-1 border border-indigo-300 rounded focus:outline-none focus:ring-2 focus:ring-indigo-400 text-sm"
          />
          <input
            type="date"
            value={editDueDate}
            onChange={(e) => setEditDueDate(e.target.value)}
            className="px-2 py-1 border border-indigo-300 rounded focus:outline-none focus:ring-2 focus:ring-indigo-400 text-sm text-gray-600"
            aria-label="期限日"
          />
          <button
            type="submit"
            className="text-xs px-2 py-1 bg-indigo-600 text-white rounded hover:bg-indigo-700"
          >
            保存
          </button>
          <button
            type="button"
            onClick={handleEditCancel}
            className="text-xs px-2 py-1 bg-gray-200 text-gray-600 rounded hover:bg-gray-300"
          >
            キャンセル
          </button>
        </form>
      ) : (
        <>
          <div className="flex-1 flex flex-col gap-0.5 min-w-0">
            <span
              className={`text-sm ${
                todo.completed ? "line-through text-gray-400" : "text-gray-700"
              }`}
            >
              {todo.text}
            </span>
            {todo.dueDate && (
              <span className={`text-xs ${getDueDateStyle(todo.dueDate, todo.completed)}`}>
                期限: {formatDueDate(todo.dueDate)}
              </span>
            )}
          </div>

          <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              onClick={() => setEditing(true)}
              className="p-1.5 text-gray-400 hover:text-indigo-500 rounded transition-colors"
              aria-label="編集"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
            </button>
            <button
              onClick={() => onDelete(todo.id)}
              className="p-1.5 text-gray-400 hover:text-red-500 rounded transition-colors"
              aria-label="削除"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          </div>
        </>
      )}
    </div>
  );
}
