"use client";

import { useForm } from "@tanstack/react-form";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { setPasswordSchema } from "@/validation";
import { useSetPassword } from "@/hooks";
import { toast } from "@/components/ui/toast";
import { getApiErrorMessage } from "@/lib/apiClient";

export function SetPasswordCard() {
  const { mutate, isPending } = useSetPassword();
  const form = useForm({
    defaultValues: { newPassword: "", confirmPassword: "" },
    validators: { onSubmit: setPasswordSchema },
    onSubmit: ({ value, formApi }) => {
      mutate(
        { newPassword: value.newPassword },
        {
          onSuccess: () => {
            toast.add({ title: "Password set", description: "You can now login with email + password", type: "success" });
            formApi.reset();
          },
          onError: (err) => {
            toast.add({
              title: "Failed",
              description: getApiErrorMessage(err, "Could not set password"),
              type: "error",
            });
          },
        },
      );
    },
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>Set password (Google accounts)</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="mb-4 text-sm text-muted-foreground">
          If you signed up with Google, set a password to also login with email.
        </p>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            form.handleSubmit();
          }}
        >
          <FieldGroup>
            <form.Field name="newPassword">
              {(field) => (
                <Field data-invalid={field.state.meta.isTouched && !field.state.meta.isValid}>
                  <FieldLabel>New password</FieldLabel>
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
              {isPending ? "Saving..." : "Set password"}
            </Button>
          </FieldGroup>
        </form>
      </CardContent>
    </Card>
  );
}
