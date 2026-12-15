
// =====================================
// DATA PRODUK STRIVO
// =====================================

const products = [
    {
        id: 1,
        name: "Nike Air Force 1",
        category: "Casual",
        price: 1200000,
        image: "img/nike.jpg",
        description: "Sepatu casual dengan desain klasik."
    },
    {
        id: 2,
        name: "Adidas Ultraboost",
        category: "Running",
        price: 2400000,
        image: "img/adidas.jpg",
        description: "Sepatu nyaman untuk aktivitas olahraga."
    },
    {
        id: 3,
        name: "Converse Chuck Taylor",
        category: "Casual",
        price: 850000,
        image: "img/convers.jpg",
        description: "Sepatu klasik untuk gaya sehari-hari."
    },
    {
        id: 4,
        name: "New Balance 574",
        category: "Lifestyle",
        price: 1500000,
        image: "img/new balance.jpg",
        description: "Sneakers stylish dan nyaman digunakan."
    },
    {
        id: 5,
        name: "Puma RS-X",
        category: "Lifestyle",
        price: 1300000,
        image: "img/puma.jpg",
        description: "Sneakers modern dengan desain sporty."
    },
    {
        id: 6,
        name: "Nike Revolution",
        category: "Running",
        price: 850000,
        image: "img/nikee.jpg",
        description: "Sepatu ringan untuk aktivitas harian."
    }
];


// =====================================
// PENYIMPANAN DATA
// =====================================

function getCart() {
    return JSON.parse(localStorage.getItem("strivo_cart")) || [];
}

function saveCart(cart) {
    localStorage.setItem("strivo_cart", JSON.stringify(cart));
}

function getOrders() {
    return JSON.parse(localStorage.getItem("strivo_orders")) || [];
}

function saveOrders(orders) {
    localStorage.setItem("strivo_orders", JSON.stringify(orders));
}

function formatRupiah(number) {
    return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        minimumFractionDigits: 0
    }).format(number);
}


// =====================================
// UPDATE JUMLAH KERANJANG
// =====================================

function updateCartCount() {
    const cart = getCart();

    const total = cart.reduce((sum, item) => {
        return sum + item.quantity;
    }, 0);

    document.querySelectorAll(".cart-count").forEach(element => {
        element.textContent = total;
    });
}


// =====================================
// MENAMPILKAN PRODUK
// =====================================

function productCard(product) {
    return `
        <div class="product-card">
            <img src="${product.image}" alt="${product.name}">

            <div class="product-info">
                <span class="product-category">${product.category}</span>
                <h3>${product.name}</h3>
                <p>${formatRupiah(product.price)}</p>

                <button class="btn btn-primary"
                    onclick="addToCart(${product.id})">
                    Tambah ke Keranjang
                </button>
            </div>
        </div>
    `;
}

function renderFeatured() {
    const container = document.getElementById("featured-products");

    if (!container) return;

    container.innerHTML = products
        .slice(0, 3)
        .map(productCard)
        .join("");
}

function renderProducts() {
    const container = document.getElementById("product-list");

    if (!container) return;

    const search = document.getElementById("search-product")?.value
        .toLowerCase() || "";

    const category = document.getElementById("filter-category")?.value || "";
    const sort = document.getElementById("sort-price")?.value || "";

    let filteredProducts = products.filter(product => {
        const matchName = product.name.toLowerCase().includes(search);
        const matchCategory = !category || product.category === category;

        return matchName && matchCategory;
    });

    if (sort === "low") {
        filteredProducts.sort((a, b) => a.price - b.price);
    } else if (sort === "high") {
        filteredProducts.sort((a, b) => b.price - a.price);
    }

    container.innerHTML = filteredProducts.length
        ? filteredProducts.map(productCard).join("")
        : "<p>Produk tidak ditemukan.</p>";

    const total = document.getElementById("product-total");

    if (total) {
        total.textContent = `${filteredProducts.length} produk ditemukan`;
    }
}


// =====================================
// KERANJANG BELANJA
// =====================================

