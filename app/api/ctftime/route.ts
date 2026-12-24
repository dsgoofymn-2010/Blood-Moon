import { NextResponse } from "next/server";
import { getCTFtimeTeam } from "@/lib/ctftime";

export const revalidate = 21600;

/**
 * Returns the validated CTFtime team payload, or the verified snapshot marker
 * when CTFtime is unreachable. Cached for six hours.
 */
export async function GET() {
  const result = await getCTFtimeTeam();

  return NextResponse.json(result, {
    headers: {
      "Cache-Control": "public, s-maxage=21600, stale-while-revalidate=3600",
    },
  });
}
