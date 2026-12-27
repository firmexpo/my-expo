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
    { ok: false, error: "Dealership not found." },
    { status: 404 }
  );
}

function validDealerId(id: string): boolean {
  return id.length > 0 && id.length <= 191;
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

export async function GET(_request: NextRequest, context: RouteContext) {
  const session = await getAdminSession();
  if (!session) return unauthorizedResponse();

  const { id } = await context.params;
  if (!validDealerId(id)) return notFoundResponse();

  try {
    const row = await prisma.dealer.findUnique({ where: { id } });
    if (!row) return notFoundResponse();

    return NextResponse.json({
      ok: true,
      data: serializeDealerRow(row),
    });
  } catch (error) {
    console.error("Failed to load dealership:", error);
    return NextResponse.json(
      { ok: false, error: "Unable to load the dealership right now." },
      { status: 500 }
    );
  }
}

async function updateDealer(request: NextRequest, context: RouteContext) {
  const session = await getAdminSession();
  if (!session) return unauthorizedResponse();

  const { id } = await context.params;
  if (!validDealerId(id)) return notFoundResponse();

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
    const existing = await prisma.dealer.findUnique({
      where: { id },
      select: { id: true },
    });
    if (!existing) return notFoundResponse();

    const row = await prisma.dealer.update({
      where: { id },
      data: {
        ...dealerData(parsed.data),
        updatedById: session.user.id,
      },
    });

    return NextResponse.json({
      ok: true,
      data: serializeDealerRow(row),
    });
  } catch (error) {
    console.error("Failed to update dealership:", error);
    return NextResponse.json(
      { ok: false, error: "Unable to update the dealership right now." },
      { status: 500 }
    );
  }
}

export function PUT(request: NextRequest, context: RouteContext) {
  return updateDealer(request, context);
}

export function PATCH(request: NextRequest, context: RouteContext) {
  return updateDealer(request, context);
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  const session = await getAdminSession();
  if (!session) return unauthorizedResponse();

  const { id } = await context.params;
  if (!validDealerId(id)) return notFoundResponse();

  try {
    const result = await prisma.dealer.deleteMany({ where: { id } });
    if (result.count === 0) return notFoundResponse();

    return NextResponse.json({ ok: true, data: { id } });
  } catch (error) {
    console.error("Failed to delete dealership:", error);
    return NextResponse.json(
      { ok: false, error: "Unable to delete the dealership right now." },
      { status: 500 }
    );
  }
}
