"use client";

import { useActionState } from "react";
import { PlayerLinks } from "@/components/home/PlayerDetails";
import type { MembershipRequest } from "@/lib/accounts";
import { formatPlannedDate, formatPlannedTime } from "@/lib/utils";
import { reviewRequest } from "./actions";

export function RequestRow({ request }: { request: MembershipRequest }) {
  const [error, review, pending] = useActionState(reviewRequest, "");
  return (
    <article className="request-row">
      <div className="admin-bar">
        <h3>{request.handle}</h3>
        <strong>{request.status}</strong>
      </div>
      <p>{request.email}</p>
      <small>Applied {formatPlannedDate(request.submitted)} at {formatPlannedTime(request.submitted)}</small>
      {request.profile?.name && <p><b>Display name</b> · {request.profile.name}</p>}
      <p><b>CTF categories</b> · {request.interests}</p>
      {request.profile?.bio && <p className="whitespace-pre-wrap"><b>Public bio</b> · {request.profile.bio}</p>}
      {request.profile && <PlayerLinks player={request.profile} />}
      {!request.profile && request.status === "pending" && (
        <p>Waiting for the Hunter to complete their public profile on the account page.</p>
      )}
      <p className="whitespace-pre-wrap"><b>Reason for joining (private)</b> · {request.motivation}</p>
      {request.status === "pending" && (
        <form action={review}>
          <input type="hidden" name="id" value={request.id} />
          {request.profile && (
            <button name="decision" value="approved" disabled={pending} className="primary">Approve and publish</button>
          )}
          <button name="decision" value="declined" disabled={pending}>Decline</button>
          {error && <p role="alert">{error}</p>}
        </form>
      )}
    </article>
  );
}
