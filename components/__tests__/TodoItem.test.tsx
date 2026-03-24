import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import TodoItem from "../TodoItem";
import { Todo } from "@/app/page";

const baseTodo: Todo = {
  id: "1",
  text: "テストタスク",
  completed: false,
  createdAt: 1000000,
};

describe("TodoItem", () => {
  describe("表示", () => {
    it("タスクのテキストが表示される", () => {
      render(
        <TodoItem
          todo={baseTodo}
          onToggle={vi.fn()}
          onDelete={vi.fn()}
          onEdit={vi.fn()}
        />
      );
      expect(screen.getByText("テストタスク")).toBeInTheDocument();
    });

    it("未完了タスクにはline-throughが適用されない", () => {
      render(
        <TodoItem
          todo={baseTodo}
          onToggle={vi.fn()}
          onDelete={vi.fn()}
          onEdit={vi.fn()}
        />
      );
      const text = screen.getByText("テストタスク");
      expect(text).not.toHaveClass("line-through");
    });

    it("完了済みタスクにはline-throughが適用される", () => {
      render(
        <TodoItem
          todo={{ ...baseTodo, completed: true }}
          onToggle={vi.fn()}
          onDelete={vi.fn()}
          onEdit={vi.fn()}
        />
      );
      const text = screen.getByText("テストタスク");
      expect(text).toHaveClass("line-through");
    });

    it("dueDateがない場合は期限が表示されない", () => {
      render(
        <TodoItem
          todo={baseTodo}
          onToggle={vi.fn()}
          onDelete={vi.fn()}
          onEdit={vi.fn()}
        />
      );
      expect(screen.queryByText(/期限:/)).not.toBeInTheDocument();
    });

    it("dueDateがある場合は期限が表示される", () => {
      render(
        <TodoItem
          todo={{ ...baseTodo, dueDate: "2026-04-15" }}
          onToggle={vi.fn()}
          onDelete={vi.fn()}
          onEdit={vi.fn()}
        />
      );
      expect(screen.getByText("期限: 4月15日")).toBeInTheDocument();
    });

    it("完了ボタンのaria-labelが未完了タスクでは「完了にする」", () => {
      render(
        <TodoItem
          todo={baseTodo}
          onToggle={vi.fn()}
          onDelete={vi.fn()}
          onEdit={vi.fn()}
        />
      );
      expect(screen.getByRole("button", { name: "完了にする" })).toBeInTheDocument();
    });

    it("完了ボタンのaria-labelが完了済みタスクでは「未完了にする」", () => {
      render(
        <TodoItem
          todo={{ ...baseTodo, completed: true }}
          onToggle={vi.fn()}
          onDelete={vi.fn()}
          onEdit={vi.fn()}
        />
      );
      expect(screen.getByRole("button", { name: "未完了にする" })).toBeInTheDocument();
    });
  });

  describe("期限日のスタイル", () => {
    beforeEach(() => {
      vi.useFakeTimers();
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    it("過去の期限日は赤色で表示される", () => {
      vi.setSystemTime(new Date("2026-03-24"));
      render(
        <TodoItem
          todo={{ ...baseTodo, dueDate: "2026-03-20" }}
          onToggle={vi.fn()}
          onDelete={vi.fn()}
          onEdit={vi.fn()}
        />
      );
      const dueDateEl = screen.getByText("期限: 3月20日");
      expect(dueDateEl).toHaveClass("text-red-500");
    });

    it("当日の期限日はオレンジ色で表示される", () => {
      vi.setSystemTime(new Date("2026-03-24"));
      render(
        <TodoItem
          todo={{ ...baseTodo, dueDate: "2026-03-24" }}
          onToggle={vi.fn()}
          onDelete={vi.fn()}
          onEdit={vi.fn()}
        />
      );
      const dueDateEl = screen.getByText("期限: 3月24日");
      expect(dueDateEl).toHaveClass("text-orange-500");
    });

    it("未来の期限日は青色で表示される", () => {
      vi.setSystemTime(new Date("2026-03-24"));
      render(
        <TodoItem
          todo={{ ...baseTodo, dueDate: "2026-04-01" }}
          onToggle={vi.fn()}
          onDelete={vi.fn()}
          onEdit={vi.fn()}
        />
      );
      const dueDateEl = screen.getByText("期限: 4月1日");
      expect(dueDateEl).toHaveClass("text-blue-400");
    });

    it("完了済みタスクの期限日はグレーで表示される", () => {
      vi.setSystemTime(new Date("2026-03-24"));
      render(
        <TodoItem
          todo={{ ...baseTodo, completed: true, dueDate: "2026-03-20" }}
          onToggle={vi.fn()}
          onDelete={vi.fn()}
          onEdit={vi.fn()}
        />
      );
      const dueDateEl = screen.getByText("期限: 3月20日");
      expect(dueDateEl).toHaveClass("text-gray-400");
    });
  });

  describe("操作", () => {
    it("完了ボタンをクリックするとonToggleがIDとともに呼ばれる", async () => {
      const user = userEvent.setup();
      const onToggle = vi.fn();
      render(
        <TodoItem
          todo={baseTodo}
          onToggle={onToggle}
          onDelete={vi.fn()}
          onEdit={vi.fn()}
        />
      );
      await user.click(screen.getByRole("button", { name: "完了にする" }));
      expect(onToggle).toHaveBeenCalledWith("1");
    });

    it("削除ボタンをクリックするとonDeleteがIDとともに呼ばれる", async () => {
      const user = userEvent.setup();
      const onDelete = vi.fn();
      render(
        <TodoItem
          todo={baseTodo}
          onToggle={vi.fn()}
          onDelete={onDelete}
          onEdit={vi.fn()}
        />
      );
      await user.click(screen.getByRole("button", { name: "削除" }));
      expect(onDelete).toHaveBeenCalledWith("1");
    });
  });

  describe("編集", () => {
    it("編集ボタンをクリックすると編集フォームが表示される", async () => {
      const user = userEvent.setup();
      render(
        <TodoItem
          todo={baseTodo}
          onToggle={vi.fn()}
          onDelete={vi.fn()}
          onEdit={vi.fn()}
        />
      );
      await user.click(screen.getByRole("button", { name: "編集" }));
      expect(screen.getByRole("button", { name: "保存" })).toBeInTheDocument();
      expect(screen.getByRole("button", { name: "キャンセル" })).toBeInTheDocument();
    });

    it("編集フォームの初期値にタスクのテキストが入る", async () => {
      const user = userEvent.setup();
      render(
        <TodoItem
          todo={baseTodo}
          onToggle={vi.fn()}
          onDelete={vi.fn()}
          onEdit={vi.fn()}
        />
      );
      await user.click(screen.getByRole("button", { name: "編集" }));
      // 編集中はテキスト入力にフォーカスされる
      const inputs = screen.getAllByRole("textbox");
      expect(inputs[0]).toHaveValue("テストタスク");
    });

    it("テキストを変更して保存するとonEditが新しいテキストで呼ばれる", async () => {
      const user = userEvent.setup();
      const onEdit = vi.fn();
      render(
        <TodoItem
          todo={baseTodo}
          onToggle={vi.fn()}
          onDelete={vi.fn()}
          onEdit={onEdit}
        />
      );
      await user.click(screen.getByRole("button", { name: "編集" }));
      const textInput = screen.getAllByRole("textbox")[0];
      await user.clear(textInput);
      await user.type(textInput, "更新されたタスク");
      await user.click(screen.getByRole("button", { name: "保存" }));
      expect(onEdit).toHaveBeenCalledWith("1", "更新されたタスク", undefined);
    });

    it("キャンセルをクリックすると編集フォームが閉じる", async () => {
      const user = userEvent.setup();
      render(
        <TodoItem
          todo={baseTodo}
          onToggle={vi.fn()}
          onDelete={vi.fn()}
          onEdit={vi.fn()}
        />
      );
      await user.click(screen.getByRole("button", { name: "編集" }));
      await user.click(screen.getByRole("button", { name: "キャンセル" }));
      expect(screen.getByText("テストタスク")).toBeInTheDocument();
      expect(screen.queryByRole("button", { name: "保存" })).not.toBeInTheDocument();
    });

    it("キャンセル後にテキストが元の値に戻る", async () => {
      const user = userEvent.setup();
      render(
        <TodoItem
          todo={baseTodo}
          onToggle={vi.fn()}
          onDelete={vi.fn()}
          onEdit={vi.fn()}
        />
      );
      await user.click(screen.getByRole("button", { name: "編集" }));
      const textInput = screen.getAllByRole("textbox")[0];
      await user.clear(textInput);
      await user.type(textInput, "変更後のテキスト");
      await user.click(screen.getByRole("button", { name: "キャンセル" }));
      expect(screen.getByText("テストタスク")).toBeInTheDocument();
    });

    it("空のテキストで保存しようとしてもonEditが呼ばれない", async () => {
      const user = userEvent.setup();
      const onEdit = vi.fn();
      render(
        <TodoItem
          todo={baseTodo}
          onToggle={vi.fn()}
          onDelete={vi.fn()}
          onEdit={onEdit}
        />
      );
      await user.click(screen.getByRole("button", { name: "編集" }));
      const textInput = screen.getAllByRole("textbox")[0];
      await user.clear(textInput);
      await user.click(screen.getByRole("button", { name: "保存" }));
      expect(onEdit).not.toHaveBeenCalled();
    });

    it("期限日付きタスクを編集してonEditに期限日が渡される", async () => {
      const user = userEvent.setup();
      const onEdit = vi.fn();
      render(
        <TodoItem
          todo={{ ...baseTodo, dueDate: "2026-04-01" }}
          onToggle={vi.fn()}
          onDelete={vi.fn()}
          onEdit={onEdit}
        />
      );
      await user.click(screen.getByRole("button", { name: "編集" }));
      await user.click(screen.getByRole("button", { name: "保存" }));
      expect(onEdit).toHaveBeenCalledWith("1", "テストタスク", "2026-04-01");
    });
  });
});
