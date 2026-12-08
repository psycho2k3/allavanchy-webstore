const AdminOrder = require("../models/AdminOrder");
const { getCheckoutConfig } = require("../config/checkout");
const { sendOrderEmail } = require("../services/orderMailer");
const { isValidId, sendError } = require("../utils/http");
const { buildPaymentLinkEmail } = require("../utils/preorder");

const toPositiveInteger = (value, fallback) => {
    const parsed = Number.parseInt(value, 10);
    return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
};

const allowedStatuses = [
    "Pending",
    "Preorder",
    "Processing",
    "Shipped",
    "Delivered",
    "Completed",
    "Cancelled",
    "Refunded"
];

exports.getOrders = async (req, res) => {
    try {
        const orders = await AdminOrder.getAll({
            page: toPositiveInteger(req.query.page, 1),
            limit: toPositiveInteger(req.query.limit, 20),
            search: req.query.search,
            status: req.query.status
        });

        res.json(orders);
    } catch (error) {
        return sendError(res, error, "Failed to fetch orders");
    }
};

exports.getOrder = async (req, res) => {
    try {
        if (!isValidId(req.params.id)) {
            return res.status(400).json({
                message: "Invalid order id"
            });
        }

        const order = await AdminOrder.getById(req.params.id);

        if (!order) {
            return res.status(404).json({
                message: "Order not found"
            });
        }

        res.json(order);
    } catch (error) {
        return sendError(res, error, "Failed to fetch order");
    }
};

exports.updateOrderStatus = async (req, res) => {
    try {
        if (!isValidId(req.params.id)) {
            return res.status(400).json({
                message: "Invalid order id"
            });
        }

        const { status } = req.body || {};

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                message: "Invalid status"
            });
        }

        // Cancelling restores stock; re-opening a cancelled order may fail
        // with 409 if the stock has since been sold.
        const order = await AdminOrder.updateStatus(req.params.id, status);

        if (!order) {
            return res.status(404).json({
                message: "Order not found"
            });
        }

        res.json(order);
    } catch (error) {
        return sendError(res, error, "Failed to update order status");
    }
};

// POST /api/admin/orders/:id/payment-link
// Opens payment for a pre-order and emails the customer. See
// AdminOrder.releasePayment: if the email fails, nothing is changed.
exports.sendPaymentLink = async (req, res) => {
    try {
        if (!isValidId(req.params.id)) {
            return res.status(400).json({
                message: "Invalid order id"
            });
        }

        const { currency } = getCheckoutConfig();
        const storefrontUrl = (process.env.CLIENT_URL || "http://localhost:5173").replace(/\/$/, "");

        const order = await AdminOrder.releasePayment(req.params.id, async (released) => {
            try {
                await sendOrderEmail({
                    to: released.customer_email,
                    ...buildPaymentLinkEmail({
                        customerName: released.customer_name,
                        orderId: released.id,
                        total: released.total,
                        currency,
                        ordersUrl: `${storefrontUrl}/orders`
                    })
                });
            } catch (mailError) {
                console.error(`Payment link email failed for order ${released.id}:`, mailError);

                const error = new Error(
                    mailError.message === "Email is not configured"
                        ? "Email is not configured, so the payment link could not be sent. Nothing was changed."
                        : "The payment link email could not be sent. Nothing was changed."
                );
                error.status = 424;
                throw error;
            }
        });

        res.json(order);
    } catch (error) {
        return sendError(res, error, "Failed to send payment link");
    }
};
