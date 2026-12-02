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
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ThemeToggle } from "@/components/shared/theme-toggle";

export default function Header() {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    setMounted(true);
  }, []);

  const isActive = (url: string) =>
    url === "/" ? pathname === "/" : pathname.startsWith(url);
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
  const hasToken = mounted && !!getAccessToken();
  const { data, isLoading } = useGetMe(hasToken);
  const { mutate: logout, isPending } = useLogout();
  const queryClient = useQueryClient();

  const user = (data as { data?: { role?: UserRole } })?.data;
  const role = user?.role;
  // Avoid SSR/client mismatch: the server has no localStorage, so only branch
  // on auth state after the client has mounted.
  const authReady = mounted && !isLoading;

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
              aria-current={isActive(route.url) ? "page" : undefined}
              className={`relative text-sm transition-colors hover:text-foreground ${
                isActive(route.url)
                  ? "font-semibold text-foreground after:absolute after:-bottom-2 after:left-0 after:h-0.5 after:w-full after:rounded-full after:bg-primary"
                  : "text-muted-foreground"
              }`}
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
          <ThemeToggle />
          {!authReady && (
            <div
              aria-hidden="true"
              className="h-9 w-40 animate-pulse rounded-lg bg-muted"
            />
          )}
          {authReady && !user && (
            <>
              <Button variant="ghost" render={<Link href="/login" />} nativeButton={false}>
                Login
              </Button>
              <Button render={<Link href="/register" />} nativeButton={false}>
                Get started
              </Button>
            </>
          )}
          {authReady && user && (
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
              <Link
                key={route.url}
                href={route.url}
                onClick={() => setOpen(false)}
                aria-current={isActive(route.url) ? "page" : undefined}
                className={`rounded-md px-2 py-1.5 text-sm ${
                  isActive(route.url)
                    ? "bg-muted font-semibold text-foreground"
                    : "text-muted-foreground"
                }`}
              >
                {route.name}
              </Link>
            ))}
            {role && (
              <Link
                href={dashboardRoute[role]}
                onClick={() => setOpen(false)}
                className={`rounded-md px-2 py-1.5 text-sm ${
                  isActive(dashboardRoute[role])
                    ? "bg-muted font-semibold text-foreground"
                    : "text-muted-foreground"
                }`}
              >
                Dashboard
              </Link>
            )}
            <div className="flex items-center justify-between border-t pt-3">
              <span className="text-sm text-muted-foreground">Theme</span>
              <ThemeToggle />
            </div>
            {authReady && !user && (
              <div className="flex gap-2 pt-2">
                <Button variant="outline" render={<Link href="/login" />} nativeButton={false}>
                  Login
                </Button>
                <Button render={<Link href="/register" />} nativeButton={false}>
                  Get started
                </Button>
              </div>
            )}
            {authReady && user && (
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
