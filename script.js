/* =========================================
   MARYGOLD J EMPIRE
   COMPLETE SHOPPING WEBSITE
   IMPROVED VERSION
========================================= */

const whatsappNumber = "2349033709140";

const CART_KEY = "marygoldCart";
const PRODUCTS_KEY = "marygoldAdminProducts";
const FAVORITES_KEY = "marygoldFavorites";

/* =========================================
   1. DEMONSTRATION PRODUCTS
========================================= */

const demoProducts = [
    {
        id: 1,
        name: "Elegant Women's Outfit",
        category: "Women",
        price: 18000,
        image: "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?w=700",
        description: "Elegant and stylish women's outfit."
    },
    {
        id: 2,
        name: "Classic Men's Outfit",
        category: "Men",
        price: 22000,
        image: "https://images.unsplash.com/photo-1617137968427-85924c800a22?w=700",
        description: "A smart and comfortable men's outfit."
    },
    {
        id: 3,
        name: "Fashion Handbag",
        category: "Accessories",
        price: 12000,
        image: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=700",
        description: "Beautiful handbag for everyday use."
    },
    {
        id: 4,
        name: "Stylish Women's Shoes",
        category: "Shoes",
        price: 15000,
        image: "https://images.unsplash.com/photo-1543163521-1bf539c55dd2?w=700",
        description: "Stylish footwear for different occasions."
    },
    {
        id: 5,
        name: "Casual Fashion Wear",
        category: "Women",
        price: 16000,
        image: "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=700",
        description: "Comfortable casual fashion wear."
    },
    {
        id: 6,
        name: "Modern Men's Shoes",
        category: "Shoes",
        price: 20000,
        image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=700",
        description: "Modern shoes with a stylish finish."
    },
    {
        id: 7,
        name: "Baby Fashion Outfit",
        category: "Babies",
        price: 9000,
        image: "https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?w=700",
        description: "Cute and comfortable baby clothing."
    },
    {
        id: 8,
        name: "Fashion Accessories",
        category: "Accessories",
        price: 8000,
        image: "https://images.unsplash.com/photo-1611652022419-a9419f74343d?w=700",
        description: "Fashion accessories to complete your look."
    }
];

/* =========================================
   2. LOAD ADMIN PRODUCTS
========================================= */

function readStorage(key, fallback) {
    try {
        const saved = JSON.parse(localStorage.getItem(key));
        return saved === null ? fallback : saved;
    } catch (error) {
        return fallback;
    }
}

let savedAdminProducts = readStorage(PRODUCTS_KEY, []);

if (!Array.isArray(savedAdminProducts)) {
    savedAdminProducts = [];
}

let products = [...demoProducts];

savedAdminProducts.forEach(product => {
    if (!product) return;

    const productId = Number(product.id);

    const existingIndex = products.findIndex(
        item => Number(item.id) === productId
    );

    const cleanProduct = {
        id: product.id,
        name: product.name || "Unnamed Product",
        category: product.category || "Accessories",
        price: Number(product.price) || 0,
        image: product.image || "",
        description: product.description || ""
    };

    if (existingIndex >= 0) {
        products[existingIndex] = cleanProduct;
    } else {
        products.push(cleanProduct);
    }
});

/* =========================================
   3. CATEGORY SETTINGS
========================================= */

const categorySettings = [
    {
        key: "bags",
        gridId: "bagsGrid",
        sectionId: "bags",
        label: "Bags & Handbags"
    },
    {
        key: "men",
        gridId: "menGrid",
        sectionId: "men",
        label: "Men's Clothing"
    },
    {
        key: "women",
        gridId: "womenGrid",
        sectionId: "women",
        label: "Women's Clothing"
    },
    {
        key: "babies",
        gridId: "babiesGrid",
        sectionId: "babies",
        label: "Baby & Children's Clothing"
    },
    {
        key: "shoes",
        gridId: "shoesGrid",
        sectionId: "shoes",
        label: "Shoes & Footwear"
    },
    {
        key: "accessories",
        gridId: "accessoriesGrid",
        sectionId: "accessories",
        label: "Watches & Accessories"
    }
];

const categoryDisplayLimit = 4;
const categoryShowAll = {};

/* =========================================
   4. IDENTIFY THE CORRECT CATEGORY
========================================= */

