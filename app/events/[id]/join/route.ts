import { redirect } from "next/navigation";
import { getAccount } from "@/lib/accounts";
import { getSite } from "@/lib/site";
import { safeExternalUrl } from "@/lib/utils";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const account = await getAccount();
  if (!account) redirect("/account?join=" + encodeURIComponent(id));
  if (!account.isPlayer) redirect("/events");

  const { events } = await getSite();
  const event = events.find(item => item.id === id && !item.ended);
  const destination = safeExternalUrl(event?.url);
  if (!destination) redirect("/events");
  return new Response(null, {
    status: 302,
    headers: { Location: destination, "Cache-Control": "private, no-store", "Referrer-Policy": "no-referrer" },
  });
}
