"use client";

import Logo from "@/assets/svg/Logo";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { useGetMe, useLogout } from "@/hooks";
import { getAccessToken } from "@/lib/apiClient";
import type { UserRole } from "@/types";
import { useQueryClient } from "@tanstack/react-query";
import { Menu, X } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

export default function Header() {
  const [open, setOpen] = useState(false);
  const routes = [
    { name: "Home", url: "/" },
    { name: "Doctors", url: "/doctors" },
    { name: "About us", url: "/about-us" },
  ];

  const dashboardRoute: Record<UserRole, string> = {
    SUPER_ADMIN: "/admin",
    ADMIN: "/admin",
    DOCTOR: "/doctor",
    PATIENT: "/patient",
  };

  // Public pages mount Header for anonymous visitors too. Only probe
  // GET /auth/me when a token was previously persisted (login/verify/
  // Google all store it); otherwise render logged-out UI with zero
  // requests, avoiding expected 401 + refresh-token log spam.
  // Re-evaluated every render, so login/logout flips it via re-render.
  const hasToken =
    typeof window !== "undefined" && !!getAccessToken();
  const { data, isLoading } = useGetMe(hasToken);
  const { mutate: logout, isPending } = useLogout();
  const queryClient = useQueryClient();

  const user = (data as { data?: { role?: UserRole } })?.data;
  const role = user?.role;

  const handleLogout = () => {
    logout(undefined, {
      onSuccess: () => {
        toast.add({
          title: "Logged out",
          description: "You have been logged out successfully",
          type: "success",
        });
        queryClient.removeQueries({ queryKey: ["user"] });
        setOpen(false);
      },
      onError: () => {
        toast.add({
          title: "Logout failed",
          description: "Something went wrong",
          type: "error",
        });
      },
    });
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b bg-background/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2">
          <Logo />
          <span className="font-semibold">PH Healthcare</span>
        </Link>

        <nav className="hidden items-center gap-6 md:flex">
          {routes.map((route) => (
            <Link
              key={route.url}
              href={route.url}
              className="text-sm text-muted-foreground hover:text-foreground"
            >
              {route.name}
            </Link>
          ))}
          {role && (
            <Link
              href={dashboardRoute[role]}
              className="text-sm font-medium text-primary hover:underline"
            >
              Dashboard
            </Link>
          )}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          {!isLoading && !user && (
            <>
              <Button variant="ghost" render={<Link href="/login" />} nativeButton={false}>
                Login
              </Button>
              <Button render={<Link href="/register" />} nativeButton={false}>
                Get started
              </Button>
            </>
          )}
          {!isLoading && user && (
            <Button onClick={handleLogout} variant="outline" disabled={isPending}>
              Logout
            </Button>
          )}
        </div>

        <button
          className="rounded-md p-2 md:hidden"
          onClick={() => setOpen((v) => !v)}
          aria-label="Toggle menu"
        >
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>

      {open && (
        <div className="border-t px-4 py-4 md:hidden">
          <nav className="flex flex-col gap-3">
            {routes.map((route) => (
              <Link key={route.url} href={route.url} onClick={() => setOpen(false)}>
                {route.name}
              </Link>
            ))}
            {role && (
              <Link href={dashboardRoute[role]} onClick={() => setOpen(false)}>
                Dashboard
              </Link>
            )}
            {!isLoading && !user && (
              <div className="flex gap-2 pt-2">
                <Button variant="outline" render={<Link href="/login" />} nativeButton={false}>
                  Login
                </Button>
                <Button render={<Link href="/register" />} nativeButton={false}>
                  Get started
                </Button>
              </div>
            )}
            {user && (
              <Button onClick={handleLogout} variant="outline" disabled={isPending}>
                Logout
              </Button>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
