"use client";

import { useActionState, useEffect, useRef } from "react";
import { createCategory, type ActionState } from "@/app/admin/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const initial: ActionState = { ok: true };

export function CategoryCreateForm() {
  const [state, action, pending] = useActionState(createCategory, initial);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state?.ok && state.message === "Categoría creada.") {
      formRef.current?.reset();
    }
  }, [state]);

  return (
    <div className="space-y-3">
      {state?.message ? (
        <div
          className={
            state.ok
              ? "rounded-xl bg-emerald-50 px-3 py-2 text-sm text-emerald-900"
              : "rounded-xl bg-destructive/10 px-3 py-2 text-sm text-destructive"
          }
        >
          {state.message}
        </div>
      ) : null}
      <form
        ref={formRef}
        action={action}
        className="flex flex-wrap gap-2"
      >
        <Input
          name="name"
          placeholder="Nombre de categoría"
          required
          className="max-w-xs rounded-xl"
        />
        <Button
          type="submit"
          variant="outline"
          disabled={pending}
          className="rounded-full"
        >
          {pending ? "Agregando…" : "Agregar"}
        </Button>
      </form>
    </div>
  );
}
