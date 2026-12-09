// MARYGOLD J EMPIRE - ORDER MANAGEMENT

const ordersList = document.getElementById("adminOrdersList");
const orderSearch = document.getElementById("orderSearch");

// Load saved orders
function getOrders() {
    try {
        const savedOrders = JSON.parse(
            localStorage.getItem("marygoldOrders") || "[]"
        );

        return Array.isArray(savedOrders) ? savedOrders : [];
    } catch (error) {
        console.error("Could not load orders:", error);
        return [];
    }
}

// Save orders
function saveOrders(orders) {
    localStorage.setItem("marygoldOrders", JSON.stringify(orders));
}

// Format prices
function formatPrice(price) {
    return "₦" + Number(price || 0).toLocaleString("en-NG");
}

// Format dates
function formatDate(date) {
    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
        return "Date unavailable";
    }

    return parsedDate.toLocaleDateString("en-NG");
}

// Update dashboard statistics
function updateOrderStats(orders) {
    document.getElementById("totalOrders").textContent = orders.length;

    document.getElementById("pendingOrders").textContent =
        orders.filter(order => order.status === "Pending").length;

    document.getElementById("processingOrders").textContent =
        orders.filter(order => order.status === "Processing").length;

    document.getElementById("deliveredOrders").textContent =
        orders.filter(order => order.status === "Delivered").length;
}

// Display orders
function displayOrders() {
    const orders = getOrders();

    updateOrderStats(orders);

    const searchTerm = orderSearch.value.toLowerCase().trim();

    const filteredOrders = orders.filter(order => {
        const orderId = String(order.id || "").toLowerCase();
        const customer = String(order.customerName || "").toLowerCase();

        return (
            orderId.includes(searchTerm) ||
            customer.includes(searchTerm)
        );
    });

    if (filteredOrders.length === 0) {
        ordersList.innerHTML = `
            <tr>
                <td colspan="7" style="text-align:center; padding:45px 15px;">
                    <strong>No orders found</strong>
                    <p style="color:#999; font-size:12px;">
                        Customer orders will appear here when available.
                    </p>
                </td>
            </tr>
        `;
        return;
    }

    ordersList.innerHTML = filteredOrders.map(order => `
        <tr>
            <td>#${escapeHTML(order.id)}</td>

            <td>${escapeHTML(order.customerName || "Customer")}</td>

            <td>${escapeHTML(formatDate(order.date))}</td>

            <td>${formatPrice(order.total)}</td>

            <td>${escapeHTML(order.paymentMethod || "Not specified")}</td>

            <td>
                <select
                    class="order-status-select"
                    data-order-id="${escapeHTML(order.id)}"
                >
                    ${["Pending", "Processing", "Shipped", "Delivered", "Cancelled"]
                        .map(status => `
                            <option
                                value="${status}"
                                ${order.status === status ? "selected" : ""}
                            >
                                ${status}
                            </option>
                        `).join("")}
                </select>
            </td>

            <td>
                <button
                    type="button"
                    class="view-order-button"
                    data-view-order="${escapeHTML(order.id)}"
                >
                    View
                </button>
            </td>
        </tr>
    `).join("");
}

// Safely display text inside HTML
function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}

// Change order status
ordersList.addEventListener("change", function(event) {
    if (!event.target.matches(".order-status-select")) return;

    const orderId = event.target.dataset.orderId;
    const orders = getOrders();

    const order = orders.find(item => String(item.id) === orderId);

    if (!order) return;

    const oldStatus = order.status;
    order.status = event.target.value;

    try {
        saveOrders(orders);
        displayOrders();
    } catch (error) {
        order.status = oldStatus;
        alert("Could not update order. Please try again.");
    }
});

// View order details
ordersList.addEventListener("click", function(event) {
    const button = event.target.closest("[data-view-order]");

    if (!button) return;

    const orderId = button.dataset.viewOrder;

    const order = getOrders().find(
        item => String(item.id) === orderId
    );

    if (!order) return;

    const items = Array.isArray(order.items)
        ? order.items.map(item =>
            `${item.name || "Product"} x ${Number(item.quantity || 1)}`
        ).join("\n")
        : "No product details available";

    alert(
        "ORDER DETAILS\n\n" +
        "Order ID: " + order.id + "\n" +
        "Customer: " + (order.customerName || "Not available") + "\n" +
        "Phone: " + (order.phone || "Not available") + "\n" +
        "Address: " + (order.address || "Not available") + "\n" +
        "Products:\n" + items + "\n\n" +
        "Total: " + formatPrice(order.total) + "\n" +
        "Payment: " + (order.paymentMethod || "Not specified") + "\n" +
        "Status: " + (order.status || "Pending")
    );
});

// Search orders
orderSearch.addEventListener("input", displayOrders);

// Show orders when page opens
displayOrders();