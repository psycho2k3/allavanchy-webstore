// Pre-order rules in one place, as plain functions with no database or
// network access, so they can be unit tested (see test/preorder.test.js).
//
// How a pre-order works:
//   * Site setting order_mode = 'preorder' makes new orders pre-orders.
//   * A pre-order reserves no stock and is not paid yet (status 'Preorder').
//   * When stock is ready an admin "sends the payment link": stock is reserved,
//     payment_link_sent_at is set and the customer is emailed.
//   * Only then can the customer pay (through the normal Paystack checkout).

const PREORDER_MODE = "preorder";

// Pre-orders hold no stock, so cap how many of one product can be requested.
const PREORDER_MAX_QUANTITY_PER_PRODUCT = 10;

const isPreorderMode = (settings) =>
    Boolean(settings) && settings.order_mode === PREORDER_MODE;

const isPreorderOrder = (order) =>
    Boolean(order) && order.order_type === "preorder";

// A normal order can always be paid. A pre-order can be paid only after
// its payment link has been sent.
const isPaymentOpen = (order) =>
    !isPreorderOrder(order) || Boolean(order.payment_link_sent_at);

// Cancelling gives stock back only if the order actually holds it.
const shouldRestoreStockOnCancel = (order) =>
    Boolean(order) && order.stock_reserved === true;

// Re-opening a cancelled order reserves stock again, except for a pre-order
// whose payment link was never sent (it never held stock).
const shouldReserveStockOnReopen = (order) => isPaymentOpen(order);

const getPreorderQuantityError = (productName, quantity) =>
    quantity > PREORDER_MAX_QUANTITY_PER_PRODUCT
        ? `You can pre-order up to ${PREORDER_MAX_QUANTITY_PER_PRODUCT} of ${productName}`
        : null;

// Whether an admin may send (or re-send) the payment link for this order.
const getPaymentLinkBlocker = (order) => {
    if (!order) return { status: 404, message: "Order not found" };

    if (!isPreorderOrder(order)) {
        return { status: 400, message: "Only pre-orders need a payment link" };
    }

    if (order.status === "Cancelled") {
        return { status: 400, message: "This order has been cancelled" };
    }

    if (order.payment_status === "paid") {
        return { status: 400, message: "This order has already been paid" };
    }

    return null;
};

const formatAmount = (total, currency) =>
    `${currency} ${Number(total).toFixed(2)}`;

const greeting = (name) => (name ? `Hi ${name},` : "Hello,");

const buildPreorderConfirmationEmail = ({ customerName, orderId, total, currency, note }) => ({
    subject: `Your ALLAVANCHY pre-order #${orderId} is secured`,
    text: [
        greeting(customerName),
        "",
        `Thank you. Your pre-order #${orderId} is secured. No payment has been taken.`,
        "",
        `Order total: ${formatAmount(total, currency)}`,
        note ? `Estimated timing: ${note}` : "",
        "",
        "When your order is ready, we will email you a link to pay. Your order will be processed once payment is received.",
        "",
        "ALLAVANCHY"
    ].filter((line, index, lines) => line !== "" || lines[index - 1] !== "").join("\n")
});

const buildPaymentLinkEmail = ({ customerName, orderId, total, currency, ordersUrl }) => ({
    subject: `Your ALLAVANCHY order #${orderId} is ready for payment`,
    text: [
        greeting(customerName),
        "",
        `Good news: your pre-order #${orderId} is ready.`,
        `Order total: ${formatAmount(total, currency)}`,
        "",
        "To complete your order, sign in and pay securely here:",
        ordersUrl,
        "",
        "Open My Orders and choose Pay Now next to this order. Your order will be processed once payment is received.",
        "",
        "ALLAVANCHY"
    ].join("\n")
});

module.exports = {
    PREORDER_MODE,
    PREORDER_MAX_QUANTITY_PER_PRODUCT,
    isPreorderMode,
    isPreorderOrder,
    isPaymentOpen,
    shouldRestoreStockOnCancel,
    shouldReserveStockOnReopen,
    getPreorderQuantityError,
    getPaymentLinkBlocker,
    formatAmount,
    buildPreorderConfirmationEmail,
    buildPaymentLinkEmail
};
