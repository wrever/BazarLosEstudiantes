import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { ChangePasswordForm } from "@/components/ChangePasswordForm";

export const metadata = { title: "Cuenta" };

export default async function AccountPage() {
  const session = await getServerSession(authOptions);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Cuenta</h1>
        <p className="text-muted-foreground">
          Acceso al panel
          {session?.user?.email ? (
            <>
              {" "}
              · <span className="font-medium text-foreground">{session.user.email}</span>
            </>
          ) : null}
        </p>
      </div>
      <ChangePasswordForm />
    </div>
  );
}
