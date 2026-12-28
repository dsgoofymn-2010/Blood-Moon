"use client";

import { useActionState } from "react";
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
      <p><b>Interests</b> · {request.interests}</p>
      <p className="whitespace-pre-wrap">{request.motivation}</p>
      {request.status === "pending" && (
        <form action={review}>
          <input type="hidden" name="id" value={request.id} />
          <button name="decision" value="approved" disabled={pending} className="primary">Approve</button>
          <button name="decision" value="declined" disabled={pending}>Decline</button>
          {error && <p role="alert">{error}</p>}
        </form>
      )}
    </article>
  );
}
