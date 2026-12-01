import { OnboardingFlow } from "@/components/onboarding/OnboardingFlow";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Sign up",
  description: "Describe one item, watch our AI build the chain it fits into, then create your free exchange-bd account.",
  path: "/signup",
});

export default function SignupPage() {
  return <OnboardingFlow />;
}
