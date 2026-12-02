"use client";

import { useForm } from "@tanstack/react-form";
import { Button } from "../ui/button";
import { Field, FieldError, FieldGroup, FieldLabel } from "../ui/field";
import { Input } from "../ui/input";
import { resetPasswordSchema } from "@/validation";
import { useResetPassword } from "@/hooks";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Eye, EyeClosed } from "lucide-react";
import { toast } from "../ui/toast";
import { Spinner } from "../ui/spinner";
import { getApiErrorMessage } from "@/lib/apiClient";

export function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { mutate, isPending } = useResetPassword();
  const [show, setShow] = useState(false);

  const form = useForm({
    defaultValues: {
      email: searchParams.get("email") || "",
      otp: "",
      newPassword: "",
      confirmPassword: "",
    },
    validators: { onSubmit: resetPasswordSchema },
    onSubmit: ({ value }) => {
      mutate(
        { email: value.email, otp: value.otp, newPassword: value.newPassword },
        {
          onSuccess: () => {
            toast.add({
              title: "Password reset",
              description: "You can now login with your new password",
              type: "success",
            });
            router.push("/login");
          },
          onError: (err) => {
            toast.add({
              title: "Reset failed",
              description: getApiErrorMessage(err, "Invalid OTP or email"),
              type: "error",
            });
          },
        },
      );
    },
  });

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col items-center gap-2 text-center">
        <h1 className="text-2xl font-bold tracking-tight">Reset password</h1>
        <p className="text-sm text-muted-foreground">
          Enter the OTP from your email and choose a new password.
        </p>
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          form.handleSubmit();
        }}
      >
        <FieldGroup>
          <form.Field name="email">
            {(field) => (
              <Field data-invalid={field.state.meta.isTouched && !field.state.meta.isValid}>
                <FieldLabel>Email</FieldLabel>
                <Input
                  value={field.state.value}
                  onChange={(e) => field.handleChange(e.target.value)}
                  onBlur={field.handleBlur}
                />
                <FieldError errors={field.state.meta.errors} />
              </Field>
            )}
          </form.Field>
          <form.Field name="otp">
            {(field) => (
              <Field data-invalid={field.state.meta.isTouched && !field.state.meta.isValid}>
                <FieldLabel>OTP</FieldLabel>
                <Input
                  value={field.state.value}
                  onChange={(e) => field.handleChange(e.target.value)}
                  onBlur={field.handleBlur}
                  maxLength={6}
                  autoComplete="one-time-code"
                />
                <FieldError errors={field.state.meta.errors} />
              </Field>
            )}
          </form.Field>
          <form.Field name="newPassword">
            {(field) => (
              <Field data-invalid={field.state.meta.isTouched && !field.state.meta.isValid}>
                <FieldLabel>New password</FieldLabel>
                <div className="relative">
                  <Input
                    type={show ? "text" : "password"}
                    value={field.state.value}
                    onChange={(e) => field.handleChange(e.target.value)}
                    onBlur={field.handleBlur}
                    autoComplete="new-password"
                  />
                  <button
                    type="button"
                    className="absolute right-3 top-1/2 -translate-y-1/2"
                    onClick={() => setShow((v) => !v)}
                    aria-label="Toggle password visibility"
                  >
                    {show ? <EyeClosed className="size-4" /> : <Eye className="size-4" />}
                  </button>
                </div>
                <FieldError errors={field.state.meta.errors} />
              </Field>
            )}
          </form.Field>
          <form.Field name="confirmPassword">
            {(field) => (
              <Field data-invalid={field.state.meta.isTouched && !field.state.meta.isValid}>
                <FieldLabel>Confirm password</FieldLabel>
                <Input
                  type="password"
                  value={field.state.value}
                  onChange={(e) => field.handleChange(e.target.value)}
                  onBlur={field.handleBlur}
                  autoComplete="new-password"
                />
                <FieldError errors={field.state.meta.errors} />
              </Field>
            )}
          </form.Field>
          <Button type="submit" disabled={isPending}>
            {isPending ? (
              <>
                <Spinner /> Resetting
              </>
            ) : (
              "Reset password"
            )}
          </Button>
        </FieldGroup>
      </form>
    </div>
  );
}
