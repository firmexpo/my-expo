import { NextRequest, NextResponse } from "next/server";
import {
  getSummitReviewPageByToken,
  isValidSummitReviewToken,
} from "@/app/lib/summit-service";
import { getGlobalThumbnailUrl } from "@/app/lib/site-settings-service";
import { injectPublicConsentHtml } from "@/lib/cookie-consent-snippet";
import {
  buildSummitHtml,
  injectSummitReviewBanner,
  summitPath,
} from "@/lib/summits";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type RouteContext = {
  params: Promise<{ token: string }>;
};

export async function GET(request: NextRequest, context: RouteContext) {
  const { token } = await context.params;

  if (!isValidSummitReviewToken(token)) {
    return new NextResponse("Not found", { status: 404 });
  }

  try {
    const summit = await getSummitReviewPageByToken(token);
    if (!summit) {
      return new NextResponse("Not found", { status: 404 });
    }

    if (summit.status === "public") {
      return new NextResponse(null, {
        status: 307,
        headers: { Location: summitPath(summit.slug) },
      });
    }

    if (summit.status !== "review") {
      return new NextResponse("Not found", { status: 404 });
    }

    let globalThumbnailUrl = "";
    try {
      globalThumbnailUrl = await getGlobalThumbnailUrl();
    } catch (error) {
      console.error("Failed to load global thumbnail:", error);
    }

    const html = injectPublicConsentHtml(
      injectSummitReviewBanner(
        buildSummitHtml(summit.pageHtml, summit.metadata, {
          name: summit.name,
          slug: summit.slug,
          globalThumbnailUrl,
          robots: "noindex, nofollow",
        }),
        summit.name
      )
    );

    return new NextResponse(html, {
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "private, no-store, max-age=0",
        "X-Robots-Tag": "noindex, nofollow",
        "Referrer-Policy": "no-referrer",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    console.error("Failed to render summit review page:", error);
    return new NextResponse("Unable to load this summit review page.", {
      status: 500,
    });
  }
}