function getProductCategory(product) {
    const name = String(product.name || "").toLowerCase();
    const category = String(product.category || "").toLowerCase();

    const combined = name + " " + category;

    if (/bag|handbag|purse/.test(combined)) {
        return "bags";
    }

    if (/shoe|slipper|sandal|footwear|sneaker/.test(combined)) {
        return "shoes";
    }

    if (/baby|babies|child|children|kids|kid's/.test(combined)) {
        return "babies";
    }

    if (
        /women|woman|female|lady|ladies/.test(combined)
    ) {
        return "women";
    }

    if (
        /men|man|male|gentlemen|gentleman's/.test(combined)
    ) {
        return "men";
    }

    return "accessories";
}

/* =========================================
   5. LOAD SHOPPING BAG AND FAVORITES
========================================= */

let shoppingBag = readStorage(CART_KEY, []);

if (!Array.isArray(shoppingBag)) {
    shoppingBag = [];
}

shoppingBag = shoppingBag.filter(item =>
    item && products.some(
        product => Number(product.id) === Number(item.id)
    )
);

let favorites = readStorage(FAVORITES_KEY, []);

if (!Array.isArray(favorites)) {
    favorites = [];
}

/* =========================================
   6. HTML ELEMENTS
========================================= */

const productGrid = document.getElementById("productGrid");
const cartCount = document.getElementById("cartCount");
const productSearch = document.getElementById("productSearch");

const cartItemsContainer = document.getElementById("cartItems");
const cartSubtotal = document.getElementById("cartSubtotal");
const cartTotal = document.getElementById("cartTotal");

const checkoutButton = document.getElementById("checkoutButton");
const checkoutItems = document.getElementById("checkoutItems");
const checkoutSubtotal = document.getElementById("checkoutSubtotal");
const checkoutTotal = document.getElementById("checkoutTotal");
const checkoutForm = document.getElementById("checkoutForm");

/* =========================================
   7. PRICE AND STORAGE FUNCTIONS
========================================= */

function formatPrice(price) {
    return "₦" + Number(price || 0).toLocaleString("en-NG");
}

function saveShoppingBag() {
    localStorage.setItem(CART_KEY, JSON.stringify(shoppingBag));
}

function saveFavorites() {
    localStorage.setItem(
        FAVORITES_KEY,
        JSON.stringify(favorites)
    );
}

function updateCartCount() {
    if (!cartCount) return;

    const totalItems = shoppingBag.reduce(
        (total, item) => total + Number(item.quantity || 0),
        0
    );

    cartCount.textContent = totalItems;
}

/* =========================================
   8. CREATE PRODUCT CARDS
========================================= */

function createProductCard(product) {
    const isFavorite = favorites.some(
        id => Number(id) === Number(product.id)
    );

    return `
        <div class="product-card">

            <a
                href="product.html?id=${encodeURIComponent(product.id)}"
                class="product-image-link"
            >
                <img
                    src="${product.image}"
                    alt="${product.name}"
                    class="product-image"
                    loading="lazy"
                >
            </a>

            <button
                class="favorite-toggle ${isFavorite ? "is-favorite" : ""}"
                data-favorite-id="${product.id}"
                type="button"
                aria-label="Add to favorites"
            >
                ${isFavorite ? "♥" : "♡"}
            </button>

            <div class="product-info">

                <p class="product-category">
                    ${product.category}
                </p>

                <h3>${product.name}</h3>

                <p class="product-price">
                    ${formatPrice(product.price)}
                </p>

                <button
                    class="add-to-bag"
                    data-id="${product.id}"
                    type="button"
                >
                    Add to Bag
                </button>

            </div>

        </div>
    `;
}

/* =========================================
   9. DISPLAY CATEGORY PRODUCTS
========================================= */

function displayCategoryProducts() {
    categorySettings.forEach(category => {
        const grid = document.getElementById(category.gridId);

        if (!grid) return;

        const categoryProducts = products.filter(
            product => getProductCategory(product) === category.key
        );

        const showAll = categoryShowAll[category.key] === true;

        const visibleProducts = showAll
            ? categoryProducts
            : categoryProducts.slice(0, categoryDisplayLimit);

        if (categoryProducts.length === 0) {
            grid.innerHTML = `
                <p class="empty-message">
                    New products coming soon.
                </p>
            `;
        } else {
            grid.innerHTML = visibleProducts
                .map(createProductCard)
                .join("");
        }

        const viewAllButton = document.querySelector(
            `[data-category="${category.label}"]`
        );

        const allButtons = document.querySelectorAll("[data-category]");

        allButtons.forEach(button => {
            if (
                button.dataset.category.toLowerCase() === category.key
            ) {
                button.style.display =
                    categoryProducts.length > categoryDisplayLimit
                        ? ""
                        : "none";

                button.textContent = showAll ? "Show Less" : "View All";
            }
        });
    });
}
/* =========================================
   10. VIEW ALL CATEGORY PRODUCTS
========================================= */

