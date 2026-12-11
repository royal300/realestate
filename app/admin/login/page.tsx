import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { currentUser } from "@/lib/auth";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Admin Login", robots: { index: false } };

export default async function LoginPage() {
  if (await currentUser()) redirect("/admin");
  return (
    <main className="grid min-h-screen place-items-center bg-ivory px-4">
      <div className="card w-full max-w-sm p-8">
        <div className="mb-6 text-center">
          <span className="mx-auto grid size-12 place-items-center rounded-xl bg-forest font-serif text-2xl text-white">R</span>
          <h1 className="mt-4 font-serif text-2xl">RASA ESTATE Admin</h1>
          <p className="mt-1 text-sm text-muted">Sign in to manage listings</p>
        </div>
        <LoginForm />
      </div>
    </main>
  );
}
