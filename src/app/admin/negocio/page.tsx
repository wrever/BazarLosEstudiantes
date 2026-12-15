import { BusinessInfoForm } from "@/components/BusinessInfoForm";
import { prisma } from "@/lib/prisma";

export const metadata = { title: "Negocio" };

type SearchParams = Promise<{ ok?: string }>;

export default async function BusinessPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const info = await prisma.businessInfo.findUnique({ where: { id: 1 } });

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">
          Información del negocio
        </h1>
        <p className="text-muted-foreground">
          Solo publica datos que Sandra autorice mostrar. Contacto oficial: +56
          9 5420 0362.
        </p>
      </div>
      {params.ok === "1" ? (
        <div className="rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
          Datos del negocio guardados.
        </div>
      ) : null}
      <BusinessInfoForm info={info} />
    </div>
  );
}
