import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getApiErrorMessage, getOrder, sendPaymentLink, updateOrderStatus } from "./adminApi.js";
import { formatMoney, useCurrency } from "./money.js";
import "./admin.css";

// "Preorder" is the stored value; show it as "Pre-order".
const statusLabel = (status) => (status === "Preorder" ? "Pre-order" : status);

const statusOptions = [
  "Pending",
  "Preorder",
  "Processing",
  "Shipped",
  "Delivered",
  "Completed",
  "Cancelled",
  "Refunded",
];

function OrderDetail() {
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);
  const [status, setStatus] = useState({ type: "", message: "" });
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const currency = useCurrency();

  const loadOrder = async () => {
    setIsLoading(true);

    try {
      const data = await getOrder(orderId);
      setOrder(data);
    } catch (error) {
      setStatus({
        type: "error",
        message: getApiErrorMessage(error, "Unable to load order"),
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadOrder();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orderId]);

  const changeStatus = async (event) => {
    const nextStatus = event.target.value;
    setIsSaving(true);

    try {
      const updatedOrder = await updateOrderStatus(order.id, nextStatus);
      setOrder((currentOrder) => ({ ...currentOrder, ...updatedOrder }));
      setStatus({ type: "success", message: "Order status updated" });
    } catch (error) {
      setStatus({
        type: "error",
        message: getApiErrorMessage(error, "Unable to update status"),
      });
    } finally {
      setIsSaving(false);
    }
  };

  const sendLink = async () => {
    const resend = Boolean(order.payment_link_sent_at);
    const question = resend
      ? "Send the payment link email again?"
      : "This reserves stock for this pre-order and emails the customer a link to pay. Continue?";

    if (!window.confirm(question)) return;

    setIsSaving(true);

    try {
      const updatedOrder = await sendPaymentLink(order.id);
      setOrder((currentOrder) => ({ ...currentOrder, ...updatedOrder }));
      setStatus({ type: "success", message: `Payment link emailed to ${order.customer_email}` });
    } catch (error) {
      setStatus({
        type: "error",
        message: getApiErrorMessage(error, "Unable to send payment link"),
      });
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <section className="admin-panel">
        <div className="admin-empty-state">Loading order...</div>
      </section>
    );
  }

  if (!order) {
    return (
      <section className="admin-panel">
        <p className="admin-alert admin-alert-error">{status.message || "Order not found."}</p>
        <Link className="admin-secondary-button" style={{ marginTop: "20px" }} to="/orders">
          Back to orders
        </Link>
      </section>
    );
  }

  return (
    <section className="admin-panel">
      <div className="admin-page-header">
        <div>
          <p className="admin-kicker">Order</p>
          <h2>#{order.id}</h2>
        </div>
        <Link className="admin-secondary-button" to="/orders">
          Back to orders
        </Link>
      </div>

      {status.message && <p className={`admin-alert admin-alert-${status.type}`}>{status.message}</p>}

      <div className="admin-dashboard-grid" style={{ marginTop: "24px" }}>
        <div className="admin-dashboard-panel">
          <h3>Customer</h3>
          <ul className="admin-list">
            <li><span>Name</span><span>{order.customer_name || "Guest"}</span></li>
            <li><span>Email</span><span>{order.customer_email || "—"}</span></li>
            <li><span>Placed</span><span>{new Date(order.created_at).toLocaleDateString()}</span></li>
            <li><span>Type</span><span>{order.order_type === "preorder" ? "Pre-order" : "Standard"}</span></li>
            <li><span>Payment</span><span>{order.payment_status === "paid" ? "Paid" : "Unpaid"}</span></li>
            {order.order_type === "preorder" && (
              <li>
                <span>Payment link</span>
                <span>
                  {order.payment_link_sent_at
                    ? `Sent ${new Date(order.payment_link_sent_at).toLocaleString()}`
                    : "Not sent yet"}
                </span>
              </li>
            )}
            {order.paid_at && (
              <li><span>Paid on</span><span>{new Date(order.paid_at).toLocaleDateString()}</span></li>
            )}
            {order.payment_reference && (
              <li><span>Paystack ref</span><span>{order.payment_reference}</span></li>
            )}
          </ul>
        </div>

        <div className="admin-dashboard-panel">
          <h3>Status</h3>
          <label className="admin-form" style={{ margin: 0 }}>
            Order status
            <select
              className="admin-select"
              disabled={isSaving}
              onChange={changeStatus}
              value={order.status}
            >
              {statusOptions.map((option) => (
                <option key={option} value={option}>
                  {statusLabel(option)}
                </option>
              ))}
            </select>
          </label>

          {order.order_type === "preorder" &&
            order.payment_status !== "paid" &&
            order.status !== "Cancelled" && (
              <button
                className="admin-primary-button"
                disabled={isSaving}
                onClick={sendLink}
                style={{ marginTop: "16px" }}
                type="button"
              >
                {order.payment_link_sent_at ? "Resend payment link" : "Send payment link"}
              </button>
            )}
        </div>
      </div>

      <div className="admin-page-header" style={{ marginTop: "32px" }}>
        <h3 style={{ margin: 0 }}>Items</h3>
      </div>

      {!order.items || order.items.length === 0 ? (
        <div className="admin-empty-state">No line items recorded for this order.</div>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Size</th>
                <th>Quantity</th>
                <th>Price</th>
                <th>Subtotal</th>
              </tr>
            </thead>
            <tbody>
              {order.items.map((item, index) => (
                <tr key={item.id ?? index}>
                  <td>
                    {item.product_name || "Unnamed product"}
                    {/* product_id is null once the product has been deleted */}
                    {item.product_id == null && (
                      <span style={{ color: "var(--admin-muted)" }}> (product removed)</span>
                    )}
                  </td>
                  <td>{item.size || "—"}</td>
                  <td>{item.quantity}</td>
                  <td>{formatMoney(item.price, currency)}</td>
                  <td>
                    {formatMoney(Number(item.price || 0) * Number(item.quantity || 0), currency)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="admin-page-header" style={{ marginTop: "20px" }}>
        <div />
        <p style={{ fontWeight: 700 }}>
          Order total: {formatMoney(order.total, currency)}
        </p>
      </div>
    </section>
  );
}

export default OrderDetail;
