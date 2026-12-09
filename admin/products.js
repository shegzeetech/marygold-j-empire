const formPanel = document.getElementById("productFormPanel");
const showFormButton = document.getElementById("showProductForm");
const cancelFormButton = document.getElementById("cancelProductForm");
const productForm = document.getElementById("adminProductForm");
const productsList = document.getElementById("adminProductsList");
const searchInput = document.getElementById("adminProductSearch");
const message = document.getElementById("productFormMessage");

const STORAGE_KEY = "marygoldAdminProducts";

let products = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
let editingProductId = null;

const nameInput = document.getElementById("newProductName");
const categoryInput = document.getElementById("newProductCategory");
const priceInput = document.getElementById("newProductPrice");
const stockInput = document.getElementById("newProductStock");
const descriptionInput = document.getElementById("newProductDescription");
const imageInput = document.getElementById("newProductImage");

function openProductForm() {
    editingProductId = null;
    productForm.reset();

    document.querySelector(".product-form-panel h2").textContent =
        "Add a New Product";

    productForm.querySelector('[type="submit"]').textContent =
        "SAVE PRODUCT";

    imageInput.required = true;
    message.textContent = "";

    formPanel.hidden = false;
    formPanel.scrollIntoView({ behavior: "smooth" });
}

showFormButton.addEventListener("click", openProductForm);

cancelFormButton.addEventListener("click", () => {
    formPanel.hidden = true;
    productForm.reset();
    editingProductId = null;
    imageInput.required = true;
    message.textContent = "";
});

function saveProducts() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
}

function displayProducts(searchTerm = "") {
    productsList.replaceChildren();

    const filteredProducts = products.filter(product =>
        product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.category.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (filteredProducts.length === 0) {
        const row = document.createElement("tr");
        const cell = document.createElement("td");

        cell.colSpan = 5;
        cell.textContent = products.length === 0
            ? "No products added yet."
            : "No matching products found.";

        row.appendChild(cell);
        productsList.appendChild(row);
        return;
    }

    filteredProducts.forEach(product => {
        const row = document.createElement("tr");

        const nameCell = document.createElement("td");
        const image = document.createElement("img");

        image.src = product.image;
        image.alt = product.name;
        image.style.width = "45px";
        image.style.height = "45px";
        image.style.objectFit = "cover";
        image.style.borderRadius = "6px";
        image.style.verticalAlign = "middle";
        image.style.marginRight = "10px";

        nameCell.append(image, document.createTextNode(product.name));

        const categoryCell = document.createElement("td");
        categoryCell.textContent = product.category;

        const priceCell = document.createElement("td");
        priceCell.textContent =
            "₦" + Number(product.price).toLocaleString("en-NG");

        const stockCell = document.createElement("td");
        stockCell.textContent = product.stock;

        const actionCell = document.createElement("td");

        const editButton = document.createElement("button");
        editButton.textContent = "Edit";
        editButton.type = "button";
        editButton.style.marginRight = "10px";
        editButton.style.color = "#a88752";
        editButton.style.border = "none";
        editButton.style.background = "transparent";
        editButton.style.cursor = "pointer";

        editButton.addEventListener("click", () => {
            editProduct(product.id);
        });

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.type = "button";
        deleteButton.style.color = "#b42318";
        deleteButton.style.border = "none";
        deleteButton.style.background = "transparent";
        deleteButton.style.cursor = "pointer";

        deleteButton.addEventListener("click", () => {
            if (!confirm("Are you sure you want to delete this product?")) {
                return;
            }

            products = products.filter(item => item.id !== product.id);
            saveProducts();
            displayProducts(searchInput.value);
        });

        actionCell.append(editButton, deleteButton);

        row.append(
            nameCell,
            categoryCell,
            priceCell,
            stockCell,
            actionCell
        );

        productsList.appendChild(row);
    });
}

function editProduct(productId) {
    const product = products.find(item => item.id === productId);

    if (!product) return;

    editingProductId = productId;

    nameInput.value = product.name;
    categoryInput.value = product.category;
    priceInput.value = product.price;
    stockInput.value = product.stock;
    descriptionInput.value = product.description || "";

    imageInput.value = "";
    imageInput.required = false;

    document.querySelector(".product-form-panel h2").textContent =
        "Edit Product";

    productForm.querySelector('[type="submit"]').textContent =
        "UPDATE PRODUCT";

    message.textContent =
        "Leave the photograph empty to keep the current image.";

    formPanel.hidden = false;
    formPanel.scrollIntoView({ behavior: "smooth" });
}

function compressImage(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();

        reader.onload = () => {
            const image = new Image();

            image.onload = () => {
                const maxSize = 900;

                const scale = Math.min(
                    1,
                    maxSize / Math.max(image.width, image.height)
                );

                const canvas = document.createElement("canvas");

                canvas.width = Math.round(image.width * scale);
                canvas.height = Math.round(image.height * scale);

                const context = canvas.getContext("2d");

                context.drawImage(
                    image,
                    0,
                    0,
                    canvas.width,
                    canvas.height
                );

                resolve(canvas.toDataURL("image/jpeg", 0.75));
            };

            image.onerror = () => reject(new Error("Could not read image."));
            image.src = reader.result;
        };

        reader.onerror = () => reject(new Error("Could not load image."));
        reader.readAsDataURL(file);
    });
}

productForm.addEventListener("submit", async event => {
    event.preventDefault();

    const name = nameInput.value.trim();
    const category = categoryInput.value;
    const price = Number(priceInput.value);
    const stock = Number(stockInput.value);
    const description = descriptionInput.value.trim();
    const imageFile = imageInput.files[0];

    if (!name || !category || !Number.isFinite(price) ||
        price <= 0 || !Number.isInteger(stock) || stock < 0) {
        message.textContent = "Please enter valid product details.";
        return;
    }

    if (imageFile && !imageFile.type.startsWith("image/")) {
        message.textContent = "Please choose a valid photograph.";
        return;
    }

    if (imageFile && imageFile.size > 5 * 1024 * 1024) {
        message.textContent = "Please choose an image smaller than 5 MB.";
        return;
    }

    if (!editingProductId && !imageFile) {
        message.textContent = "Please choose a product photograph.";
        return;
    }

    message.textContent = "Saving product...";

    const previousProducts = [...products];

    try {
        let image = "";

        if (imageFile) {
            image = await compressImage(imageFile);
        }

        if (editingProductId !== null) {
            const productIndex = products.findIndex(
                item => item.id === editingProductId
            );

            if (productIndex === -1) {
                throw new Error("Product not found.");
            }

            const oldProduct = products[productIndex];

            products[productIndex] = {
                ...oldProduct,
                name,
                category,
                price,
                stock,
                description,
                image: image || oldProduct.image
            };

            saveProducts();

            alert("Product updated successfully!");
        } else {
            const newProduct = {
                id: Date.now().toString(),
                name,
                category,
                price,
                stock,
                description,
                image
            };

            products.push(newProduct);
            saveProducts();

            alert("Product added successfully!");
        }

        productForm.reset();
        formPanel.hidden = true;
        editingProductId = null;
        imageInput.required = true;
        message.textContent = "";

        displayProducts(searchInput.value);

    } catch (error) {
        products = previousProducts;

        try {
            saveProducts();
        } catch (storageError) {
            console.error(storageError);
        }

        message.textContent =
            "Could not save changes. Try a smaller image.";

        console.error(error);
    }
});

searchInput.addEventListener("input", () => {
    displayProducts(searchInput.value);
});

displayProducts();