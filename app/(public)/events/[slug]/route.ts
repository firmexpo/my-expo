import { NextRequest, NextResponse } from "next/server";
import { getPublicBusinessEventPage } from "@/app/lib/business-event-service";
import { getGlobalThumbnailUrl } from "@/app/lib/site-settings-service";
import { injectGoogleTagManagerHtml } from "@/lib/google-tag-manager";
import { buildBusinessEventHtml, isValidBusinessEventSlug } from "@/lib/business-events";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type RouteContext = {
  params: Promise<{ slug: string }>;
};

export async function GET(_request: NextRequest, context: RouteContext) {
  const { slug } = await context.params;

  if (!isValidBusinessEventSlug(slug)) {
    return new NextResponse("Not found", { status: 404 });
  }

  try {
    const businessEvent = await getPublicBusinessEventPage(slug);
    if (!businessEvent) {
      return new NextResponse("Not found", { status: 404 });
    }

    let globalThumbnailUrl = "";
    try {
      globalThumbnailUrl = await getGlobalThumbnailUrl();
    } catch (error) {
      console.error("Failed to load global thumbnail:", error);
    }

    const html = injectGoogleTagManagerHtml(
      buildBusinessEventHtml(businessEvent.pageHtml, businessEvent.metadata, {
        name: businessEvent.name,
        slug: businessEvent.slug,
        globalThumbnailUrl,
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
    console.error("Failed to render business event page:", error);
    return new NextResponse("Unable to load this business event page.", {
      status: 500,
    });
  }
}
