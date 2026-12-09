// MARYGOLD J EMPIRE - DASHBOARD

// Get saved data
function getSavedData(key) {
    try {
        const data = JSON.parse(localStorage.getItem(key) || "[]");
        return Array.isArray(data) ? data : [];
    } catch (error) {
        console.error("Could not load " + key, error);
        return [];
    }
}

// Load products, orders and customers
const adminProducts = getSavedData("marygoldAdminProducts");
const orders = getSavedData("marygoldOrders");
const customers = getSavedData("marygoldCustomers");

// Format Nigerian currency
function formatMoney(amount) {
    return "₦" + Number(amount || 0).toLocaleString("en-NG");
}

// Update dashboard statistics
function updateDashboard() {

    // Total products
    document.getElementById("dashboardProducts").textContent =
        adminProducts.length;

    // Total orders
    document.getElementById("dashboardOrders").textContent =
        orders.length;

    // Total customers
    document.getElementById("dashboardCustomers").textContent =
        customers.length;

    // Calculate sales from recorded orders
    const totalSales = orders
        .filter(order => order.status !== "Cancelled")
        .reduce((total, order) => {
            return total + Number(order.total || 0);
        }, 0);

    document.getElementById("dashboardSales").textContent =
        formatMoney(totalSales);

    displayRecentOrders();
}

// Display recent orders
function displayRecentOrders() {

    const recentOrdersContainer =
        document.getElementById("dashboardRecentOrders");

    if (orders.length === 0) {
        recentOrdersContainer.innerHTML = `
            <span>▤</span>
            <h3>No orders yet</h3>
            <p>Customer orders will appear here.</p>
        `;
        return;
    }

    // Show the latest five orders
    const recentOrders = [...orders]
        .sort((a, b) => {
            return new Date(b.date || 0) - new Date(a.date || 0);
        })
        .slice(0, 5);

    recentOrdersContainer.innerHTML = `
        <div class="recent-orders-list">
            ${recentOrders.map(order => `
                <div class="recent-order-item">

                    <div>
                        <strong>#${escapeHTML(order.id)}</strong>
                        <small>${escapeHTML(order.customerName || "Customer")}</small>
                    </div>

                    <div>
                        <strong>${formatMoney(order.total)}</strong>
                        <small>${escapeHTML(order.status || "Pending")}</small>
                    </div>

                </div>
            `).join("")}
        </div>
    `;
}

// Protect customer and order text
function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}

// Run dashboard
updateDashboard();