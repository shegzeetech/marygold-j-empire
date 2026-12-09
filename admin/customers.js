// MARYGOLD J EMPIRE - CUSTOMER MANAGEMENT

const customersList = document.getElementById("adminCustomersList");
const customerSearch = document.getElementById("customerSearch");

// Load saved customers
function getCustomers() {
    try {
        const savedCustomers = JSON.parse(
            localStorage.getItem("marygoldCustomers") || "[]"
        );

        return Array.isArray(savedCustomers) ? savedCustomers : [];
    } catch (error) {
        console.error("Could not load customers:", error);
        return [];
    }
}

// Load saved orders
function getCustomerOrders() {
    try {
        const savedOrders = JSON.parse(
            localStorage.getItem("marygoldOrders") || "[]"
        );

        return Array.isArray(savedOrders) ? savedOrders : [];
    } catch (error) {
        console.error("Could not load customer orders:", error);
        return [];
    }
}

// Safely display text
function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}

// Format registration date
function formatDate(date) {
    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
        return "Not available";
    }

    return parsedDate.toLocaleDateString("en-NG");
}

// Match customer orders using email or phone
function getOrdersForCustomer(customer, orders) {
    return orders.filter(order => {
        const sameEmail =
            customer.email &&
            order.email &&
            customer.email.toLowerCase() === order.email.toLowerCase();

        const samePhone =
            customer.phone &&
            order.phone &&
            String(customer.phone).replace(/\D/g, "") ===
            String(order.phone).replace(/\D/g, "");

        return sameEmail || samePhone;
    });
}

// Update customer statistics
function updateCustomerStats(customers, orders) {
    const thirtyDaysAgo = Date.now() - (30 * 24 * 60 * 60 * 1000);

    const newCustomers = customers.filter(customer => {
        const joined = new Date(customer.dateJoined || customer.createdAt);

        return !Number.isNaN(joined.getTime()) &&
            joined.getTime() >= thirtyDaysAgo;
    });

    const activeCustomers = customers.filter(customer =>
        getOrdersForCustomer(customer, orders).length >= 1
    );

    const returningCustomers = customers.filter(customer =>
        getOrdersForCustomer(customer, orders).length >= 2
    );

    document.getElementById("totalCustomers").textContent =
        customers.length;

    document.getElementById("newCustomers").textContent =
        newCustomers.length;

    document.getElementById("activeCustomers").textContent =
        activeCustomers.length;

    document.getElementById("returningCustomers").textContent =
        returningCustomers.length;
}

// Display customer directory
function displayCustomers() {
    const customers = getCustomers();
    const orders = getCustomerOrders();

    updateCustomerStats(customers, orders);

    const searchTerm = customerSearch.value.toLowerCase().trim();

    const filteredCustomers = customers.filter(customer => {
        const name = String(customer.name || "").toLowerCase();
        const email = String(customer.email || "").toLowerCase();
        const phone = String(customer.phone || "").toLowerCase();

        return (
            name.includes(searchTerm) ||
            email.includes(searchTerm) ||
            phone.includes(searchTerm)
        );
    });

    if (filteredCustomers.length === 0) {
        customersList.innerHTML = `
            <tr>
                <td colspan="5" style="text-align:center; padding:45px 15px;">
                    <strong>No customers found</strong>
                    <p style="color:#999; font-size:12px;">
                        Customer records will appear here when available.
                    </p>
                </td>
            </tr>
        `;
        return;
    }

    customersList.innerHTML = filteredCustomers.map(customer => {
        const customerOrders = getOrdersForCustomer(customer, orders);

        return `
            <tr>
                <td>${escapeHTML(customer.name || "Customer")}</td>

                <td>${escapeHTML(customer.email || "Not provided")}</td>

                <td>${escapeHTML(customer.phone || "Not provided")}</td>

                <td>${escapeHTML(formatDate(
                    customer.dateJoined || customer.createdAt
                ))}</td>

                <td>${customerOrders.length}</td>
            </tr>
        `;
    }).join("");
}

// Search customers
customerSearch.addEventListener("input", displayCustomers);

// Load customer directory when page opens
displayCustomers();