import { NextRequest, NextResponse } from "next/server";
import { getPublicLaunchPage } from "@/app/lib/launch-service";
import { getGlobalThumbnailUrl } from "@/app/lib/site-settings-service";
import { injectGoogleTagManagerHtml } from "@/lib/google-tag-manager";
import { buildLaunchHtml, isValidLaunchSlug } from "@/lib/launches";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type RouteContext = {
  params: Promise<{ slug: string }>;
};

export async function GET(_request: NextRequest, context: RouteContext) {
  const { slug } = await context.params;

  if (!isValidLaunchSlug(slug)) {
    return new NextResponse("Not found", { status: 404 });
  }

  try {
    const launch = await getPublicLaunchPage(slug);
    if (!launch) {
      return new NextResponse("Not found", { status: 404 });
    }

    let globalThumbnailUrl = "";
    try {
      globalThumbnailUrl = await getGlobalThumbnailUrl();
    } catch (error) {
      console.error("Failed to load global thumbnail:", error);
    }

    const html = injectGoogleTagManagerHtml(
      buildLaunchHtml(launch.pageHtml, launch.metadata, {
        name: launch.name,
        slug: launch.slug,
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
    console.error("Failed to render launch page:", error);
    return new NextResponse("Unable to load this launch page.", {
      status: 500,
    });
  }
}
