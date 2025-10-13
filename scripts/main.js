// Global products array, will be populated from API
let products = [];

async function fetchProducts() {
    try {
        // Change fetch to point to the new API endpoint
        const response = await fetch('/api/products');
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        products = data; // Update global products array
        const shopGrid = document.getElementById('products-grid');
        if (shopGrid) {
            displayProducts(products, shopGrid); // Display all fetched products initially
        }

        // Re-initialize filters and search after products are loaded
        initFiltersAndSearch();
    } catch (error) {
        console.error('Error fetching products:', error);
        showToast('Gagal memuat produk. Pastikan server berjalan dan coba lagi.');
    }
}
// =================================
// LOGIKA MODE GELAP (DARK MODE)
// =================================
function setTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
    const toggleButton = document.getElementById('theme-toggle');
    if (toggleButton) {
        toggleButton.textContent = theme === 'dark' ? '☀️' : '🌙';
    }
}

function initTheme() {
    const savedTheme = localStorage.getItem('theme');
    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    const defaultTheme = savedTheme || (prefersDark ? 'dark' : 'light');
    setTheme(defaultTheme);
}

// =================================
// LOGIKA NOTIFIKASI TOAST
// =================================
function showToast(message) {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    container.appendChild(toast);

    setTimeout(() => {
        toast.remove();
    }, 3000);
}


// =================================
// LOGIKA KERANJANG BELANJA (CART)
// =================================
let cart = [];

function loadCart() {
    const cartData = localStorage.getItem('elektoCart');
    cart = cartData ? JSON.parse(cartData) : [];
    updateCartIcon();
}

function saveCart() {
    localStorage.setItem('elektoCart', JSON.stringify(cart));
    updateCartIcon();
}

function addToCart(productId) {
    const productInCart = cart.find(item => item.id === productId);
    if (productInCart) {
        productInCart.quantity++;
    } else {
        cart.push({ id: productId, quantity: 1 });
    }
    saveCart();
    const product = products.find(p => p.id === productId);
    showToast(`'${product.name}' ditambahkan ke keranjang!`);
}

function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    saveCart();
    displayCart();
}

function changeQuantity(productId, change) {
    const productInCart = cart.find(item => item.id === productId);
    if (productInCart) {
        productInCart.quantity += change;
        if (productInCart.quantity <= 0) {
            removeFromCart(productId);
        } else {
            saveCart();
            displayCart();
        }
    }
}

function updateCartIcon() {
    const cartIcon = document.querySelector('.cart-icon span');
    if (cartIcon) {
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        cartIcon.textContent = totalItems;
    }
}

// =================================
// LOGIKA FILTER PRODUK
// =================================
function applyFilters() {
    const shopGrid = document.getElementById('products-grid');
    if (!shopGrid) return; // Only apply filters if on the shop page

    let filteredProducts = [...products]; // Start with all products

    // Filter by Category
    const selectedCategories = Array.from(document.querySelectorAll('input[name="category"]:checked'))
                                    .map(checkbox => checkbox.value);
    if (selectedCategories.length > 0) {
        filteredProducts = filteredProducts.filter(product =>
            selectedCategories.includes(product.category)
        );
    }

    // Filter by Price Range
    const priceRangeInput = document.querySelector('input[type="range"]');
    if (priceRangeInput) {
        const maxPrice = parseInt(priceRangeInput.value);
        filteredProducts = filteredProducts.filter(product =>
            product.price <= maxPrice
        );
    }

    displayProducts(filteredProducts, shopGrid);
}

// =================================
// FUNGSI-FUNGSI TAMPILAN (VIEWS)
// =================================

function displayProducts(productsToDisplay, gridElement) {
    const grid = gridElement;
    if (!grid) return;
    grid.innerHTML = '';
    productsToDisplay.forEach(product => {
        const productCard = `
            <div class="product-card">
                <a href="product-detail.html?id=${product.id}">
                    <img src="${product.image_url}" alt="${product.name}">
                    <div class="product-info">
                        <h3 class="product-name">${product.name}</h3>
                        <p class="product-price">Rp ${product.price.toLocaleString('id-ID')}</p>
                        <!-- <div class="product-rating"><span>${product.rating} ★</span></div> -->
                    </div>
                </a>
                <button class="btn-add-to-cart" data-product-id="${product.id}">Add to Cart</button>
            </div>`;
        grid.innerHTML += productCard;
    });
}

