import { randomBytes } from "crypto";
import {
  CarrierStatus,
  Prisma,
  ShippingQuoteOfferStatus,
  ShippingQuoteStatus,
  type ShippingCarrier,
} from "@prisma/client";
import { prisma } from "@/lib/prisma";
import {
  shippingQuoteTrackingPath,
  type AdminShippingQuoteOfferInput,
  type AdminShippingQuoteRequest,
  type AdminShippingQuoteUpdateInput,
  type CarrierBoardRequest,
  type CarrierShippingQuoteDetail,
  type CustomerShippingQuoteOffer,
  type CustomerShippingQuoteRequest,
  type PublicCarrierOption,
  type ShippingQuoteOfferInput,
  type ShippingQuoteOfferRecord,
  type ShippingQuoteRequestInput,
} from "@/lib/shipping-quotes";

export class ShippingQuoteError extends Error {
  status: number;

  constructor(message: string, status = 400) {
    super(message);
    this.name = "ShippingQuoteError";
    this.status = status;
  }
}

const adminRequestInclude = {
  preferredCarrier: { select: { id: true, name: true } },
  offers: {
    orderBy: [{ createdAt: "asc" }, { id: "asc" }],
    include: { carrier: { select: { id: true, name: true } } },
  },
} satisfies Prisma.ShippingQuoteRequestInclude;

const customerRequestInclude = {
  preferredCarrier: { select: { id: true, name: true } },
  offers: {
    where: {
      status: {
        in: [
          ShippingQuoteOfferStatus.APPROVED,
          ShippingQuoteOfferStatus.ACCEPTED,
        ],
      },
    },
    orderBy: [{ amount: "asc" }, { createdAt: "asc" }],
    include: { carrier: { select: { id: true, name: true } } },
  },
} satisfies Prisma.ShippingQuoteRequestInclude;

type AdminRequestRow = Prisma.ShippingQuoteRequestGetPayload<{
  include: typeof adminRequestInclude;
}>;

type CustomerRequestRow = Prisma.ShippingQuoteRequestGetPayload<{
  include: typeof customerRequestInclude;
}>;

type OfferRow = AdminRequestRow["offers"][number];

type CarrierBoardRow = Prisma.ShippingQuoteRequestGetPayload<{
  include: { preferredCarrier: { select: { id: true; name: true } } };
}>;

