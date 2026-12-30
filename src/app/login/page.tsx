import React from "react";
import { AuthCard } from "@/components/auth-card";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const params = await searchParams;
  return <AuthCard mode="login" nextPath={params.next || "/dashboard"} />;
}
