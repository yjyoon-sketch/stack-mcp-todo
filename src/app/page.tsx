"use client";

import { useState, useEffect } from "react";
import { Text } from "@teamsparta/stack-text";
import { TextInput } from "@teamsparta/stack-input";
import { Button } from "@teamsparta/stack-button";
import * as Checkbox from "@teamsparta/stack-checkbox";
import { FlexV2 } from "@teamsparta/stack-flex";
import { vars } from "@teamsparta/stack-tokens";
import { supabase } from "@/lib/supabase";

interface Todo {
  id: string;
  title: string;
  is_completed: boolean;
  created_at: string;
}

export default function Home() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // Read: 앱 시작 시 목록 불러오기
  useEffect(() => {
    const fetchTodos = async () => {
      const { data, error } = await supabase
        .from("todos")
        .select("*")
        .order("created_at", { ascending: true });

      if (!error && data) setTodos(data);
      setLoading(false);
    };
    fetchTodos();
  }, []);

  // Create: DB에 새 항목 저장
  const handleAdd = async () => {
    if (!inputValue.trim()) return;

    const { data, error } = await supabase
      .from("todos")
      .insert({ title: inputValue.trim() })
      .select()
      .single();

    if (!error && data) {
      setTodos((prev) => [...prev, data]);
      setInputValue("");
    }
  };

  // Update: 완료 상태 토글
  const handleToggle = async (id: string, current: boolean) => {
    const { error } = await supabase
      .from("todos")
      .update({ is_completed: !current })
      .eq("id", id);

    if (!error) {
      setTodos((prev) =>
        prev.map((todo) =>
          todo.id === id ? { ...todo, is_completed: !current } : todo
        )
      );
    }
  };

  // Delete: DB에서 삭제
  const handleDelete = async (id: string) => {
    const { error } = await supabase.from("todos").delete().eq("id", id);

    if (!error) {
      setTodos((prev) => prev.filter((todo) => todo.id !== id));
    }
  };

  return (
    <FlexV2
      direction="column"
      gap={24}
      style={{
        maxWidth: 480,
        margin: "0 auto",
        padding: 32,
      }}
    >
      <Text as="h1" font="subTitle2" color={vars.text.primary}>
        나의 할 일
      </Text>

      <FlexV2 direction="row" gap={12} align="center">
        <div style={{ flex: 1 }}>
          <TextInput
            placeholder="할 일을 입력하세요"
            value={inputValue}
            onValueChange={setInputValue}
            onKeyDown={(e: React.KeyboardEvent) => {
              if (e.key === "Enter") handleAdd();
            }}
          />
        </div>
        <Button colorScheme="primary" onClick={handleAdd}>
          추가
        </Button>
      </FlexV2>

      {loading ? (
        <Text as="p" font="bodyCompact" color={vars.text.tertiary}>
          불러오는 중...
        </Text>
      ) : (
        <FlexV2 direction="column" gap={8}>
          {todos.map((todo) => (
            <FlexV2
              key={todo.id}
              direction="row"
              justify="between"
              align="center"
              onMouseEnter={() => setHoveredId(todo.id)}
              onMouseLeave={() => setHoveredId(null)}
              style={{
                padding: 12,
                borderRadius: 8,
                background: vars.background.subtle,
                border: `1px solid ${hoveredId === todo.id ? vars.line.clickable : "transparent"}`,
              }}
            >
              <Checkbox.Root
                checked={todo.is_completed}
                onCheckedChange={() => handleToggle(todo.id, todo.is_completed)}
              >
                <Checkbox.Control />
                <Checkbox.Label
                  color={
                    todo.is_completed
                      ? vars.text.quaternary
                      : vars.text.primary
                  }
                  style={{
                    textDecoration: todo.is_completed ? "line-through" : "none",
                  }}
                >
                  {todo.title}
                </Checkbox.Label>
              </Checkbox.Root>
              <Button
                variant="outline"
                colorScheme="error"
                size="sm"
                onClick={() => handleDelete(todo.id)}
                style={{ color: vars.status.error.default }}
              >
                삭제
              </Button>
            </FlexV2>
          ))}
        </FlexV2>
      )}
    </FlexV2>
  );
}
