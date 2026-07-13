import { NextResponse } from "next/server";

import { processLeadRequest } from "@/features/submit-lead/server";

export async function POST(request: Request) {
  const payload = await request.json().catch(() => null);
  const result = await processLeadRequest({
    headers: request.headers,
    payload,
  });

  return NextResponse.json(result.body, {
    headers: {
      "cache-control": "no-store",
      ...result.headers,
    },
    status: result.status,
  });
}
