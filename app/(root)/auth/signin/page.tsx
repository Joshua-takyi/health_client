import { Auth } from "@/hooks/session";
import SignInPage from "./signin";
import { redirect } from "next/navigation";

export default async function SignIn() {
  const data = await Auth()

  if (data.user) {
    redirect("/dashboard")
  }
  return <SignInPage />;
}
