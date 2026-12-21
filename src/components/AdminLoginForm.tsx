"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { BrandLogo } from "@/components/BrandLogo";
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

export function AdminLoginForm() {
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setLoading(true);
    const form = new FormData(e.currentTarget);
    const email = String(form.get("email") ?? "");
    const password = String(form.get("password") ?? "");

    const res = await signIn("credentials", {
      email,
      password,
      redirect: false,
      callbackUrl: "/admin",
    });

    if (res?.error || !res?.ok) {
      setLoading(false);
      setError("Correo o contraseña incorrectos.");
      return;
    }

    // Navegación completa para que la cookie de sesión quede aplicada
    // antes de entrar al dashboard.
    window.location.assign("/admin");
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center px-4 py-10">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_#c8ebe3_0%,_transparent_55%)]" />
      <Card className="relative w-full max-w-md animate-rise rounded-3xl border-border/70 shadow-lg">
        <CardHeader className="space-y-4 text-center">
          <div className="mx-auto">
            <BrandLogo height={52} priority />
          </div>
          <CardTitle className="font-[family-name:var(--font-display)] text-2xl">
            Ingresar al panel
          </CardTitle>
          <CardDescription>
            Solo para la encargada del Bazar Los Estudiantes.
          </CardDescription>
        </CardHeader>
        <form onSubmit={onSubmit}>
          <CardContent className="space-y-4">
            {error ? (
              <div className="rounded-xl bg-destructive/10 px-3 py-2 text-sm text-destructive">
                {error}
              </div>
            ) : null}
            <div className="space-y-2">
              <Label htmlFor="email">Correo</Label>
              <Input
                id="email"
                name="email"
                type="email"
                required
                autoComplete="username"
                placeholder="correo@ejemplo.cl"
                className="h-11 rounded-xl"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Contraseña</Label>
              <Input
                id="password"
                name="password"
                type="password"
                required
                autoComplete="current-password"
                className="h-11 rounded-xl"
              />
            </div>
          </CardContent>
          <CardFooter className="flex flex-col gap-3">
            <Button
              type="submit"
              disabled={loading}
              className="h-11 w-full rounded-full"
            >
              {loading ? "Entrando…" : "Entrar"}
            </Button>
            <Link
              href="/"
              className="text-center text-sm text-muted-foreground hover:text-foreground"
            >
              ← Volver al catálogo
            </Link>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
