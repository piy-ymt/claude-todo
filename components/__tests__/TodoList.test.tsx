import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import TodoList from "../TodoList";
import { Todo } from "@/app/page";

const makeTodo = (overrides: Partial<Todo> = {}): Todo => ({
  id: "1",
  text: "タスク",
  completed: false,
  createdAt: 1000000,
  ...overrides,
});

describe("TodoList", () => {
  it("Todoが0件のとき「タスクがありません」が表示される", () => {
    render(
      <TodoList
        todos={[]}
        onToggle={vi.fn()}
        onDelete={vi.fn()}
        onEdit={vi.fn()}
      />
    );
    expect(screen.getByText("タスクがありません")).toBeInTheDocument();
  });

  it("Todoがある場合はリスト項目が表示される", () => {
    const todos = [makeTodo({ id: "1", text: "タスク1" })];
    render(
      <TodoList
        todos={todos}
        onToggle={vi.fn()}
        onDelete={vi.fn()}
        onEdit={vi.fn()}
      />
    );
    expect(screen.getByText("タスク1")).toBeInTheDocument();
    expect(screen.queryByText("タスクがありません")).not.toBeInTheDocument();
  });

  it("複数のTodoがすべて表示される", () => {
    const todos = [
      makeTodo({ id: "1", text: "タスク1" }),
      makeTodo({ id: "2", text: "タスク2" }),
      makeTodo({ id: "3", text: "タスク3" }),
    ];
    render(
      <TodoList
        todos={todos}
        onToggle={vi.fn()}
        onDelete={vi.fn()}
        onEdit={vi.fn()}
      />
    );
    expect(screen.getByText("タスク1")).toBeInTheDocument();
    expect(screen.getByText("タスク2")).toBeInTheDocument();
    expect(screen.getByText("タスク3")).toBeInTheDocument();
  });

  it("Todoの件数分のリスト項目がレンダリングされる", () => {
    const todos = [
      makeTodo({ id: "1", text: "タスク1" }),
      makeTodo({ id: "2", text: "タスク2" }),
    ];
    render(
      <TodoList
        todos={todos}
        onToggle={vi.fn()}
        onDelete={vi.fn()}
        onEdit={vi.fn()}
      />
    );
    const listItems = screen.getAllByRole("listitem");
    expect(listItems).toHaveLength(2);
  });
});