async function displayFeaturedProducts() {
    const featuredGrid = document.getElementById('featured-products-grid');
    if (featuredGrid) {
        try {
            // Fetch all products and take the first 2 as featured
            const response = await fetch('/api/products');
            if (!response.ok) throw new Error('Gagal memuat produk unggulan.');
            const allProducts = await response.json();
            const featured = allProducts.slice(0, 2);
            displayProducts(featured, featuredGrid);
        } catch (error) {
            console.error('Error displaying featured products:', error);
            featuredGrid.innerHTML = '<p>Gagal memuat produk unggulan.</p>';
        }
    }
}

async function displayProductDetail() {
    const content = document.getElementById('product-detail-content');
    if (!content) return;

    const urlParams = new URLSearchParams(window.location.search);
    const productId = parseInt(urlParams.get('id'));

    if (!productId) {
        content.innerHTML = '<p>ID Produk tidak valid.</p>';
        return;
    }

    try {
        // Fetch the specific product by its ID
        const response = await fetch(`/api/products/${productId}`);
        if (!response.ok) throw new Error('Gagal memuat detail produk.');
        const product = await response.json();

        if (product) {
            content.innerHTML = `
                <div class="product-image-section"><img src="${product.image_url}" alt="${product.name}"></div>
                <div class="product-details-section">
                    <h1>${product.name}</h1>
                    <p class="product-price-detail">Rp ${product.price.toLocaleString('id-ID')}</p>
                    <p class="product-description">${product.description}</p>
                    <div class="product-actions">
                        <button class="btn btn-primary">Beli Sekarang</button>
                        <button class="btn-add-to-cart" data-product-id="${product.id}">Add to Cart</button>
                    </div>
                </div>`;
        } else {
            content.innerHTML = '<p>Produk tidak ditemukan.</p>';
        }
    } catch (error) {
        console.error('Error displaying product detail:', error);
        content.innerHTML = '<p>Terjadi kesalahan saat memuat produk.</p>';
    }
}

function displayCart() {
    const container = document.getElementById('cart-items-container');
    const summary = document.getElementById('cart-summary');
    if (!container || !summary) return;

    if (cart.length === 0) {
        container.innerHTML = '<p>Keranjang belanja Anda kosong.</p>';
        summary.innerHTML = '';
        return;
    }

    let itemsHtml = '';
    let totalPrice = 0;

    cart.forEach(item => {
        const product = products.find(p => p.id === item.id);
        if (product) {
            const itemTotal = product.price * item.quantity;
            totalPrice += itemTotal;
            itemsHtml += `
                <div class="cart-item">
                    <img src="${product.image_url}" alt="${product.name}">
                    <div class="cart-item-details">
                        <h3>${product.name}</h3>
                        <p>Rp ${product.price.toLocaleString('id-ID')}</p>
                    </div>
                    <div class="cart-item-quantity">
                        <button class="btn-quantity-minus" data-product-id="${item.id}">-</button>
                        <span>${item.quantity}</span>
                        <button class="btn-quantity-plus" data-product-id="${item.id}">+</button>
                    </div>
                    <div class="cart-item-total">Rp ${itemTotal.toLocaleString('id-ID')}</div>
                    <button class="btn-remove-from-cart" data-product-id="${item.id}">×</button>
                </div>`;
        }
    });

    container.innerHTML = itemsHtml;

    summary.innerHTML = `
        <h3>Ringkasan Belanja</h3>
        <div class="summary-row">
            <span>Total Harga</span>
            <span>Rp ${totalPrice.toLocaleString('id-ID')}</span>
        </div>
        <a href="checkout.html" class="btn btn-primary">Lanjutkan ke Checkout</a>`;
}

function displayOrderSummary() {
    const summaryContainer = document.getElementById('order-summary');
    if (!summaryContainer) return;

    let totalPrice = 0;
    cart.forEach(item => {
        const product = products.find(p => p.id === item.id);
        if (product) {
            totalPrice += product.price * item.quantity;
        }
    });

    summaryContainer.innerHTML = `
        <h3>Ringkasan Pesanan</h3>
        <div class="summary-row">
            <span>Total</span>
            <strong>Rp ${totalPrice.toLocaleString('id-ID')}</strong>
        </div>
        <p><em>*Detail item ada di halaman keranjang</em></p>`;
}