document.addEventListener("click", function(event) {
    const button = event.target.closest("[data-category]");

    if (!button) return;

    const categoryKey = button.dataset.category.toLowerCase();

    const categoryExists = categorySettings.some(
        category => category.key === categoryKey
    );

    if (!categoryExists) return;

    event.preventDefault();

    categoryShowAll[categoryKey] =
        !categoryShowAll[categoryKey];

    displayCategoryProducts();
});

/* =========================================
   11. SEARCH PRODUCTS
========================================= */

function displayProducts(productList = products) {
    const searchResults = document.getElementById("searchResults");

    if (!searchResults) return;

    searchResults.innerHTML = productList.length
        ? `
            <div class="section-heading">
                <h2>Search Results</h2>
            </div>
            <div class="product-grid">
                ${productList.map(createProductCard).join("")}
            </div>
        `
        : `
            <p class="empty-message">
                No products found. Try another search.
            </p>
        `;
}

if (productSearch) {
    productSearch.addEventListener("input", function() {
        const term = this.value.trim().toLowerCase();

        const searchResults = document.getElementById("searchResults");

        if (!term) {
            if (searchResults) {
                searchResults.style.display = "none";
            }

            categorySettings.forEach(category => {
                const section = document.getElementById(category.sectionId);

                if (section) section.style.display = "";
            });

            displayCategoryProducts();
            return;
        }

        const results = products.filter(product => {
            const name = String(product.name || "").toLowerCase();
            const category = String(product.category || "").toLowerCase();
            const description = String(product.description || "").toLowerCase();

            return (
                name.includes(term) ||
                category.includes(term) ||
                description.includes(term) ||
                getProductCategory(product).includes(term)
            );
        });

        categorySettings.forEach(category => {
            const section = document.getElementById(category.sectionId);

            if (section) section.style.display = "none";
        });

        displayProducts(results);

        if (searchResults) {
            searchResults.style.display = "";
            searchResults.hidden = false;
        }
    });
}

/* =========================================
   12. FAVORITES
========================================= */

function toggleFavorite(productId) {
    const id = Number(productId);

    const exists = favorites.some(
        favoriteId => Number(favoriteId) === id
    );

    if (exists) {
        favorites = favorites.filter(
            favoriteId => Number(favoriteId) !== id
        );
    } else {
        favorites.push(id);
    }

    saveFavorites();
    displayCategoryProducts();

    if (productSearch && productSearch.value.trim()) {
        const term = productSearch.value.trim().toLowerCase();

        displayProducts(products.filter(product =>
            String(product.name || "").toLowerCase().includes(term) ||
            String(product.category || "").toLowerCase().includes(term) ||
            String(product.description || "").toLowerCase().includes(term)
        ));
    }

    displayFavorites();
}

function displayFavorites() {
    const favoritesGrid = document.getElementById("favoritesGrid");

    if (!favoritesGrid) return;

    const favoriteProducts = products.filter(product =>
        favorites.some(id => Number(id) === Number(product.id))
    );

    favoritesGrid.innerHTML = favoriteProducts.length
        ? favoriteProducts.map(createProductCard).join("")
        : `
            <p class="empty-message">
                You haven't saved any favorites yet.
            </p>
        `;
}

/* =========================================
   13. FAVORITE BUTTON EVENTS
========================================= */

document.addEventListener("click", function(event) {
    const button = event.target.closest("[data-favorite-id]");

    if (!button) return;

    event.preventDefault();

    toggleFavorite(button.dataset.favoriteId);
});

/* =========================================
   14. ADD PRODUCTS TO SHOPPING BAG
========================================= */

function addToBag(productId, quantity = 1, size = "") {
    const product = products.find(
        item => Number(item.id) === Number(productId)
    );

    if (!product) return;

    const amount = Math.max(1, Number(quantity) || 1);

    const existingItem = shoppingBag.find(item =>
        Number(item.id) === Number(productId) &&
        (item.size || "") === size
    );

    if (existingItem) {
        existingItem.quantity += amount;
    } else {
        shoppingBag.push({
            id: product.id,
            name: product.name,
            price: product.price,
            image: product.image,
            size: size,
            quantity: amount
        });
    }

    saveShoppingBag();
    updateCartCount();

    alert("Product added to your shopping bag!");
}

