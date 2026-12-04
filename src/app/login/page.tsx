import { redirect } from "next/navigation";
import { connection } from "next/server";
import { authConfig } from "@/auth/config";
import { LoginScreen } from "@/auth/LoginScreen";

export default async function LoginPage() {
  await connection();  // read AUTH_ENABLED per request, not at build time
  if (!authConfig().enabled) redirect("/");
  return <LoginScreen />;
}
