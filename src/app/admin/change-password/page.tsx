import { AuthCard } from "@/components/admin/auth/auth-card";
import { ChangePasswordForm } from "@/components/admin/auth/change-password-form";
import { requireUser } from "@/lib/auth";

export default async function ChangePasswordPage() {
  const user = await requireUser({ allowPasswordChange: true });
  return (
    <AuthCard
      title={user.mustChangePassword ? `Welcome, ${user.name.split(" ")[0]}` : "Change your password"}
      description={user.mustChangePassword ? "Choose your own password to replace the temporary one." : "Choose a new password for your CRM login."}
    >
      <ChangePasswordForm />
    </AuthCard>
  );
}
