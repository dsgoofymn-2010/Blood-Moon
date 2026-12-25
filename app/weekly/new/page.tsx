import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { viewer } from "@/lib/platform";
import { ActionForm } from "@/components/platform/ActionForm";
import { ChallengeFields } from "@/components/platform/ChallengeFields";
import { createRoom } from "@/app/actions";

export const metadata = { title: "Create room" };

export default async function NewRoom() {
  if (!await viewer()) redirect("/login?next=/weekly/new");
  return (
    <div className="platform container-shell">
      <Link href="/weekly" className="link-arrow"><ArrowLeft size={17} /> Weekly CTF</Link>
      <h1 className="mt-6">Create room</h1>
      <p className="sub">All players can see and join your room. Hosts manage challenges and sit out the rankings.</p>
      <ActionForm action={createRoom} submit="Publish room" className="create-room">
        <div className="room-fields">
          <fieldset>
            <legend>Room details</legend>
            <label>Room name<input name="title" maxLength={80} required /></label>
            <label>Description <small>Optional</small><textarea name="description" rows={4} maxLength={500} /></label>
            <label>Start time in India <small>Optional</small>
              <input type="datetime-local" name="start" />
              <small>Leave blank to open now. The room closes seven days after it opens.</small>
            </label>
          </fieldset>
          <fieldset>
            <legend>First challenge</legend>
            <ChallengeFields />
          </fieldset>
        </div>
      </ActionForm>
    </div>
  );
}
