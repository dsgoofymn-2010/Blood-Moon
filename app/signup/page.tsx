import { Account } from "@/components/platform/Account";

export const metadata = { title: "Create account" };

export default async function Signup({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  return <Account signup next={(await searchParams).next} />;
}
