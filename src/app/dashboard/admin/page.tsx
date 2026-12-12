import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Plane } from "lucide-react";
import { LoginForm } from "@/components/dashboard/login-form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/dashboard/ui/card";
import { getAdmin } from "@/lib/auth";

export const metadata: Metadata = { title: "Sign in" };

export default async function AdminLoginPage() {
  if (await getAdmin()) redirect("/dashboard");
  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-6 p-6 md:p-10">
      <div className="flex w-full max-w-sm flex-col gap-6">
        <div className="flex items-center gap-2 self-center font-medium">
          <div className="bg-primary text-primary-foreground flex size-7 items-center justify-center rounded-md">
            <Plane className="size-4" />
          </div>
          Holiday Planner
        </div>
        <Card>
          <CardHeader className="text-center">
            <h1 className="sr-only">Dashboard sign in</h1>
            <CardTitle className="text-xl">Welcome back</CardTitle>
            <CardDescription>Sign in to see website leads and clicks</CardDescription>
          </CardHeader>
          <CardContent>
            <LoginForm />
          </CardContent>
        </Card>
        <p className="text-muted-foreground text-center text-xs">Admin only.</p>
      </div>
    </main>
  );
}
