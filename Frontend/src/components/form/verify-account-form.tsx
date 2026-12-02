"use client";

import { useRouter, useSearchParams } from "next/navigation";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "../ui/card";
import { Button } from "../ui/button";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "../ui/input-otp";
import { Field, FieldDescription, FieldError, FieldLabel } from "../ui/field";
import { useEffect, useState } from "react";
import { REGEXP_ONLY_DIGITS } from "input-otp";
import {
  useResendDoctorOtp,
  useResendPatientOtp,
  useVerifyAccount,
  useVerifyDoctorAccount,
} from "@/hooks";
import { toast } from "../ui/toast";
import { getApiErrorMessage } from "@/lib/apiClient";

const RESEND_COOLDOWN = 60;

export default function VerifyAccountForm({
  mode = "patient",
}: {
  mode: "doctor" | "patient";
}) {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [otp, setOtp] = useState("");
  const [isInvalid, setIsInvalid] = useState(false);
  const [resendTimer, setResendTimer] = useState(RESEND_COOLDOWN);

  const { mutate: verifyPatient, isPending: verifying } = useVerifyAccount();
  const { mutate: verifyDoctor, isPending: verifyingDoctor } =
    useVerifyDoctorAccount();
  const { mutate: resendPatient, isPending: resendingPatient } =
    useResendPatientOtp();
  const { mutate: resendDoctor, isPending: resendingDoctor } =
    useResendDoctorOtp();

  const verify = mode === "doctor" ? verifyDoctor : verifyPatient;
  const pending = verifying || verifyingDoctor;
  const resending = resendingPatient || resendingDoctor;

  const email = searchParams.get("email") || "";

  useEffect(() => {
    if (!email) {
      router.push("/");
    }
  }, [email, router]);

  useEffect(() => {
    if (resendTimer <= 0) return;
    const timer = setInterval(() => {
      setResendTimer((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [resendTimer]);

  const handleResend = () => {
    const fn = mode === "doctor" ? resendDoctor : resendPatient;
    fn(
      { email },
      {
        onSuccess: () => {
          toast.add({ title: "OTP sent", description: "Check your email", type: "success" });
          setResendTimer(RESEND_COOLDOWN);
        },
        onError: (err) => {
          toast.add({
            title: "Resend failed",
            description: getApiErrorMessage(err, "Could not resend OTP"),
            type: "error",
          });
        },
      },
    );
  };

  const handleOTP = () => {
    if (otp.length !== 6) {
      setIsInvalid(true);
      return;
    }

    verify(
      { email, otp },
      {
        onSuccess: (res) => {
          if (!(res as { success?: boolean }).success) {
            toast.add({
              title: "Verification failed",
              description: "Please try again",
              type: "error",
            });
            return;
          }

          if (mode === "doctor") {
            toast.add({
              title: "Verification successful",
              description:
                "An admin will review your application. Please check your email in a few days.",
              type: "success",
            });
            router.push("/login");
            return;
          }

          toast.add({
            title: "Verification successful",
            description: "Welcome onboard",
            type: "success",
          });
          router.push("/patient");
        },
        onError: (err) => {
          toast.add({
            title: "Verification failed",
            description: getApiErrorMessage(err, "Invalid OTP"),
            type: "error",
          });
        },
      },
    );
  };

  if (!email) {
    return null;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Verify account</CardTitle>
        <CardDescription>
          Enter the 6-digit OTP sent to {email}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form
          id="otp-form"
          onSubmit={(e) => {
            e.preventDefault();
            e.stopPropagation();
            handleOTP();
          }}
        >
          <Field data-invalid={isInvalid}>
            <FieldLabel htmlFor="otp">OTP</FieldLabel>
            <InputOTP
              maxLength={6}
              onChange={(value) => {
                setOtp(value);
                if (isInvalid) setIsInvalid(false);
              }}
              value={otp}
              autoComplete="one-time-code"
              name="otp"
              id="otp"
              pattern={REGEXP_ONLY_DIGITS}
            >
              <InputOTPGroup>
                <InputOTPSlot index={0} />
                <InputOTPSlot index={1} />
                <InputOTPSlot index={2} />
                <InputOTPSlot index={3} />
                <InputOTPSlot index={4} />
                <InputOTPSlot index={5} />
              </InputOTPGroup>
            </InputOTP>
            {isInvalid && (
              <FieldError
                errors={[{ message: "Enter the 6-digit code" }]}
              />
            )}
            <FieldDescription>
              {resendTimer > 0
                ? `Resend available in ${resendTimer}s`
                : "Didn't receive the code?"}
            </FieldDescription>
          </Field>
        </form>
      </CardContent>
      <CardFooter className="flex gap-2">
        <Button
          variant="outline"
          disabled={resendTimer > 0 || resending}
          onClick={handleResend}
          type="button"
        >
          {resending ? "Sending..." : "Resend OTP"}
        </Button>
        <Button type="submit" form="otp-form" disabled={pending}>
          {pending ? "Verifying..." : "Verify"}
        </Button>
      </CardFooter>
    </Card>
  );
}