/* =========================================
   15. ADD TO BAG BUTTON EVENTS
========================================= */

document.addEventListener("click", function(event) {
    const button = event.target.closest(".add-to-bag");

    if (!button) return;

    if (button.id === "addToBagButton") return;

    const productId = button.dataset.id;

    if (productId) {
        addToBag(productId);
    }
});

/* =========================================
   16. PRODUCT DETAILS PAGE
========================================= */

function displayProductDetails() {
    const productImage = document.getElementById("productImage");
    const productName = document.getElementById("productName");
    const productCategory = document.getElementById("productCategory");
    const productPrice = document.getElementById("productPrice");
    const productDescription = document.getElementById("productDescription");
    const addButton = document.getElementById("addToBagButton");
    const quantityInput = document.getElementById("productQuantity");
    const sizeSelect = document.getElementById("productSize");

    if (!productName || !addButton) return;

    const params = new URLSearchParams(window.location.search);
    const productId = params.get("id");

    const product = products.find(
        item => Number(item.id) === Number(productId)
    );

    if (!product) {
        productName.textContent = "Product not found";
        return;
    }

    if (productImage) {
        productImage.src = product.image;
        productImage.alt = product.name;
    }

    productName.textContent = product.name;

    if (productCategory) {
        productCategory.textContent = product.category;
    }

    if (productPrice) {
        productPrice.textContent = formatPrice(product.price);
    }

    if (productDescription) {
        productDescription.textContent = product.description || "";
    }

    addButton.addEventListener("click", function() {
        const quantity = quantityInput
            ? Math.max(1, Number(quantityInput.value) || 1)
            : 1;

        const size = sizeSelect ? sizeSelect.value : "";

        addToBag(product.id, quantity, size);
    });
}

/* =========================================
   17. DISPLAY SHOPPING BAG
========================================= */

function displayShoppingBag() {
    if (!cartItemsContainer) return;

    if (shoppingBag.length === 0) {
        cartItemsContainer.innerHTML = `
            <div class="empty-cart">
                <h3>Your shopping bag is empty</h3>
                <p>Explore our collection and find something you love.</p>
                <a href="shop.html">Continue Shopping</a>
            </div>
        `;

        updateCartSummary();
        return;
    }

    cartItemsContainer.innerHTML = shoppingBag.map(item => `
        <div class="cart-item">

            <img
                src="${item.image}"
                alt="${item.name}"
                class="cart-item-image"
            >

            <div class="cart-item-details">
                <h3>${item.name}</h3>

                <p>${formatPrice(item.price)}</p>

                ${item.size ? `<p>Size: ${item.size}</p>` : ""}

                <div class="cart-quantity">

                    <button
                        class="quantity-minus"
                        data-id="${item.id}"
                        data-size="${item.size || ""}"
                        type="button"
                    >-</button>

                    <span>${item.quantity}</span>

                    <button
                        class="quantity-plus"
                        data-id="${item.id}"
                        data-size="${item.size || ""}"
                        type="button"
                    >+</button>

                </div>

                <button
                    class="remove-item"
                    data-id="${item.id}"
                    data-size="${item.size || ""}"
                    type="button"
                >Remove</button>
            </div>

            <strong>
                ${formatPrice(item.price * item.quantity)}
            </strong>

        </div>
    `).join("");

    updateCartSummary();
}

/* =========================================
   18. UPDATE SHOPPING BAG TOTALS
========================================= */

function updateCartSummary() {
    const subtotal = shoppingBag.reduce(
        (total, item) =>
            total + Number(item.price) * Number(item.quantity),
        0
    );

    if (cartSubtotal) {
        cartSubtotal.textContent = formatPrice(subtotal);
    }

    if (cartTotal) {
        cartTotal.textContent = formatPrice(subtotal);
    }
}

/* =========================================
   19. SHOPPING BAG BUTTON EVENTS
========================================= */

