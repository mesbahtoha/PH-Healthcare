import { Suspense } from "react";
import { ResetPasswordForm } from "@/components/form/reset-password-form";

export const metadata = {
  title: "Reset password — PH Healthcare",
};

export default function ResetPasswordPage() {
  return (
    <div className="mx-auto flex min-h-[70vh] w-full max-w-md items-center px-4 py-10">
      <div className="w-full">
        <Suspense fallback={<p className="text-sm text-muted-foreground">Loading...</p>}>
          <ResetPasswordForm />
        </Suspense>
      </div>
    </div>
  );
}
