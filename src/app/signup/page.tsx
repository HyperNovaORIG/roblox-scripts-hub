"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { motion } from "framer-motion";
import { Sparkles, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

export default function SignupPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, email, password }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        toast.error(err.error ?? "Sign up failed");
        return;
      }
      const signInRes = await signIn("credentials", {
        identifier: email,
        password,
        redirect: false,
      });
      if (signInRes?.error) {
        toast.error("Account created but sign-in failed.");
        router.push("/login");
        return;
      }
      toast.success("Account created!");
      router.push("/");
      router.refresh();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-6 py-16">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-strong rounded-3xl p-8 relative overflow-hidden"
      >
        <div className="particles" />
        <div className="relative">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-violet-500 via-fuchsia-500 to-cyan-400 grid place-items-center text-white shadow-xl mb-5">
            <Sparkles className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-bold">Create account</h1>
          <p className="text-sm text-[rgb(var(--muted-foreground))] mt-1">
            Join the Roblox scripting community. It&apos;s free.
          </p>

          <form onSubmit={onSubmit} className="mt-6 space-y-4">
            <div>
              <label className="text-xs font-medium text-[rgb(var(--muted-foreground))] mb-1.5 block">
                Username
              </label>
              <Input
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="cool_dev"
                pattern="[a-zA-Z0-9_-]{3,24}"
                required
              />
            </div>
            <div>
              <label className="text-xs font-medium text-[rgb(var(--muted-foreground))] mb-1.5 block">
                Email
              </label>
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
              />
            </div>
            <div>
              <label className="text-xs font-medium text-[rgb(var(--muted-foreground))] mb-1.5 block">
                Password
              </label>
              <Input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                minLength={6}
                required
              />
            </div>
            <Button
              type="submit"
              size="lg"
              className="w-full"
              disabled={loading}
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                "Create account"
              )}
            </Button>
          </form>

          <p className="mt-6 text-sm text-[rgb(var(--muted-foreground))] text-center">
            Already have an account?{" "}
            <Link href="/login" className="text-violet-300 hover:text-violet-200">
              Sign in
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