if (cartItemsContainer) {
    cartItemsContainer.addEventListener("click", function(event) {
        const button = event.target.closest("button");

        if (!button) return;

        const productId = button.dataset.id;
        const size = button.dataset.size || "";

        const item = shoppingBag.find(cartItem =>
            Number(cartItem.id) === Number(productId) &&
            (cartItem.size || "") === size
        );

        if (!item) return;

        if (button.classList.contains("quantity-plus")) {
            item.quantity++;
        } else if (button.classList.contains("quantity-minus")) {
            item.quantity--;

            if (item.quantity <= 0) {
                shoppingBag = shoppingBag.filter(
                    cartItem => cartItem !== item
                );
            }
        } else if (button.classList.contains("remove-item")) {
            shoppingBag = shoppingBag.filter(
                cartItem => cartItem !== item
            );
        }

        saveShoppingBag();
        updateCartCount();
        displayShoppingBag();
    });
}

/* =========================================
   20. CHECKOUT BUTTON
========================================= */

if (checkoutButton) {
    checkoutButton.addEventListener("click", function() {
        window.location.href = "checkout.html";
    });
}
/* =========================================
   21. DISPLAY CHECKOUT SUMMARY
========================================= */

function displayCheckoutSummary() {
    if (!checkoutItems) return;

    if (shoppingBag.length === 0) {
        checkoutItems.innerHTML = `
            <p>Your shopping bag is empty.</p>
        `;

        if (checkoutForm) {
            checkoutForm.style.display = "none";
        }

        return;
    }

    if (checkoutForm) {
        checkoutForm.style.display = "";
    }

    checkoutItems.innerHTML = shoppingBag.map(item => `
        <div class="checkout-item">
            <span>
                ${item.name} × ${item.quantity}
            </span>

            <strong>
                ${formatPrice(item.price * item.quantity)}
            </strong>
        </div>
    `).join("");

    const subtotal = shoppingBag.reduce(
        (total, item) =>
            total + Number(item.price) * Number(item.quantity),
        0
    );

    if (checkoutSubtotal) {
        checkoutSubtotal.textContent = formatPrice(subtotal);
    }

    if (checkoutTotal) {
        checkoutTotal.textContent = formatPrice(subtotal);
    }
}

/* =========================================
   22. SAVE CUSTOMER INFORMATION
========================================= */

function saveCustomer(customer) {
    let customers = readStorage("marygoldCustomers", []);

    if (!Array.isArray(customers)) {
        customers = [];
    }

    const customerEmail = customer.email.toLowerCase();
    const customerPhone = customer.phone.replace(/\s+/g, "");

    const existingCustomer = customers.find(item => {
        const savedEmail = (item.email || "").toLowerCase();
        const savedPhone = (item.phone || "").replace(/\s+/g, "");

        return (
            (customerEmail && savedEmail === customerEmail) ||
            (customerPhone && savedPhone === customerPhone)
        );
    });

    if (existingCustomer) {
        existingCustomer.name = customer.name;
        existingCustomer.email = customer.email;
        existingCustomer.phone = customer.phone;
    } else {
        customers.push({
            id: "MJC-" + Date.now(),
            name: customer.name,
            email: customer.email,
            phone: customer.phone,
            dateJoined: new Date().toISOString()
        });
    }

    localStorage.setItem(
        "marygoldCustomers",
        JSON.stringify(customers)
    );
}

/* =========================================
   23. SAVE CUSTOMER ORDER
========================================= */

function saveCustomerOrder(order) {
    let orders = readStorage("marygoldOrders", []);

    if (!Array.isArray(orders)) {
        orders = [];
    }

    orders.push(order);

    localStorage.setItem(
        "marygoldOrders",
        JSON.stringify(orders)
    );
}

/* =========================================
   24. CHECKOUT FORM SUBMISSION
========================================= */

