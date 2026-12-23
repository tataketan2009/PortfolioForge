import { NextResponse } from "next/server";
import { buildRenewalOrderStub, isValidPortfolioSlug, normalizePortfolioSlug } from "../../../../lib/public-links.mjs";

export async function POST(request) {
  try {
    const body = await request.json().catch(() => ({}));
    const slug = normalizePortfolioSlug(body?.slug || "");
    if (!isValidPortfolioSlug(slug)) {
      return NextResponse.json({ message: "Provide a valid portfolio slug." }, { status: 400 });
    }
    const stub = buildRenewalOrderStub({
      slug,
      provider: body?.provider === "razorpay" ? "razorpay" : "upi",
      days: body?.days || 180,
      amountInr: body?.amountInr || 199,
    });
    return NextResponse.json(stub, { status: 501 });
  } catch {
    return NextResponse.json({ message: "Could not prepare renewal order." }, { status: 400 });
  }
}
