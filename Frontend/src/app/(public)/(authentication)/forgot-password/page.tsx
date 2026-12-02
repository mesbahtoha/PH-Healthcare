import { ForgotPasswordForm } from "@/components/form/forgot-password-form";
import { FEATURES } from "@/lib/features";
import { redirect } from "next/navigation";

export const metadata = {
  title: "Forgot password — PH Healthcare",
};

export default function ForgotPasswordPage() {
  if (!FEATURES.emailVerification) {
    redirect("/login");
  }

  return (
    <div className="mx-auto flex min-h-[70vh] w-full max-w-md items-center px-4 py-10">
      <div className="w-full">
        <ForgotPasswordForm />
      </div>
    </div>
  );
}
