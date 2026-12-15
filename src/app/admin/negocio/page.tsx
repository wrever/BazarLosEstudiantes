import { BusinessInfoForm } from "@/components/BusinessInfoForm";
import { prisma } from "@/lib/prisma";

export const metadata = { title: "Negocio" };

export default async function BusinessPage() {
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
      <BusinessInfoForm info={info} />
    </div>
  );
}
