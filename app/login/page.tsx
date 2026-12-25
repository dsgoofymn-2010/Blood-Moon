import { Account } from "@/components/platform/Account";

export const metadata = { title: "Log in" };

export default async function Login({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  return <Account next={(await searchParams).next} />;
}
