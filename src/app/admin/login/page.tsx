import { AuthCard } from "@/components/admin/auth/auth-card";
import { LoginForm } from "@/components/admin/auth/login-form";

const NOTICES: Record<string, string> = {
  "no-access": "This login has no CRM access. Ask the admin to add you.",
  inactive: "Your access has been turned off. Ask the admin.",
};

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string; error?: string }> }) {
  const { next, error } = await searchParams;
  return (
    <AuthCard title="Welcome back" description="Sign in to the lead CRM" footer="Only team members added by the admin can sign in.">
      <LoginForm next={next} notice={error ? NOTICES[error] : undefined} />
    </AuthCard>
  );
}
