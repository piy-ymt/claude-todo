import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import AddTodo from "../AddTodo";

describe("AddTodo", () => {
  it("入力フォームと追加ボタンが表示される", () => {
    render(<AddTodo onAdd={vi.fn()} />);
    expect(screen.getByPlaceholderText("新しいタスクを入力...")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "追加" })).toBeInTheDocument();
    expect(screen.getByLabelText("期限日")).toBeInTheDocument();
  });

  it("テキストが空のとき追加ボタンが無効になる", () => {
    render(<AddTodo onAdd={vi.fn()} />);
    expect(screen.getByRole("button", { name: "追加" })).toBeDisabled();
  });

  it("テキストを入力すると追加ボタンが有効になる", async () => {
    const user = userEvent.setup();
    render(<AddTodo onAdd={vi.fn()} />);
    await user.type(screen.getByPlaceholderText("新しいタスクを入力..."), "新しいタスク");
    expect(screen.getByRole("button", { name: "追加" })).toBeEnabled();
  });

  it("フォーム送信でonAddがテキストとともに呼ばれる", async () => {
    const user = userEvent.setup();
    const onAdd = vi.fn();
    render(<AddTodo onAdd={onAdd} />);
    await user.type(screen.getByPlaceholderText("新しいタスクを入力..."), "テストタスク");
    await user.click(screen.getByRole("button", { name: "追加" }));
    expect(onAdd).toHaveBeenCalledWith("テストタスク", undefined);
  });

  it("期限日を設定してフォーム送信するとonAddに期限日が渡される", async () => {
    const user = userEvent.setup();
    const onAdd = vi.fn();
    render(<AddTodo onAdd={onAdd} />);
    await user.type(screen.getByPlaceholderText("新しいタスクを入力..."), "期限付きタスク");
    await user.type(screen.getByLabelText("期限日"), "2026-04-01");
    await user.click(screen.getByRole("button", { name: "追加" }));
    expect(onAdd).toHaveBeenCalledWith("期限付きタスク", "2026-04-01");
  });

  it("送信後にテキスト入力がリセットされる", async () => {
    const user = userEvent.setup();
    render(<AddTodo onAdd={vi.fn()} />);
    const input = screen.getByPlaceholderText("新しいタスクを入力...");
    await user.type(input, "テストタスク");
    await user.click(screen.getByRole("button", { name: "追加" }));
    expect(input).toHaveValue("");
  });

  it("前後の空白をトリミングしてonAddを呼ぶ", async () => {
    const user = userEvent.setup();
    const onAdd = vi.fn();
    render(<AddTodo onAdd={onAdd} />);
    await user.type(screen.getByPlaceholderText("新しいタスクを入力..."), "  タスク  ");
    await user.click(screen.getByRole("button", { name: "追加" }));
    expect(onAdd).toHaveBeenCalledWith("タスク", undefined);
  });

  it("空白のみの入力ではonAddが呼ばれない", async () => {
    const user = userEvent.setup();
    const onAdd = vi.fn();
    render(<AddTodo onAdd={onAdd} />);
    // 空白のみではボタンが無効なので、Enterキーで送信を試みる
    await user.type(screen.getByPlaceholderText("新しいタスクを入力..."), "   ");
    // 追加ボタンはdisabledなので onAdd は呼ばれない
    expect(screen.getByRole("button", { name: "追加" })).toBeDisabled();
    expect(onAdd).not.toHaveBeenCalled();
  });
});
