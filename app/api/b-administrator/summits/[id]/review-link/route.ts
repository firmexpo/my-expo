import { SummitStatus as PrismaSummitStatus } from "@prisma/client";
import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/app/lib/auth";
import {
  createSummitReviewToken,
  summitReviewPath,
} from "@/app/lib/summit-service";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type RouteContext = {
  params: Promise<{ id: string }>;
};

function unauthorizedResponse() {
  return NextResponse.json(
    { ok: false, error: "Authentication required." },
    { status: 401 }
  );
}

function notFoundResponse() {
  return NextResponse.json(
    { ok: false, error: "Summit not found." },
    { status: 404 }
  );
}

export async function POST(_request: NextRequest, context: RouteContext) {
  const session = await getAdminSession();
  if (!session) return unauthorizedResponse();

  const { id } = await context.params;
  if (!id || id.length > 191) return notFoundResponse();

  try {
    const summit = await prisma.summit.findUnique({
      where: { id },
      select: { id: true, status: true, reviewToken: true },
    });
    if (!summit) return notFoundResponse();

    if (summit.status !== PrismaSummitStatus.REVIEW) {
      return NextResponse.json(
        {
          ok: false,
          error:
            summit.status === PrismaSummitStatus.PUBLIC
              ? "This summit is already public. Use its public URL instead."
              : "Review links are available while the summit is in Review status.",
        },
        { status: 409 }
      );
    }

    let token = summit.reviewToken;
    if (!token) {
      const candidate = createSummitReviewToken();
      const claimed = await prisma.summit.updateMany({
        where: { id, reviewToken: null },
        data: { reviewToken: candidate },
      });

      if (claimed.count > 0) {
        token = candidate;
      } else {
        const latest = await prisma.summit.findUnique({
          where: { id },
          select: { reviewToken: true },
        });
        token = latest?.reviewToken ?? null;
      }
    }

    if (!token) {
      return NextResponse.json(
        { ok: false, error: "Unable to create a review link right now." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      ok: true,
      data: { path: summitReviewPath(token) },
    });
  } catch (error) {
    console.error("Failed to create summit review link:", error);
    return NextResponse.json(
      { ok: false, error: "Unable to create a review link right now." },
      { status: 500 }
    );
  }
}
