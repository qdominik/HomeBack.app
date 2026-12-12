"use client";

import { useRef, type FormEvent } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export function ShoppingNameForm({ label, submitLabel, initialValue, limit, disabled, submit }: {
  label: string;
  submitLabel: string;
  initialValue?: string;
  limit: number;
  disabled: boolean;
  submit: (name: string, id: string, done: () => void) => void;
}) {
  const request = useRef<{ name: string; id: string } | null>(null);
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const input = form.elements.namedItem("name") as HTMLInputElement;
    const name = input.value.trim();
    if (!name || disabled) return;
    if (request.current?.name !== name) request.current = { name, id: crypto.randomUUID() };
    submit(name, request.current.id, () => {
      request.current = null;
      form.reset();
    });
  }
  return (
    <form className="flex items-center gap-2" onSubmit={handleSubmit}>
      <Input aria-label={label} autoComplete="off" className="min-w-0 flex-1" disabled={disabled}
        defaultValue={initialValue} maxLength={limit} name="name" placeholder={label} required />
      <Button disabled={disabled} type="submit">{submitLabel}</Button>
    </form>
  );
}