if (checkoutForm) {
    checkoutForm.addEventListener("submit", function(event) {
        event.preventDefault();

        if (shoppingBag.length === 0) {
            alert("Your shopping bag is empty.");
            return;
        }

        const customerName =
            document.getElementById("customerName")?.value.trim();

        const customerPhone =
            document.getElementById("customerPhone")?.value.trim();

        const customerEmail =
            document.getElementById("customerEmail")?.value.trim();

        const customerAddress =
            document.getElementById("customerAddress")?.value.trim();

        const customerCity =
            document.getElementById("customerCity")?.value.trim();

        const customerState =
            document.getElementById("customerState")?.value.trim();

        const paymentMethod =
            document.querySelector('input[name="paymentMethod"]:checked');

        if (
            !customerName ||
            !customerPhone ||
            !customerEmail ||
            !customerAddress ||
            !customerCity ||
            !customerState
        ) {
            alert("Please complete all your delivery information.");
            return;
        }

        if (!paymentMethod) {
            alert("Please select a payment method.");
            return;
        }

        if (paymentMethod.value === "Online Payment") {
            alert(
                "Online payment is not available yet. Please select Pay on Delivery."
            );
            return;
        }

        const subtotal = shoppingBag.reduce(
            (total, item) =>
                total + Number(item.price) * Number(item.quantity),
            0
        );

        const orderId = "MJE-" + Date.now();

        const customer = {
            name: customerName,
            phone: customerPhone,
            email: customerEmail
        };

        const order = {
            id: orderId,
            customerName,
            phone: customerPhone,
            email: customerEmail,
            address: customerAddress,
            city: customerCity,
            state: customerState,
            total: subtotal,
            paymentMethod: paymentMethod.value,
            status: "Pending",
            date: new Date().toISOString(),

            items: shoppingBag.map(item => ({
                id: item.id,
                name: item.name,
                price: Number(item.price),
                quantity: Number(item.quantity),
                size: item.size || "",
                image: item.image
            }))
        };

        try {
            saveCustomer(customer);
            saveCustomerOrder(order);
        } catch (error) {
            alert(
                "We could not save your order. Please try again."
            );

            console.error("Order saving error:", error);
            return;
        }

        let message = `
NEW ORDER - MARYGOLD J EMPIRE

Order ID: ${orderId}

CUSTOMER INFORMATION

Name: ${customerName}
Phone: ${customerPhone}
Email: ${customerEmail}

DELIVERY ADDRESS

${customerAddress}
${customerCity}
${customerState}

ORDER DETAILS
`;

        shoppingBag.forEach(item => {
            message += `

${item.name}
Quantity: ${item.quantity}
${item.size ? "Size: " + item.size : ""}
Price: ${formatPrice(item.price)}
Subtotal: ${formatPrice(item.price * item.quantity)}
`;
        });

        message += `

TOTAL: ${formatPrice(subtotal)}

Payment Method: ${paymentMethod.value}

Order Status: Pending
`;

        const whatsappURL =
            "https://wa.me/" +
            whatsappNumber +
            "?text=" +
            encodeURIComponent(message);

        alert(
            "Your order has been saved. Continue to WhatsApp to send it to the store."
        );

        window.location.href = whatsappURL;
    });
}

/* =========================================
   25. MOBILE NAVIGATION
========================================= */

document.addEventListener("click", function(event) {
    const navLink = event.target.closest(".mobile-bottom-nav a");

    if (!navLink) return;

    const destination = navLink.getAttribute("href");

    if (destination && destination.startsWith("#")) {
        const target = document.querySelector(destination);

        if (target) {
            event.preventDefault();

            target.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });
        }
    }
});

/* =========================================
   26. REFRESH PRODUCT DATA
========================================= */

window.addEventListener("storage", function(event) {
    if (event.key === PRODUCTS_KEY) {
        window.location.reload();
    }

    if (event.key === FAVORITES_KEY) {
        favorites = readStorage(FAVORITES_KEY, []);
        displayFavorites();
        displayCategoryProducts();
    }
});
/* =========================================
   27. START ALL WEBSITE FEATURES
========================================= */

// Display products in their correct categories
displayCategoryProducts();

// Display favorite products if this page has a favorites grid
displayFavorites();

// Display product details when a product is opened
displayProductDetails();

// Display shopping bag
displayShoppingBag();

// Display checkout summary
displayCheckoutSummary();

// Update shopping bag number
updateCartCount();

/* =========================================
   28. INITIALIZE SEARCH RESULTS
========================================= */

const initialSearchResults =
    document.getElementById("searchResults");

if (initialSearchResults) {
    initialSearchResults.style.display = "none";
}

/* =========================================
   29. UPDATE FAVORITES WHEN PAGE CHANGES
========================================= */

window.addEventListener("pageshow", function() {
    favorites = readStorage(FAVORITES_KEY, []);

    if (!Array.isArray(favorites)) {
        favorites = [];
    }

    displayFavorites();
    displayCategoryProducts();
    updateCartCount();
});

/* =========================================
   30. WEBSITE INITIALIZATION COMPLETE
========================================= */

console.log("MARYGOLD J EMPIRE website is ready!");
console.log("Total products:", products.length);
console.log("Total favorite products:", favorites.length);