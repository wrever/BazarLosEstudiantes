import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { AdminLoginForm } from "@/components/AdminLoginForm";

export const metadata = { title: "Ingresar" };

export default async function AdminLoginPage() {
  const session = await getServerSession(authOptions);
  if (session?.user) redirect("/admin");

  return <AdminLoginForm />;
}
