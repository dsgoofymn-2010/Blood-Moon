import { NextResponse } from "next/server";
import { getCTFtimeTeam } from "@/lib/ctftime";
import { getCTFtimePlannedEvents } from "@/lib/ctftime-profile";

export const revalidate = 21600;

/**
 * Returns the validated CTFtime team payload alongside the competitions
 * listed as planned on the public CTFtime team profile. Each section falls
 * back to its verified snapshot when CTFtime is unreachable. Cached for six
 * hours.
 */
export async function GET() {
  const [result, planned] = await Promise.all([getCTFtimeTeam(), getCTFtimePlannedEvents()]);

  return NextResponse.json(
    { ...result, planned },
    {
      headers: {
        "Cache-Control": "public, s-maxage=21600, stale-while-revalidate=3600",
      },
    },
  );
}
