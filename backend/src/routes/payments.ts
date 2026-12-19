import { Router, type Request } from "express";
import { Types } from "mongoose";
import { PAYMENT_STATUSES, type PaymentStatus } from "../constants/domain.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { HttpError } from "../middleware/errorHandler.js";
import { CollectionRequest } from "../models/CollectionRequest.js";
import { Payment, type PaymentDoc } from "../models/Payment.js";
import { parseEnumFilter, parsePagination } from "../services/query.js";
import { isObjectIdString } from "../services/validation.js";

export const paymentsRouter = Router();
paymentsRouter.use(requireAuth, requireRole("customer"));

type PaymentLean = PaymentDoc & {
  _id: Types.ObjectId;
  createdAt?: Date;
  updatedAt?: Date;
};

function getCustomerObjectId(req: Request): Types.ObjectId {
  const userId = req.user?.id;
  if (!isObjectIdString(userId)) {
    throw new HttpError(401, "Invalid authentication token");
  }
  return new Types.ObjectId(userId);
}

function toIso(value: Date | undefined | null): string | null {
  if (!value) return null;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

function serializePayment(payment: PaymentLean, requestNumber: string | null) {
  return {
    id: payment._id.toString(),
    requestId: payment.requestId.toString(),
    requestNumber,
    transactionId: payment.transactionId,
    amount: payment.amount,
    method: payment.method ?? null,
    status: payment.status,
    paidAt: toIso(payment.paidAt),
    createdAt: toIso(payment.createdAt),
    updatedAt: toIso(payment.updatedAt),
  };
}

paymentsRouter.get("/my", async (req, res) => {
  const customerId = getCustomerObjectId(req);
  const pagination = parsePagination(req.query.page, req.query.limit, {
    defaultLimit: 8,
    maxLimit: 50,
  });
  const filter: Record<string, unknown> = { customerId };

  if (req.query.status !== undefined && req.query.status !== "") {
    const status = parseEnumFilter<PaymentStatus>(req.query.status, PAYMENT_STATUSES);
    if (!status) {
      throw new HttpError(400, "Invalid payment status filter");
    }
    filter.status = status;
  }

  const [docs, total] = await Promise.all([
    Payment.find(filter)
      .sort({ createdAt: -1 })
      .skip(pagination.skip)
      .limit(pagination.limit)
      .lean(),
    Payment.countDocuments(filter),
  ]);

  const requestIds = [...new Set(docs.map((payment) => payment.requestId.toString()))];
  const requests = await CollectionRequest.find({ _id: { $in: requestIds }, customerId })
    .select("requestNumber")
    .lean();
  const requestNumbers = new Map(requests.map((request) => [String(request._id), request.requestNumber]));

  const payments = docs.map((payment) =>
    serializePayment(
      payment as unknown as PaymentLean,
      requestNumbers.get(payment.requestId.toString()) ?? null,
    ),
  );
  const totalPages = total === 0 ? 0 : Math.ceil(total / pagination.limit);

  res.status(200).json({
    payments,
    pagination: {
      page: pagination.page,
      limit: pagination.limit,
      total,
      totalPages,
      hasNextPage: pagination.page < totalPages,
      hasPreviousPage: pagination.page > 1,
    },
  });
});

paymentsRouter.get("/:id", async (req, res) => {
  const customerId = getCustomerObjectId(req);
  const { id } = req.params;
  if (!isObjectIdString(id)) {
    throw new HttpError(404, "Payment not found");
  }

  const payment = await Payment.findOne({ _id: id, customerId }).lean();
  if (!payment) {
    throw new HttpError(404, "Payment not found");
  }

  const request = await CollectionRequest.findOne({
    _id: payment.requestId,
    customerId,
  })
    .select("requestNumber status paymentStatus estimatedFee finalFee")
    .lean();

  res.status(200).json({
    payment: serializePayment(payment as unknown as PaymentLean, request?.requestNumber ?? null),
    request: request
      ? {
          id: String(request._id),
          requestNumber: request.requestNumber,
          status: request.status,
          paymentStatus: request.paymentStatus,
          estimatedFee: request.estimatedFee,
          finalFee: request.finalFee ?? null,
        }
      : null,
  });
});
