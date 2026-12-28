import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, LogOut } from "lucide-react";
import { getAccount } from "@/lib/accounts";
import { googleEnabled } from "@/lib/google";
import { logout } from "./actions";
import { AccountLogin, MembershipForm } from "./forms";
import "./account.css";

export const metadata: Metadata = {
  title: "Account",
  robots: { index: false, follow: false },
};

export default async function AccountPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const account = await getAccount();
  const { error } = await searchParams;
  const member = account?.status === "approved";
  return (
    <section className="container-shell account-page">
      <div className="account-content">
        {account ? (
          <>
            <h1 className="section-title">{member ? "Blood Moon member" : "Player account"}<span className="text-crimson">.</span></h1>
            <div className="account-identity">
              <p>{account.email}</p>
              <form action={logout}><button>Sign out <LogOut size={16} aria-hidden /></button></form>
            </div>
            {member ? (
              <p role="status">Your membership is active. You can now use the Member login with this Google account.</p>
            ) : account.status === "pending" && !account.needsProfile ? (
              <>
                <h2>Request pending</h2>
                <p role="status">The team received your application. Check back here for a decision.</p>
              </>
            ) : (
              <>
                <h2>Become a member</h2>
                {account.status === "declined" && <p role="status">Your last request was declined. You can apply again below.</p>}
                {account.needsProfile && <p role="status">Complete your public profile so the team can review your earlier request.</p>}
                <p>Once approved, your profile and links will appear on the Players list. Your email and reason for joining stay private.</p>
                <MembershipForm />
              </>
            )}
            <div className="mt-8 flex flex-wrap gap-x-6">
              <Link className="link-arrow" href="/events">Browse events <ArrowRight size={16} aria-hidden /></Link>
              <Link className="link-arrow" href="/admin">Admin login <ArrowRight size={16} aria-hidden /></Link>
            </div>
          </>
        ) : (
          <>
            <h1 className="section-title">Log in <span className="text-crimson">/</span> Sign up</h1>
            <AccountLogin enabled={googleEnabled}>
              {error === "member" && <p role="alert">This Google account doesn’t have member access. Log in as a Player to apply or check your request.</p>}
              {error === "login" && <p role="alert">Google sign-in didn’t finish. Please try again with a verified account.</p>}
              {!googleEnabled && <p role="status">Google sign-in isn’t configured yet.{process.env.NODE_ENV === "development" && " See the Google sign-in setup in README.md."}</p>}
            </AccountLogin>
          </>
        )}
      </div>
    </section>
  );
}
