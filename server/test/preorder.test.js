const test = require("node:test");
const assert = require("node:assert/strict");

const {
    PREORDER_MAX_QUANTITY_PER_PRODUCT,
    isPreorderMode,
    isPreorderOrder,
    isPaymentOpen,
    shouldRestoreStockOnCancel,
    shouldReserveStockOnReopen,
    getPreorderQuantityError,
    getPaymentLinkBlocker,
    buildPreorderConfirmationEmail,
    buildPaymentLinkEmail
} = require("../src/utils/preorder");

const standardOrder = { order_type: "standard", status: "Pending", payment_status: "unpaid", stock_reserved: true };
const unreleasedPreorder = { order_type: "preorder", status: "Preorder", payment_status: "unpaid", stock_reserved: false, payment_link_sent_at: null };
const releasedPreorder = { ...unreleasedPreorder, stock_reserved: true, payment_link_sent_at: "2026-12-01T10:00:00Z" };

test("isPreorderMode is true only when order_mode is 'preorder'", () => {
    assert.equal(isPreorderMode({ order_mode: "preorder" }), true);
    assert.equal(isPreorderMode({ order_mode: "live" }), false);
    assert.equal(isPreorderMode({}), false);
    assert.equal(isPreorderMode(null), false);
});

test("isPreorderOrder recognises pre-orders", () => {
    assert.equal(isPreorderOrder(unreleasedPreorder), true);
    assert.equal(isPreorderOrder(standardOrder), false);
    assert.equal(isPreorderOrder(undefined), false);
});

test("a standard order can always be paid", () => {
    assert.equal(isPaymentOpen(standardOrder), true);
});

test("a pre-order can be paid only after its payment link was sent", () => {
    assert.equal(isPaymentOpen(unreleasedPreorder), false);
    assert.equal(isPaymentOpen(releasedPreorder), true);
});

test("cancelling restores stock only for an order that holds stock", () => {
    assert.equal(shouldRestoreStockOnCancel(standardOrder), true);
    assert.equal(shouldRestoreStockOnCancel(releasedPreorder), true);
    // Cancelling an unreleased pre-order must not add stock that was never taken.
    assert.equal(shouldRestoreStockOnCancel(unreleasedPreorder), false);
    assert.equal(shouldRestoreStockOnCancel(undefined), false);
});

test("re-opening reserves stock except for an unreleased pre-order", () => {
    assert.equal(shouldReserveStockOnReopen(standardOrder), true);
    assert.equal(shouldReserveStockOnReopen(releasedPreorder), true);
    assert.equal(shouldReserveStockOnReopen(unreleasedPreorder), false);
});

test("pre-order quantity is capped per product", () => {
    assert.equal(getPreorderQuantityError("Coat", PREORDER_MAX_QUANTITY_PER_PRODUCT), null);
    assert.match(
        getPreorderQuantityError("Coat", PREORDER_MAX_QUANTITY_PER_PRODUCT + 1),
        /up to 10 of Coat/
    );
});

test("getPaymentLinkBlocker explains why a link cannot be sent", () => {
    assert.deepEqual(getPaymentLinkBlocker(undefined), { status: 404, message: "Order not found" });
    assert.equal(getPaymentLinkBlocker(standardOrder).status, 400);
    assert.match(getPaymentLinkBlocker({ ...unreleasedPreorder, status: "Cancelled" }).message, /cancelled/);
    assert.match(getPaymentLinkBlocker({ ...unreleasedPreorder, payment_status: "paid" }).message, /already been paid/);
});

test("getPaymentLinkBlocker allows unreleased and already released pre-orders", () => {
    assert.equal(getPaymentLinkBlocker(unreleasedPreorder), null);
    assert.equal(getPaymentLinkBlocker(releasedPreorder), null);
});

test("pre-order confirmation email says nothing was charged", () => {
    const email = buildPreorderConfirmationEmail({
        customerName: "Ayanda",
        orderId: 42,
        total: 150,
        currency: "USD",
        note: "Estimated dispatch: March 2027"
    });

    assert.match(email.subject, /#42/);
    assert.match(email.text, /Hi Ayanda,/);
    assert.match(email.text, /No payment has been taken/);
    assert.match(email.text, /USD 150\.00/);
    assert.match(email.text, /Estimated dispatch: March 2027/);
});

test("pre-order confirmation email works without a note or name", () => {
    const email = buildPreorderConfirmationEmail({ orderId: 7, total: "20.5", currency: "ZAR" });

    assert.match(email.text, /^Hello,/);
    assert.doesNotMatch(email.text, /Estimated timing/);
    assert.match(email.text, /ZAR 20\.50/);
});

test("payment link email contains the link and the order total", () => {
    const email = buildPaymentLinkEmail({
        customerName: "Ayanda",
        orderId: 42,
        total: 150,
        currency: "USD",
        ordersUrl: "https://shop.example/orders"
    });

    assert.match(email.subject, /#42/);
    assert.match(email.text, /https:\/\/shop\.example\/orders/);
    assert.match(email.text, /USD 150\.00/);
});
