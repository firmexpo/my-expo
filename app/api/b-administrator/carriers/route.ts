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

function unauthorizedResponse() {
  return NextResponse.json(
    { ok: false, error: "Authentication required." },
    { status: 401 }
  );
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

export async function GET() {
  const session = await getAdminSession();
  if (!session) return unauthorizedResponse();

  try {
    const rows = await prisma.shippingCarrier.findMany({
      orderBy: [{ updatedAt: "desc" }, { id: "desc" }],
    });

    return NextResponse.json({
      ok: true,
      data: { items: rows.map(serializeCarrierRow) },
    });
  } catch (error) {
    console.error("Failed to list shipping carriers:", error);
    return NextResponse.json(
      { ok: false, error: "Unable to load shipping carriers right now." },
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

  const parsed = carrierInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: carrierInputError(parsed.error) },
      { status: 400 }
    );
  }

  try {
    const row = await prisma.shippingCarrier.create({
      data: {
        ...carrierData(parsed.data),
        createdById: session.user.id,
        updatedById: session.user.id,
      },
    });

    return NextResponse.json(
      { ok: true, data: serializeCarrierRow(row) },
      { status: 201 }
    );
  } catch (error) {
    console.error("Failed to create shipping carrier:", error);
    return NextResponse.json(
      { ok: false, error: "Unable to create the shipping carrier right now." },
      { status: 500 }
    );
  }
}
