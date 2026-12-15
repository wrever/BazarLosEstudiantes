"use client";

import { useActionState } from "react";
import type { BusinessInfo } from "@prisma/client";
import { saveBusinessInfo, type ActionState } from "@/app/admin/actions";
import {
  DEFAULT_CONTACT_PHONE,
  DEFAULT_CONTACT_WHATSAPP,
} from "@/lib/phone";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const initial: ActionState = { ok: true };

export function BusinessInfoForm({ info }: { info: BusinessInfo | null }) {
  const [state, action, pending] = useActionState(saveBusinessInfo, initial);

  return (
    <form action={action}>
      <Card className="rounded-2xl border-border/70 shadow-sm">
        <CardHeader>
          <CardTitle className="font-[family-name:var(--font-display)]">
            Datos públicos
          </CardTitle>
          <CardDescription>
            Horarios, ubicación y contacto del catálogo. Teléfono y WhatsApp
            solo aceptan números (móvil chileno).
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          {state?.message ? (
            <div className="md:col-span-2 rounded-xl bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {state.message}
            </div>
          ) : null}

          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="name">Nombre</Label>
            <Input
              id="name"
              name="name"
              required
              defaultValue={info?.name ?? "Bazar Los Estudiantes"}
              className="h-11 rounded-xl"
            />
          </div>
          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="address">Dirección</Label>
            <Input
              id="address"
              name="address"
              required
              defaultValue={
                info?.address ?? "Av. Apoquindo 7490, Las Condes, Santiago"
              }
              className="h-11 rounded-xl"
            />
          </div>
          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="hours">Horarios</Label>
            <Input
              id="hours"
              name="hours"
              required
              defaultValue={info?.hours ?? ""}
              className="h-11 rounded-xl"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="phone">Teléfono</Label>
            <Input
              id="phone"
              name="phone"
              required
              inputMode="tel"
              pattern="[\d\s+()-]+"
              title="Solo números y símbolos de teléfono (+, espacios, guiones)"
              placeholder={DEFAULT_CONTACT_PHONE}
              defaultValue={info?.phone || DEFAULT_CONTACT_PHONE}
              className="h-11 rounded-xl"
              onInput={(e) => {
                const el = e.currentTarget;
                el.value = el.value.replace(/[^\d\s+()-]/g, "");
              }}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="whatsapp">WhatsApp</Label>
            <Input
              id="whatsapp"
              name="whatsapp"
              required
              inputMode="numeric"
              pattern="[\d\s+()-]+"
              title="Solo números (ej. 56954200362 o +56 9 5420 0362)"
              placeholder={DEFAULT_CONTACT_WHATSAPP}
              defaultValue={info?.whatsapp || DEFAULT_CONTACT_WHATSAPP}
              className="h-11 rounded-xl"
              onInput={(e) => {
                const el = e.currentTarget;
                el.value = el.value.replace(/[^\d\s+()-]/g, "");
              }}
            />
            <p className="text-xs text-muted-foreground">
              Se guardará como dígitos internacionales (569…). Número oficial:{" "}
              {DEFAULT_CONTACT_PHONE}
            </p>
          </div>
          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="contactNote">Nota / cómo comprar</Label>
            <Textarea
              id="contactNote"
              name="contactNote"
              required
              defaultValue={
                info?.contactNote ||
                `Consulta por WhatsApp al ${DEFAULT_CONTACT_PHONE} o retira en el local. No hay pago en línea.`
              }
              className="min-h-24 rounded-xl"
            />
          </div>
          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="mapUrl">URL de mapa (opcional)</Label>
            <Input
              id="mapUrl"
              name="mapUrl"
              type="url"
              defaultValue={info?.mapUrl ?? ""}
              className="h-11 rounded-xl"
            />
          </div>
        </CardContent>
        <CardFooter>
          <Button type="submit" disabled={pending} className="rounded-full px-6">
            {pending ? "Guardando…" : "Guardar"}
          </Button>
        </CardFooter>
      </Card>
    </form>
  );
}
