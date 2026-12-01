import { LoginForm } from "@/components/auth/LoginForm";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Log in",
  description: "Log in to exchange-bd to see your listings and the chains our AI has found for you.",
  path: "/login",
});

export default function LoginPage() {
  return <LoginForm />;
}
