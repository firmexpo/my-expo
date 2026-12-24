import { NextRequest, NextResponse } from "next/server";
import { getPublicSummitPage } from "@/app/lib/summit-service";
import { injectGoogleTagManagerHtml } from "@/lib/google-tag-manager";
import { buildSummitHtml, isValidSummitSlug } from "@/lib/summits";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type RouteContext = {
  params: Promise<{ slug: string }>;
};

export async function GET(_request: NextRequest, context: RouteContext) {
  const { slug } = await context.params;

  if (!isValidSummitSlug(slug)) {
    return new NextResponse("Not found", { status: 404 });
  }

  try {
    const summit = await getPublicSummitPage(slug);
    if (!summit) {
      return new NextResponse("Not found", { status: 404 });
    }

    const html = injectGoogleTagManagerHtml(
      buildSummitHtml(summit.pageHtml, summit.metadata, {
        name: summit.name,
        slug: summit.slug,
      })
    );

    return new NextResponse(html, {
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "public, max-age=0, must-revalidate",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    console.error("Failed to render summit page:", error);
    return new NextResponse("Unable to load this summit page.", {
      status: 500,
    });
  }
}