function addToCart(productId) {
    const cart = getCart();

    const existing = cart.find(item => item.id === productId);

    if (existing) {
        existing.quantity += 1;
    } else {
        cart.push({
            id: productId,
            quantity: 1
        });
    }

    saveCart(cart);

    // UPDATE ANGKA KERANJANG
    updateCartCount();

    showToast("Produk berhasil ditambahkan!");
}

function removeFromCart(productId) {
    const cart = getCart().filter(item => item.id !== productId);

    saveCart(cart);

    updateCartCount();
    renderCart();
}

function changeQuantity(productId, amount) {
    const cart = getCart();

    const item = cart.find(item => item.id === productId);

    if (!item) return;

    item.quantity += amount;

    const updatedCart = cart.filter(item => item.quantity > 0);

    saveCart(updatedCart);

    updateCartCount();
    renderCart();
}

function calculateSubtotal(cart) {
    return cart.reduce((total, item) => {
        const product = products.find(p => p.id === item.id);

        return total + (product ? product.price * item.quantity : 0);
    }, 0);
}

function updateCartSummary(subtotal) {
    const shipping = subtotal > 0 ? 15000 : 0;

    const subtotalElement = document.getElementById("cart-subtotal");
    const shippingElement = document.getElementById("cart-shipping");
    const totalElement = document.getElementById("cart-total");

    if (subtotalElement) subtotalElement.textContent = formatRupiah(subtotal);
    if (shippingElement) shippingElement.textContent = formatRupiah(shipping);
    if (totalElement) totalElement.textContent = formatRupiah(subtotal + shipping);
}

function renderCart() {
    const container = document.getElementById("cart-items");

    if (!container) return;

    const cart = getCart();

    const emptyMessage = document.getElementById("empty-cart");
    const checkoutButton = document.getElementById("cart-checkout-btn");

    if (cart.length === 0) {
        container.innerHTML = "";

        if (emptyMessage) emptyMessage.style.display = "block";
        if (checkoutButton) checkoutButton.style.display = "none";

        updateCartSummary(0);
        updateCartCount();

        return;
    }

    if (emptyMessage) emptyMessage.style.display = "none";
    if (checkoutButton) checkoutButton.style.display = "block";

    container.innerHTML = cart.map(item => {
        const product = products.find(p => p.id === item.id);

        if (!product) return "";

        const total = product.price * item.quantity;

        return `
            <div class="cart-item">
                <img src="${product.image}" alt="${product.name}">

                <div class="cart-item-info">
                    <h3>${product.name}</h3>
                    <p>${formatRupiah(product.price)}</p>

                    <div class="quantity-control">
                        <button onclick="changeQuantity(${product.id}, -1)">-</button>

                        <span>${item.quantity}</span>

                        <button onclick="changeQuantity(${product.id}, 1)">+</button>
                    </div>

                    <button onclick="removeFromCart(${product.id})">
                        Hapus
                    </button>
                </div>

                <strong>${formatRupiah(total)}</strong>
            </div>
        `;
    }).join("");

    updateCartSummary(calculateSubtotal(cart));
    updateCartCount();
}


// =====================================
// HALAMAN CHECKOUT
// =====================================

function renderCheckout() {
    const container = document.getElementById("checkout-items");

    if (!container) return;

    const cart = getCart();

    if (cart.length === 0) {
        container.innerHTML = "<p>Keranjang masih kosong.</p>";

        document.getElementById("checkout-subtotal").textContent = formatRupiah(0);
        document.getElementById("checkout-shipping").textContent = formatRupiah(0);
        document.getElementById("checkout-total").textContent = formatRupiah(0);

        return;
    }

    const subtotal = calculateSubtotal(cart);
    const shipping = 15000;

    container.innerHTML = cart.map(item => {
        const product = products.find(p => p.id === item.id);

        if (!product) return "";

        return `
            <div class="summary-row">
                <span>${product.name} x ${item.quantity}</span>
                <strong>${formatRupiah(product.price * item.quantity)}</strong>
            </div>
        `;
    }).join("");

    document.getElementById("checkout-subtotal").textContent =
        formatRupiah(subtotal);

    document.getElementById("checkout-shipping").textContent =
        formatRupiah(shipping);

    document.getElementById("checkout-total").textContent =
        formatRupiah(subtotal + shipping);
}

