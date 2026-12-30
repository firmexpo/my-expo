import { Prisma } from "@prisma/client";
import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/app/lib/auth";
import {
  carrierCoverageRangeToDb,
  carrierStatusToDb,
  serializeCarrierRow,
} from "@/app/lib/carrier-service";
import {
  carrierInputError,
  carrierInputSchema,
  type CarrierInputData,
} from "@/app/lib/carrier-validation";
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
    { ok: false, error: "Shipping carrier not found." },
    { status: 404 }
  );
}

function validCarrierId(id: string): boolean {
  return id.length > 0 && id.length <= 191;
}

function jsonForDb(value: unknown): Prisma.InputJsonValue {
  return JSON.parse(JSON.stringify(value)) as Prisma.InputJsonValue;
}

function carrierData(input: CarrierInputData) {
  return {
    name: input.name,
    status: carrierStatusToDb(input.status),
    coverageRange: carrierCoverageRangeToDb(input.coverageRange),
    coverageRegions: jsonForDb(input.coverageRegions),
    coverageCountries: jsonForDb(input.coverageCountries),
    contactName: input.contactName,
    contactRole: input.contactRole,
    email: input.email,
    phone: input.phone,
    website: input.website,
    address: input.address,
    description: input.description,
    services: jsonForDb(input.services),
    logoUrl: input.logoUrl,
    coverImageUrl: input.coverImageUrl,
    visibility: jsonForDb(input.visibility),
  };
}

export async function GET(_request: NextRequest, context: RouteContext) {
  const session = await getAdminSession();
  if (!session) return unauthorizedResponse();

  const { id } = await context.params;
  if (!validCarrierId(id)) return notFoundResponse();

  try {
    const row = await prisma.shippingCarrier.findUnique({ where: { id } });
    if (!row) return notFoundResponse();

    return NextResponse.json({
      ok: true,
      data: serializeCarrierRow(row),
    });
  } catch (error) {
    console.error("Failed to load shipping carrier:", error);
    return NextResponse.json(
      { ok: false, error: "Unable to load the shipping carrier right now." },
      { status: 500 }
    );
  }
}

async function updateCarrier(request: NextRequest, context: RouteContext) {
  const session = await getAdminSession();
  if (!session) return unauthorizedResponse();

  const { id } = await context.params;
  if (!validCarrierId(id)) return notFoundResponse();

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid request." },
      { status: 400 }
    );
  }

  const parsed = carrierInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: carrierInputError(parsed.error) },
      { status: 400 }
    );
  }

  try {
    const existing = await prisma.shippingCarrier.findUnique({
      where: { id },
      select: { id: true },
    });
    if (!existing) return notFoundResponse();

    const row = await prisma.shippingCarrier.update({
      where: { id },
      data: {
        ...carrierData(parsed.data),
        updatedById: session.user.id,
      },
    });

    return NextResponse.json({
      ok: true,
      data: serializeCarrierRow(row),
    });
  } catch (error) {
    console.error("Failed to update shipping carrier:", error);
    return NextResponse.json(
      { ok: false, error: "Unable to update the shipping carrier right now." },
      { status: 500 }
    );
  }
}

export function PUT(request: NextRequest, context: RouteContext) {
  return updateCarrier(request, context);
}

export function PATCH(request: NextRequest, context: RouteContext) {
  return updateCarrier(request, context);
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  const session = await getAdminSession();
  if (!session) return unauthorizedResponse();

  const { id } = await context.params;
  if (!validCarrierId(id)) return notFoundResponse();

  try {
    const result = await prisma.shippingCarrier.deleteMany({ where: { id } });
    if (result.count === 0) return notFoundResponse();

    return NextResponse.json({ ok: true, data: { id } });
  } catch (error) {
    console.error("Failed to delete shipping carrier:", error);
    return NextResponse.json(
      { ok: false, error: "Unable to delete the shipping carrier right now." },
      { status: 500 }
    );
  }
}
