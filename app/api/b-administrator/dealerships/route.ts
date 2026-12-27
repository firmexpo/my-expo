import { Prisma } from "@prisma/client";
import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/app/lib/auth";
import {
  dealerStatusToDb,
  dealerSupplyRangeToDb,
  serializeDealerRow,
} from "@/app/lib/dealer-service";
import {
  dealerInputError,
  dealerInputSchema,
  type DealerInputData,
} from "@/app/lib/dealer-validation";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function unauthorizedResponse() {
  return NextResponse.json(
    { ok: false, error: "Authentication required." },
    { status: 401 }
  );
}

function jsonForDb(value: unknown): Prisma.InputJsonValue {
  return JSON.parse(JSON.stringify(value)) as Prisma.InputJsonValue;
}

function dealerData(input: DealerInputData) {
  return {
    name: input.name,
    companyName: input.companyName,
    status: dealerStatusToDb(input.status),
    supplyRange: dealerSupplyRangeToDb(input.supplyRange),
    supplyRegions: jsonForDb(input.supplyRegions),
    contactName: input.contactName,
    contactRole: input.contactRole,
    email: input.email,
    phone: input.phone,
    website: input.website,
    address: input.address,
    description: input.description,
    brands: jsonForDb(input.brands),
    categories: jsonForDb(input.categories),
    highlights: jsonForDb(input.highlights),
    logoUrl: input.logoUrl,
    coverImageUrl: input.coverImageUrl,
    visibility: jsonForDb(input.visibility),
  };
}

export async function GET() {
  const session = await getAdminSession();
  if (!session) return unauthorizedResponse();

  try {
    const rows = await prisma.dealer.findMany({
      orderBy: [{ updatedAt: "desc" }, { id: "desc" }],
    });

    return NextResponse.json({
      ok: true,
      data: { items: rows.map(serializeDealerRow) },
    });
  } catch (error) {
    console.error("Failed to list dealerships:", error);
    return NextResponse.json(
      { ok: false, error: "Unable to load dealerships right now." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) return unauthorizedResponse();

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid request." },
      { status: 400 }
    );
  }

  const parsed = dealerInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: dealerInputError(parsed.error) },
      { status: 400 }
    );
  }

  try {
    const row = await prisma.dealer.create({
      data: {
        ...dealerData(parsed.data),
        createdById: session.user.id,
        updatedById: session.user.id,
      },
    });

    return NextResponse.json(
      { ok: true, data: serializeDealerRow(row) },
      { status: 201 }
    );
  } catch (error) {
    console.error("Failed to create dealership:", error);
    return NextResponse.json(
      { ok: false, error: "Unable to create the dealership right now." },
      { status: 500 }
    );
  }
}