// =================================
// EVENT LISTENERS
// =================================
document.addEventListener('DOMContentLoaded', async () => {
    initTheme();
    loadCart();

    // Always fetch products on DOM load to have them available for all pages
    await fetchProducts();

    const pagePath = window.location.pathname;

    // Page-specific display logic
    if (pagePath.includes('index') || pagePath.endsWith('/')) {
        await displayFeaturedProducts();
    } else if (pagePath.includes('product-detail')) {
        await displayProductDetail();
    } 
    
    // Render components that might depend on fetched product data
    if (document.getElementById('cart-items-container')) displayCart();
    if (document.getElementById('order-summary')) displayOrderSummary();


    // Generic event listeners
    const themeToggleButton = document.getElementById('theme-toggle');
    if (themeToggleButton) {
        themeToggleButton.addEventListener('click', () => {
            const currentTheme = document.documentElement.getAttribute('data-theme');
            const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
            setTheme(newTheme);
        });
    }

    document.body.addEventListener('click', event => {
        const target = event.target;
        if (target.classList.contains('btn-add-to-cart')) {
            const productId = parseInt(target.getAttribute('data-product-id'));
            addToCart(productId);
        }
        if (target.classList.contains('btn-remove-from-cart')) {
            const productId = parseInt(target.getAttribute('data-product-id'));
            removeFromCart(productId);
        }
        if (target.classList.contains('btn-quantity-plus')) {
            const productId = parseInt(target.getAttribute('data-product-id'));
            changeQuantity(productId, 1);
        }
        if (target.classList.contains('btn-quantity-minus')) {
            const productId = parseInt(target.getAttribute('data-product-id'));
            changeQuantity(productId, -1);
        }
    });

    const checkoutForm = document.getElementById('checkout-form');
    if (checkoutForm) {
        checkoutForm.addEventListener('submit', async event => {
            event.preventDefault();
            if (cart.length === 0) {
                showToast('Keranjang Anda kosong!');
                return;
            }

            const formData = new FormData(checkoutForm);
            const orderData = {
                customer_name: formData.get('name'),
                address: formData.get('address'),
                phone: formData.get('phone'),
                payment_method: formData.get('payment'),
                items: cart.map(item => {
                    const product = products.find(p => p.id === item.id);
                    return { id: item.id, quantity: item.quantity, price: product.price };
                }),
                total: cart.reduce((acc, item) => {
                    const product = products.find(p => p.id === item.id);
                    return acc + (product.price * item.quantity);
                }, 0)
            };

            try {
                const response = await fetch('/api/orders', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(orderData)
                });
                const result = await response.json();
                if (result.success) {
                    cart = [];
                    saveCart();
                    window.location.href = `confirmation.html?order_id=${result.order_id}`;
                } else {
                    showToast(result.message || 'Gagal membuat pesanan.');
                }
            } catch (error) {
                showToast('Terjadi kesalahan: ' + error.message);
            }
        });
    }
});

// New function to initialize filters and search after products are loaded
function initFiltersAndSearch() {
    const shopGrid = document.getElementById('products-grid');
    if (!shopGrid) return;

    // Event listeners for filters on shop page
    const categoryCheckboxes = document.querySelectorAll('input[name="category"]');
    categoryCheckboxes.forEach(checkbox => {
        checkbox.addEventListener('change', applyFilters);
    });

    const priceRangeInput = document.querySelector('input[type="range"]');
    const priceDisplay = document.querySelector('.price-range-display');

    if (priceRangeInput && priceDisplay) {
        // Dynamically set max value for price range based on products
        const maxProductPrice = products.reduce((max, product) => Math.max(max, product.price), 0);
        priceRangeInput.max = maxProductPrice;
        priceRangeInput.value = maxProductPrice; // Set initial value to max

        const updatePriceDisplay = () => {
            const currentMaxPrice = parseInt(priceRangeInput.value);
            if (currentMaxPrice === maxProductPrice) {
                priceDisplay.textContent = `Rp ${maxProductPrice.toLocaleString('id-ID')} ke atas`;
            } else {
                priceDisplay.textContent = `Rp 0 - Rp ${currentMaxPrice.toLocaleString('id-ID')}`; 
            };
        }

        // Initial display update
        updatePriceDisplay();

        priceRangeInput.addEventListener('input', () => {
            updatePriceDisplay();
            applyFilters(); // Apply filters on price range change
        });
    }

    // Event listener for live search
    const searchInput = document.querySelector('.search-bar input');
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            const shopGrid = document.getElementById('products-grid');
            if (!shopGrid) return; // Hanya jalankan di halaman shop

            const searchTerm = e.target.value.toLowerCase();
            const filteredProducts = products.filter(product =>
                product.name.toLowerCase().includes(searchTerm)
            );
            displayProducts(filteredProducts, shopGrid);
        });
    }
    applyFilters(); // Apply filters initially after products are loaded
}