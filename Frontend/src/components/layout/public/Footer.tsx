import Logo from "@/assets/svg/Logo";
import { FEATURES } from "@/lib/features";
import Link from "next/link";

export default function Footer() {
  return (
    <footer className="border-t bg-muted/30">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 md:grid-cols-4">
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <Logo />
            <span className="font-semibold">PH Healthcare</span>
          </div>
          <p className="text-sm text-muted-foreground">
            Online consultations with verified doctors. Book today&apos;s slots
            and receive digital prescriptions.
          </p>
        </div>
        <div>
          <p className="mb-3 text-sm font-semibold">Platform</p>
          <div className="flex flex-col gap-2 text-sm text-muted-foreground">
            <Link href="/doctors" className="hover:text-foreground">Find doctors</Link>
            <Link href="/apply" className="hover:text-foreground">Join as doctor</Link>
            <Link href="/about-us" className="hover:text-foreground">About us</Link>
          </div>
        </div>
        <div>
          <p className="mb-3 text-sm font-semibold">Account</p>
          <div className="flex flex-col gap-2 text-sm text-muted-foreground">
            <Link href="/login" className="hover:text-foreground">Login</Link>
            <Link href="/register" className="hover:text-foreground">Register</Link>
            {FEATURES.emailVerification && (
              <Link href="/forgot-password" className="hover:text-foreground">Forgot password</Link>
            )}
          </div>
        </div>
        <div>
          <p className="mb-3 text-sm font-semibold">How it works</p>
          <div className="flex flex-col gap-2 text-sm text-muted-foreground">
            <span>1. Find an available doctor today</span>
            <span>2. Book a slot for today</span>
            <span>3. Join via meet link & get prescription</span>
          </div>
        </div>
      </div>
      <div className="border-t py-4 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} PH Healthcare System. All rights reserved.
      </div>
    </footer>
  );
}