function processCheckout(event) {
    event.preventDefault();

    const cart = getCart();

    if (cart.length === 0) {
        alert("Keranjang kamu masih kosong!");
        window.location.href = "produk.html";
        return;
    }

    const name = document.getElementById("customer-name").value.trim();
    const phone = document.getElementById("customer-phone").value.trim();
    const address = document.getElementById("customer-address").value.trim();
    const payment = document.getElementById("payment-method").value;

    if (!name || !phone || !address || !payment) {
        alert("Mohon lengkapi semua data pembeli!");
        return;
    }

    const subtotal = calculateSubtotal(cart);
    const shipping = 15000;

    const orderItems = cart.map(item => {
        const product = products.find(p => p.id === item.id);

        return {
            id: item.id,
            name: product.name,
            price: product.price,
            quantity: item.quantity
        };
    });

    const orders = getOrders();

    const newOrder = {
        id: Date.now(),
        date: new Date().toLocaleString("id-ID"),
        customer: name,
        phone: phone,
        address: address,
        payment: payment,
        items: orderItems,
        subtotal: subtotal,
        shipping: shipping,
        total: subtotal + shipping,
        status: "Pesanan diterima"
    };

    orders.push(newOrder);

    saveOrders(orders);
    saveCart([]);

    // RESET ANGKA KERANJANG
    updateCartCount();

    alert("Pesanan berhasil dibuat! Terima kasih sudah berbelanja di STRIVO.");

    window.location.href = "pesanan.html";
}


// =====================================
// RIWAYAT PESANAN
// =====================================

function renderOrders() {
    const container = document.getElementById("order-history");
    const emptyMessage = document.getElementById("empty-orders");

    if (!container) return;

    const orders = getOrders();

    if (orders.length === 0) {
        container.innerHTML = "";

        if (emptyMessage) emptyMessage.style.display = "block";
        return;
    }

    if (emptyMessage) emptyMessage.style.display = "none";

    container.innerHTML = orders.map(order => `
        <div class="history-card">
            <h3>Pesanan #${order.id}</h3>
            <p>Tanggal: ${order.date}</p>
            <p>Nama: ${order.customer}</p>
            <p>Alamat: ${order.address}</p>
            <p>Pembayaran: ${order.payment}</p>
            <p>Status: ${order.status}</p>

            <h4>Produk:</h4>

            <div>
                ${order.items.map(item => `
                    <p>${item.name} (${item.quantity} pcs)</p>
                `).join("")}
            </div>

            <p>Total: <strong>${formatRupiah(order.total)}</strong></p>
        </div>
    `).join("");
}


// =====================================
// NOTIFIKASI
// =====================================

function showToast(message) {
    const toast = document.getElementById("toast");

    if (!toast) return;

    toast.textContent = message;
    toast.classList.add("show");

    setTimeout(() => {
        toast.classList.remove("show");
    }, 2500);
}


// =====================================
// EVENT LISTENER
// =====================================

document.addEventListener("DOMContentLoaded", function() {

    const searchInput = document.getElementById("search-product");
    const categoryFilter = document.getElementById("filter-category");
    const sortFilter = document.getElementById("sort-price");
    const checkoutForm = document.getElementById("checkout-form");

    // UPDATE ANGKA KERANJANG SAAT HALAMAN DIBUKA
    updateCartCount();

    // TAMPILKAN PRODUK
    renderFeatured();
    renderProducts();

    // TAMPILKAN KERANJANG
    renderCart();

    // TAMPILKAN CHECKOUT
    renderCheckout();

    // TAMPILKAN RIWAYAT PESANAN
    renderOrders();

    if (searchInput) {
        searchInput.addEventListener("input", renderProducts);
    }

    if (categoryFilter) {
        categoryFilter.addEventListener("change", renderProducts);
    }

    if (sortFilter) {
        sortFilter.addEventListener("change", renderProducts);
    }

    if (checkoutForm) {
        checkoutForm.addEventListener("submit", processCheckout);
    }

});