function serializeAdminOffer(row: OfferRow): ShippingQuoteOfferRecord {
  return {
    id: row.id,
    requestId: row.requestId,
    carrierId: row.carrierId,
    carrierName: row.carrier?.name ?? null,
    companyName: row.companyName,
    contactName: row.contactName,
    contactEmail: row.contactEmail,
    contactPhone: row.contactPhone,
    amount: Number(row.amount),
    currency: row.currency,
    transitDays: row.transitDays,
    validUntil: row.validUntil ? row.validUntil.toISOString() : null,
    details: row.details,
    status: row.status,
    adminNotes: row.adminNotes,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

function serializeCustomerOffer(
  row: OfferRow | CustomerRequestRow["offers"][number],
): CustomerShippingQuoteOffer {
  return {
    id: row.id,
    requestId: row.requestId,
    carrierId: row.carrierId,
    carrierName: row.carrier?.name ?? null,
    companyName: row.companyName,
    contactName: row.contactName,
    contactEmail: row.contactEmail,
    contactPhone: row.contactPhone,
    amount: Number(row.amount),
    currency: row.currency,
    transitDays: row.transitDays,
    validUntil: row.validUntil ? row.validUntil.toISOString() : null,
    details: row.details,
    status: row.status,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

function baseRequestFields(
  row: AdminRequestRow | CustomerRequestRow | CarrierBoardRow,
): CarrierBoardRequest {
  return {
    id: row.id,
    reference: row.reference,
    mode: row.mode,
    preferredCarrierId: row.preferredCarrierId,
    preferredCarrierName: row.preferredCarrier?.name ?? null,
    originCountry: row.originCountry,
    originCity: row.originCity,
    originPostalCode: row.originPostalCode,
    destinationCountry: row.destinationCountry,
    destinationCity: row.destinationCity,
    destinationPostalCode: row.destinationPostalCode,
    cargoDescription: row.cargoDescription,
    weightKg: row.weightKg,
    volumeCbm: row.volumeCbm,
    palletCount: row.palletCount,
    incoterms: row.incoterms,
    readyDate: row.readyDate ? row.readyDate.toISOString() : null,
    targetDeliveryDate: row.targetDeliveryDate
      ? row.targetDeliveryDate.toISOString()
      : null,
    notes: row.notes,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

function serializeAdminRequest(row: AdminRequestRow): AdminShippingQuoteRequest {
  return {
    ...baseRequestFields(row),
    status: row.status,
    contactName: row.contactName,
    companyName: row.companyName,
    email: row.email,
    phone: row.phone,
    adminNotes: row.adminNotes,
    trackingPath: shippingQuoteTrackingPath(row.trackingToken),
    offers: row.offers.map(serializeAdminOffer),
  };
}

function serializeCustomerRequest(
  row: CustomerRequestRow,
): CustomerShippingQuoteRequest {
  return {
    ...baseRequestFields(row),
    status: row.status,
    contactName: row.contactName,
    companyName: row.companyName,
    email: row.email,
    phone: row.phone,
    offers: row.offers.map(serializeCustomerOffer),
  };
}

export async function getPublicCarrierOptions(): Promise<
  PublicCarrierOption[]
> {
  return prisma.shippingCarrier.findMany({
    where: { status: CarrierStatus.PUBLIC },
    select: { id: true, name: true },
    orderBy: [{ name: "asc" }, { id: "asc" }],
  });
}

async function resolvePublicCarrier(
  carrierId: string | null | undefined,
): Promise<Pick<ShippingCarrier, "id" | "name"> | null> {
  if (!carrierId) return null;
  const carrier = await prisma.shippingCarrier.findFirst({
    where: { id: carrierId, status: CarrierStatus.PUBLIC },
    select: { id: true, name: true },
  });
  if (!carrier) {
    throw new ShippingQuoteError(
      "The selected shipping carrier is not available.",
      400,
    );
  }
  return carrier;
}

const REFERENCE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function randomReference(): string {
  const bytes = randomBytes(6);
  let body = "";
  for (let index = 0; index < bytes.length; index += 1) {
    body += REFERENCE_ALPHABET[bytes[index] % REFERENCE_ALPHABET.length];
  }
  return `SQ-${body}`;
}

function isUniqueConstraintError(error: unknown): boolean {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === "P2002"
  );
}

export async function createQuoteRequest(
  input: ShippingQuoteRequestInput,
): Promise<{ id: string; reference: string; trackingToken: string; trackingPath: string }> {
  const preferredCarrier = await resolvePublicCarrier(input.preferredCarrierId);

  let lastError: unknown;
  for (let attempt = 0; attempt < 8; attempt += 1) {
    const reference = randomReference();
    const trackingToken = randomBytes(24).toString("base64url");
    try {
      const row = await prisma.shippingQuoteRequest.create({
        data: {
          reference,
          trackingToken,
          status: ShippingQuoteStatus.OPEN,
          mode: input.mode,
          preferredCarrierId: preferredCarrier?.id ?? null,
          contactName: input.contactName,
          companyName: input.companyName,
          email: input.email,
          phone: input.phone,
          originCountry: input.originCountry,
          originCity: input.originCity,
          originPostalCode: input.originPostalCode,
          destinationCountry: input.destinationCountry,
          destinationCity: input.destinationCity,
          destinationPostalCode: input.destinationPostalCode,
          cargoDescription: input.cargoDescription,
          weightKg: input.weightKg,
          volumeCbm: input.volumeCbm,
          palletCount: input.palletCount,
          incoterms: input.incoterms,
          readyDate: input.readyDate,
          targetDeliveryDate: input.targetDeliveryDate,
          notes: input.notes,
        },
        select: { id: true, reference: true, trackingToken: true },
      });
      return {
        ...row,
        trackingPath: shippingQuoteTrackingPath(row.trackingToken),
      };
    } catch (error) {
      if (isUniqueConstraintError(error)) {
        lastError = error;
        continue;
      }
      throw error;
    }
  }

  throw lastError ?? new Error("Unable to generate a unique quote reference.");
}

export async function getAdminQuoteRequests(): Promise<
  AdminShippingQuoteRequest[]
> {
  const rows = await prisma.shippingQuoteRequest.findMany({
    include: adminRequestInclude,
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
  });
  return rows.map(serializeAdminRequest);
}

export async function getAdminQuoteRequest(
  id: string,
): Promise<AdminShippingQuoteRequest | null> {
  const row = await prisma.shippingQuoteRequest.findUnique({
    where: { id },
    include: adminRequestInclude,
  });
  return row ? serializeAdminRequest(row) : null;
}

export async function getCustomerQuoteByToken(
  token: string,
): Promise<CustomerShippingQuoteRequest | null> {
  if (!token || token.length > 64) return null;
  const row = await prisma.shippingQuoteRequest.findUnique({
    where: { trackingToken: token },
    include: customerRequestInclude,
  });
  return row ? serializeCustomerRequest(row) : null;
}

function serializeCarrierBoardRequest(
  row: CarrierBoardRow | AdminRequestRow,
): CarrierBoardRequest {
  return baseRequestFields(row);
}

export async function getCarrierBoardRequests(): Promise<
  CarrierBoardRequest[]
> {
  const rows = await prisma.shippingQuoteRequest.findMany({
    where: { status: ShippingQuoteStatus.OPEN },
    include: { preferredCarrier: { select: { id: true, name: true } } },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    take: 200,
  });
  return rows.map(serializeCarrierBoardRequest);
}

export async function getCarrierRequestDetail(
  referenceInput: string,
): Promise<CarrierShippingQuoteDetail | null> {
  const reference = referenceInput.trim().toUpperCase();
  if (!reference || reference.length > 24) return null;
  const row = await prisma.shippingQuoteRequest.findUnique({
    where: { reference },
    include: { preferredCarrier: { select: { id: true, name: true } } },
  });
  if (!row) return null;
  return {
    ...serializeCarrierBoardRequest(row),
    status: row.status,
    acceptingOffers: row.status === ShippingQuoteStatus.OPEN,
  };
}

export async function createCarrierOffer(
  referenceInput: string,
  input: ShippingQuoteOfferInput,
): Promise<{ id: string; reference: string; status: ShippingQuoteOfferStatus }> {
  const reference = referenceInput.trim().toUpperCase();
  const request = await prisma.shippingQuoteRequest.findUnique({
    where: { reference },
    select: { id: true, reference: true, status: true },
  });
  if (!request) {
    throw new ShippingQuoteError("No quote request was found for that reference.", 404);
  }
  if (request.status !== ShippingQuoteStatus.OPEN) {
    throw new ShippingQuoteError(
      "This quote request is no longer accepting carrier offers.",
      409,
    );
  }

  const carrier = await resolvePublicCarrier(input.carrierId);
  const offer = await prisma.shippingQuoteOffer.create({
    data: {
      requestId: request.id,
      carrierId: carrier?.id ?? null,
      companyName: carrier?.name ?? input.companyName,
      contactName: input.contactName,
      contactEmail: input.contactEmail,
      contactPhone: input.contactPhone,
      amount: input.amount,
      currency: input.currency,
      transitDays: input.transitDays,
      validUntil: input.validUntil,
      details: input.details,
      status: ShippingQuoteOfferStatus.PENDING,
    },
    select: { id: true, status: true },
  });

  return { id: offer.id, reference: request.reference, status: offer.status };
}

export async function createAdminOffer(
  requestId: string,
  input: AdminShippingQuoteOfferInput,
): Promise<AdminShippingQuoteRequest> {
  const request = await prisma.shippingQuoteRequest.findUnique({
    where: { id: requestId },
    select: { id: true, status: true },
  });
  if (!request) {
    throw new ShippingQuoteError("Shipping quote request not found.", 404);
  }
  if (request.status !== ShippingQuoteStatus.OPEN) {
    throw new ShippingQuoteError(
      "Reopen this quote request before adding carrier quotes.",
      409,
    );
  }
  const carrier = await resolvePublicCarrier(input.carrierId);

  await prisma.shippingQuoteOffer.create({
    data: {
      requestId: request.id,
      carrierId: carrier?.id ?? null,
      companyName: carrier?.name ?? input.companyName,
      contactName: input.contactName,
      contactEmail: input.contactEmail,
      contactPhone: input.contactPhone,
      amount: input.amount,
      currency: input.currency,
      transitDays: input.transitDays,
      validUntil: input.validUntil,
      details: input.details,
      status: input.status,
      adminNotes: input.adminNotes,
    },
  });

  const updated = await getAdminQuoteRequest(requestId);
  if (!updated) {
    throw new ShippingQuoteError("Shipping quote request not found.", 404);
  }
  return updated;
}

type QuoteRequestState = {
  id: string;
  status: ShippingQuoteStatus;
};

type QuoteOfferState = {
  id: string;
  requestId: string;
  status: ShippingQuoteOfferStatus;
};

async function awardOfferInTransaction(
  tx: Prisma.TransactionClient,
  request: QuoteRequestState,
  offer: QuoteOfferState,
): Promise<{ requestId: string; offerId: string; alreadyAccepted: boolean }> {
  if (
    request.status === ShippingQuoteStatus.AWARDED &&
    offer.status === ShippingQuoteOfferStatus.ACCEPTED
  ) {
    return { requestId: request.id, offerId: offer.id, alreadyAccepted: true };
  }
  if (request.status !== ShippingQuoteStatus.OPEN) {
    throw new ShippingQuoteError(
      request.status === ShippingQuoteStatus.AWARDED
        ? "This quote request has already been awarded."
        : "This quote request is closed.",
      409,
    );
  }
  if (offer.status !== ShippingQuoteOfferStatus.APPROVED) {
    throw new ShippingQuoteError(
      "Approve this carrier quote before accepting it.",
      409,
    );
  }

  await tx.shippingQuoteOffer.update({
    where: { id: offer.id },
    data: { status: ShippingQuoteOfferStatus.ACCEPTED },
  });
  await tx.shippingQuoteOffer.updateMany({
    where: {
      requestId: request.id,
      id: { not: offer.id },
      status: {
        in: [
          ShippingQuoteOfferStatus.PENDING,
          ShippingQuoteOfferStatus.APPROVED,
        ],
      },
    },
    data: { status: ShippingQuoteOfferStatus.DECLINED },
  });
  await tx.shippingQuoteRequest.update({
    where: { id: request.id },
    data: { status: ShippingQuoteStatus.AWARDED },
  });

  return { requestId: request.id, offerId: offer.id, alreadyAccepted: false };
}

function isTransactionConflict(error: unknown): boolean {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === "P2034"
  );
}

const AWARD_TRANSACTION_OPTIONS = {
  isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
  maxWait: 10_000,
  timeout: 20_000,
} as const;

export async function acceptOfferByToken(
  token: string,
  offerId: string,
): Promise<{ requestId: string; offerId: string; alreadyAccepted: boolean }> {
  if (!token || token.length > 64) {
    throw new ShippingQuoteError("Quote request not found.", 404);
  }

  try {
    return await prisma.$transaction(
      async (tx) => {
        const request = await tx.shippingQuoteRequest.findUnique({
          where: { trackingToken: token },
          select: { id: true, status: true },
        });
        if (!request) {
          throw new ShippingQuoteError("Quote request not found.", 404);
        }
        const offer = await tx.shippingQuoteOffer.findUnique({
          where: { id: offerId },
          select: { id: true, requestId: true, status: true },
        });
        if (!offer || offer.requestId !== request.id) {
          throw new ShippingQuoteError("Carrier quote not found.", 404);
        }
        return awardOfferInTransaction(tx, request, offer);
      },
      AWARD_TRANSACTION_OPTIONS,
    );
  } catch (error) {
    if (isTransactionConflict(error)) {
      throw new ShippingQuoteError(
        "This quote request changed while you were accepting. Refresh and try again.",
        409,
      );
    }
    throw error;
  }
}

async function awardOfferForAdmin(
  requestId: string,
  offerId: string,
): Promise<void> {
  try {
    await prisma.$transaction(
      async (tx) => {
        const request = await tx.shippingQuoteRequest.findUnique({
          where: { id: requestId },
          select: { id: true, status: true },
        });
        if (!request) {
          throw new ShippingQuoteError("Shipping quote request not found.", 404);
        }
        const offer = await tx.shippingQuoteOffer.findUnique({
          where: { id: offerId },
          select: { id: true, requestId: true, status: true },
        });
        if (!offer || offer.requestId !== request.id) {
          throw new ShippingQuoteError("Carrier quote not found.", 404);
        }
        await awardOfferInTransaction(tx, request, offer);
      },
      AWARD_TRANSACTION_OPTIONS,
    );
  } catch (error) {
    if (isTransactionConflict(error)) {
      throw new ShippingQuoteError(
        "This quote request changed while updating the quote. Try again.",
        409,
      );
    }
    throw error;
  }
}

export async function updateAdminOffer(
  requestId: string,
  offerId: string,
  input: { status?: ShippingQuoteOfferStatus; adminNotes?: string },
): Promise<AdminShippingQuoteRequest> {
  const offer = await prisma.shippingQuoteOffer.findUnique({
    where: { id: offerId },
    include: { request: { select: { id: true, status: true } } },
  });
  if (!offer || offer.requestId !== requestId) {
    throw new ShippingQuoteError("Carrier quote not found.", 404);
  }

  if (input.status === ShippingQuoteOfferStatus.ACCEPTED) {
    await awardOfferForAdmin(requestId, offerId);
    if (input.adminNotes !== undefined) {
      await prisma.shippingQuoteOffer.update({
        where: { id: offerId },
        data: { adminNotes: input.adminNotes },
      });
    }
  } else if (input.status !== undefined) {
    if (
      offer.status === ShippingQuoteOfferStatus.ACCEPTED ||
      offer.request.status === ShippingQuoteStatus.AWARDED
    ) {
      throw new ShippingQuoteError(
        "This quote request has been awarded and its quotes are locked.",
        409,
      );
    }
    if (offer.request.status !== ShippingQuoteStatus.OPEN) {
      throw new ShippingQuoteError(
        "Reopen this quote request before changing quote statuses.",
        409,
      );
    }
    await prisma.shippingQuoteOffer.update({
      where: { id: offerId },
      data: {
        status: input.status,
        ...(input.adminNotes !== undefined
          ? { adminNotes: input.adminNotes }
          : {}),
      },
    });
  } else if (input.adminNotes !== undefined) {
    await prisma.shippingQuoteOffer.update({
      where: { id: offerId },
      data: { adminNotes: input.adminNotes },
    });
  }

  const updated = await getAdminQuoteRequest(requestId);
  if (!updated) {
    throw new ShippingQuoteError("Shipping quote request not found.", 404);
  }
  return updated;
}

export async function deleteAdminOffer(
  requestId: string,
  offerId: string,
): Promise<void> {
  const offer = await prisma.shippingQuoteOffer.findUnique({
    where: { id: offerId },
    select: { id: true, requestId: true, status: true },
  });
  if (!offer || offer.requestId !== requestId) {
    throw new ShippingQuoteError("Carrier quote not found.", 404);
  }
  if (offer.status === ShippingQuoteOfferStatus.ACCEPTED) {
    throw new ShippingQuoteError(
      "Accepted carrier quotes cannot be deleted.",
      409,
    );
  }
  await prisma.shippingQuoteOffer.delete({ where: { id: offerId } });
}

export async function updateAdminQuoteRequest(
  requestId: string,
  input: AdminShippingQuoteUpdateInput,
): Promise<AdminShippingQuoteRequest> {
  const existing = await prisma.shippingQuoteRequest.findUnique({
    where: { id: requestId },
    select: { id: true, status: true },
  });
  if (!existing) {
    throw new ShippingQuoteError("Shipping quote request not found.", 404);
  }

  const data: Prisma.ShippingQuoteRequestUpdateInput = {};

  if (input.status !== undefined && input.status !== existing.status) {
    if (existing.status === ShippingQuoteStatus.AWARDED) {
      throw new ShippingQuoteError(
        "Awarded quote requests are locked and cannot be reopened or closed.",
        409,
      );
    }
    data.status = input.status;
  }

  if (input.adminNotes !== undefined) {
    data.adminNotes = input.adminNotes;
  }

  if (input.preferredCarrierId !== undefined) {
    if (input.preferredCarrierId === null) {
      data.preferredCarrier = { disconnect: true };
    } else {
      const carrier = await resolvePublicCarrier(input.preferredCarrierId);
      if (carrier) {
        data.preferredCarrier = { connect: { id: carrier.id } };
      }
    }
  }

  if (Object.keys(data).length > 0) {
    await prisma.shippingQuoteRequest.update({
      where: { id: requestId },
      data,
    });
  }

  const updated = await getAdminQuoteRequest(requestId);
  if (!updated) {
    throw new ShippingQuoteError("Shipping quote request not found.", 404);
  }
  return updated;
}

export async function deleteAdminQuoteRequest(requestId: string): Promise<void> {
  const result = await prisma.shippingQuoteRequest.deleteMany({
    where: { id: requestId },
  });
  if (result.count === 0) {
    throw new ShippingQuoteError("Shipping quote request not found.", 404);
  }
}
