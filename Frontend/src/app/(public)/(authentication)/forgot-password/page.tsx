import { ForgotPasswordForm } from "@/components/form/forgot-password-form";

export const metadata = {
  title: "Forgot password — PH Healthcare",
};

export default function ForgotPasswordPage() {
  return (
    <div className="mx-auto flex min-h-[70vh] w-full max-w-md items-center px-4 py-10">
      <div className="w-full">
        <ForgotPasswordForm />
      </div>
    </div>
  );
}
