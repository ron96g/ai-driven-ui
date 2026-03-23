import { redirect } from "next/navigation";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "DevLuminary — Developer Portal",
  description:
    "Manage your teams, applications, API subscriptions, and approvals in the DevLuminary developer portal.",
};

export default function Home() {
  redirect("/dashboard/teams");
}
