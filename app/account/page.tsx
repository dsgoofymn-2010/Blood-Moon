import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, LogOut, MessageCircle } from "lucide-react";
import { getAccount } from "@/lib/accounts";
import { getSite } from "@/lib/site";
import { joinEventId } from "@/lib/events";
import { redirect } from "next/navigation";
import { googleEnabled } from "@/lib/google";
import { logout } from "./actions";
import { AccountLogin, HunterForm, MembershipForm } from "./forms";
import "./account.css";

export const metadata: Metadata = {
  title: "Account",
  robots: { index: false, follow: false },
};

export default async function AccountPage({ searchParams }: { searchParams: Promise<{ error?: string; membership?: string; join?: string }> }) {
  const account = await getAccount();
  const communityUrl = account?.isPlayer ? process.env.HUNTER_WHATSAPP_URL?.trim() : undefined;
  const { error, membership, join } = await searchParams;
  const eventId = joinEventId(join);
  const event = eventId && (await getSite()).events.find(item => item.id === eventId && !item.ended);
  if (join && (!event || (account && !account.isPlayer))) redirect("/events");
  if (event && account) redirect("/events/" + event.id + "/join");
  const member = account?.status === "approved";
  const pending = account?.status === "pending" && !account.needsProfile;
  const applying = !member && !pending && membership === "request";
  return (
    <section className="container-shell account-page">
      <div className="account-content">
        {account ? (
          <>
            <h1 className="section-title">{member ? "Blood Moon member" : "Hunter account"}<span className="text-crimson">.</span></h1>
            <div className="account-identity">
              <p>{account.email}</p>
              <form action={logout}><button>Sign out <LogOut size={16} aria-hidden /></button></form>
            </div>
            {communityUrl?.startsWith("https://chat.whatsapp.com/") && (
              <a
                className="hunter-community"
                href={communityUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                <MessageCircle size={21} aria-hidden />
                Join the Blood Moon WhatsApp community
                <ArrowUpRight size={18} aria-hidden />
              </a>
            )}
            {!member && !applying && <HunterForm username={account.username} favorites={account.favoriteCategories} />}
            {member ? (
              <p role="status">Your membership is active. You can now use the Member login with this Google account.</p>
            ) : pending ? (
              <>
                <h2>Request pending</h2>
                <p role="status">The team received your application. Check back here for a decision.</p>
              </>
            ) : applying ? (
              <>
                <h2>Become a member</h2>
                {account.needsProfile && <p role="status">Complete your public profile so the team can review your earlier request.</p>}
                <p>Once approved, your profile and links will appear under Members. Your email and reason for joining stay private.</p>
                <MembershipForm username={account.username} favorites={account.favoriteCategories} />
              </>
            ) : (
              <>
                {account.status === "declined" && <p role="status">Your last request was declined. You can apply again.</p>}
                <Link className="btn btn--outline" href="/account?membership=request">
                  {account.needsProfile ? "Complete request" : "Request membership"} <ArrowRight size={16} aria-hidden />
                </Link>
              </>
            )}
            <div className="mt-8 flex flex-wrap gap-x-6">
              <Link className="link-arrow" href="/">Home <ArrowRight size={16} aria-hidden /></Link>
              <Link className="link-arrow" href="/events">Browse events <ArrowRight size={16} aria-hidden /></Link>
              <Link className="link-arrow" href="/admin">Admin login <ArrowRight size={16} aria-hidden /></Link>
            </div>
          </>
        ) : (
          <>
            <h1 className="section-title">Log in <span className="text-crimson">/</span> Sign up</h1>
            <AccountLogin enabled={googleEnabled} event={event ? { id: event.id, name: event.name } : undefined}>
              {error === "member" && <p role="alert">This Google account doesn’t have member access. Log in as a Hunter to apply or check your request.</p>}
              {error === "login" && <p role="alert">Google sign-in didn’t finish. Please try again with a verified account.</p>}
              {!googleEnabled && <p role="status">Google sign-in isn’t configured yet.{process.env.NODE_ENV === "development" && " See the Google sign-in setup in README.md."}</p>}
            </AccountLogin>
          </>
        )}
      </div>
    </section>
  );
}
