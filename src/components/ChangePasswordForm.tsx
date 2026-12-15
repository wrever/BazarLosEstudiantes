"use client";

import { useActionState, useEffect, useRef } from "react";
import { changePassword, type ActionState } from "@/app/admin/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const initial: ActionState = { ok: true };

export function ChangePasswordForm() {
  const [state, action, pending] = useActionState(changePassword, initial);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state?.ok && state.message?.startsWith("Contraseña actualizada")) {
      formRef.current?.reset();
    }
  }, [state]);

  return (
    <form ref={formRef} action={action}>
      <Card className="rounded-2xl border-border/70 shadow-sm">
        <CardHeader>
          <CardTitle className="font-[family-name:var(--font-display)]">
            Cambiar contraseña
          </CardTitle>
          <CardDescription>
            Se actualiza al tiro en el panel. No se envía correo.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid max-w-md gap-4">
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

          <div className="space-y-2">
            <Label htmlFor="currentPassword">Contraseña actual</Label>
            <Input
              id="currentPassword"
              name="currentPassword"
              type="password"
              required
              autoComplete="current-password"
              className="h-11 rounded-xl"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="newPassword">Nueva contraseña</Label>
            <Input
              id="newPassword"
              name="newPassword"
              type="password"
              required
              minLength={6}
              autoComplete="new-password"
              className="h-11 rounded-xl"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="confirmPassword">Confirmar nueva</Label>
            <Input
              id="confirmPassword"
              name="confirmPassword"
              type="password"
              required
              minLength={6}
              autoComplete="new-password"
              className="h-11 rounded-xl"
            />
          </div>
        </CardContent>
        <CardFooter>
          <Button type="submit" disabled={pending} className="rounded-full px-6">
            {pending ? "Guardando…" : "Actualizar contraseña"}
          </Button>
        </CardFooter>
      </Card>
    </form>
  );
}
