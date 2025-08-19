// =================================
// DATA PRODUK (DATABASE SEMENTARA)
// =================================
let products = [];

function loadProducts() {
    const savedProducts = localStorage.getItem('elektoProducts');
    if (savedProducts) {
        products = JSON.parse(savedProducts);
    } else {
        // Default hardcoded products if nothing in localStorage
        products = [
            {
                id: 1,
                name: 'Smartphone Pro X',
                price: 12000000,
                image: 'images/product-hp-1.png',
                category: 'hp',
                brand: 'BrandA',
                rating: 4.5,
                description: 'Smartphone flagship dengan kamera 108MP, layar Super AMOLED 120Hz, dan performa tercepat di kelasnya.',
                specs: {
                    'Layar': '6.7 inch Super AMOLED',
                    'CPU': 'Snapdragon 8 Gen 2',
                    'RAM': '12 GB',
                    'Storage': '256 GB',
                    'Garansi': '1 Tahun Resmi'
                }
            },
            {
                id: 2,
                name: 'Laptop Ultrabook 14"',
                price: 18500000,
                image: 'images/product-laptop-1.png',
                category: 'laptop',
                brand: 'BrandB',
                rating: 4.8,
                description: 'Laptop tipis dan ringan untuk produktivitas tinggi. Ditenagai prosesor Intel Core i7 terbaru dan daya tahan baterai hingga 15 jam.',
                specs: {
                    'Layar': '14 inch IPS Display',
                    'CPU': 'Intel Core i7-1360P',
                    'RAM': '16 GB',
                    'Storage': '1 TB NVMe SSD',
                    'Garansi': '2 Tahun Global'
                }
            },
            {
                id: 3,
                name: 'Wireless Headphone v2',
                price: 2500000,
                image: 'images/product-audio-1.png',
                category: 'audio',
                brand: 'BrandC',
                rating: 4.6,
                description: 'Nikmati kualitas suara premium dengan Active Noise Cancellation. Desain ergonomis untuk kenyamanan sepanjang hari.',
                specs: {
                    'Fitur': 'Active Noise Cancellation',
                    'Konektivitas': 'Bluetooth 5.2',
                    'Baterai': '24 Jam Pemakaian',
                    'Garansi': '1 Tahun Resmi'
                }
            },
            {
                id: 4,
                name: 'Mechanical Keyboard RGB',
                price: 1200000,
                image: 'images/product-acc-1.png',
                category: 'aksesoris',
                brand: 'BrandD',
                rating: 4.9,
                description: 'Keyboard mekanikal dengan switch Brown yang responsif dan senyap. Dilengkapi RGB per-key yang bisa dikustomisasi.',
                specs: {
                    'Switch': 'Tactile Brown',
                    'Layout': 'Full-size 104 Keys',
                    'Fitur': 'Full RGB Backlight',
                    'Konektivitas': 'USB-C Wired'
                }
            },
            {
                id: 5,
                name: 'Smartphone Lite',
                price: 4500000,
                image: 'images/product-hp-2.png',
                category: 'hp',
                brand: 'BrandA',
                rating: 4.3,
                description: 'Pilihan cerdas untuk kebutuhan harian. Baterai besar 5000mAh dan layar jernih untuk streaming dan sosial media.',
                specs: {
                    'Layar': '6.5 inch IPS LCD',
                    'CPU': 'Snapdragon 680',
                    'RAM': '6 GB',
                    'Storage': '128 GB',
                    'Garansi': '1 Tahun Resmi'
                }
            },
            {
                id: 6,
                name: 'Gaming Laptop 15.6"',
                price: 25000000,
                image: 'images/product-laptop-2.jpg',
                category: 'laptop',
                brand: 'BrandD',
                rating: 4.7,
                description: 'Taklukkan semua game AAA dengan laptop gaming ini. Dibekali kartu grafis NVIDIA RTX 4060 dan layar 165Hz.',
                specs: {
                    'Layar': '15.6 inch 165Hz',
                    'CPU': 'AMD Ryzen 7 7840HS',
                    'GPU': 'NVIDIA RTX 4060',
                    'RAM': '16 GB DDR5',
                    'Storage': '1 TB NVMe SSD'
                }
            }
        ];
    }
}

// Call loadProducts when script loads
loadProducts();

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
                    <img src="${product.image}" alt="${product.name}">
                    <div class="product-info">
                        <h3 class="product-name">${product.name}</h3>
                        <p class="product-price">Rp ${product.price.toLocaleString('id-ID')}</p>
                        <div class="product-rating"><span>${product.rating} ★</span></div>
                    </div>
                </a>
                <button class="btn-add-to-cart" data-product-id="${product.id}">Add to Cart</button>
            </div>`;
        grid.innerHTML += productCard;
    });
}

function displayFeaturedProducts() {
    const featuredGrid = document.getElementById('featured-products-grid');
    if (featuredGrid) {
        const featured = products.slice(0, 4);
        displayProducts(featured, featuredGrid);
    }
}

function displayProductDetail() {
    const content = document.getElementById('product-detail-content');
    if (!content) return;
    const urlParams = new URLSearchParams(window.location.search);
    const productId = parseInt(urlParams.get('id'));
    const product = products.find(p => p.id === productId);
    if (product) {
        let specsHtml = '';
        for (const [key, value] of Object.entries(product.specs)) {
            specsHtml += `<li><strong>${key}:</strong> ${value}</li>`;
        }
        content.innerHTML = `
            <div class="product-image-section"><img src="${product.image}" alt="${product.name}"></div>
            <div class="product-details-section">
                <h1>${product.name}</h1>
                <div class="product-rating"><span>${product.rating} ★</span></div>
                <p class="product-price-detail">Rp ${product.price.toLocaleString('id-ID')}</p>
                <p class="product-description">${product.description}</p>
                <h3>Spesifikasi</h3>
                <ul class="product-specs">${specsHtml}</ul>
                <div class="product-actions">
                    <button class="btn btn-primary">Beli Sekarang</button>
                    <button class="btn-add-to-cart" data-product-id="${product.id}">Add to Cart</button>
                </div>
            </div>`;
    } else {
        content.innerHTML = '<p>Produk tidak ditemukan.</p>';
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
                    <img src="${product.image}" alt="${product.name}">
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
document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    loadCart();

    // Jalankan fungsi render yang sesuai dengan halaman
    const shopGrid = document.getElementById('products-grid');
    if (shopGrid) {
        applyFilters(); // Call applyFilters for initial display on shop page
    }
    
    displayFeaturedProducts();
    if (document.getElementById('product-detail-content')) displayProductDetail();
    if (document.getElementById('cart-items-container')) displayCart();
    if (document.getElementById('order-summary')) displayOrderSummary();

    // Event listeners for filters on shop page
    if (shopGrid) { // Only add listeners if on the shop page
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
                }
            };

            // Initial display update
            updatePriceDisplay();

            priceRangeInput.addEventListener('input', () => {
                updatePriceDisplay();
                applyFilters(); // Apply filters on price range change
            });
        }
    }

    // Event listener untuk tombol ganti tema
    const themeToggleButton = document.getElementById('theme-toggle');
    if (themeToggleButton) {
        themeToggleButton.addEventListener('click', () => {
            const currentTheme = document.documentElement.getAttribute('data-theme');
            const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
            setTheme(newTheme);
        });
    }

    // Event listener untuk live search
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

    // Event delegation untuk semua action button
    document.body.addEventListener('click', event => {
        const target = event.target;
        const productId = parseInt(target.getAttribute('data-product-id'));

        if (target.classList.contains('btn-add-to-cart')) {
            addToCart(productId);
        }
        if (target.classList.contains('btn-remove-from-cart')) {
            removeFromCart(productId);
        }
        if (target.classList.contains('btn-quantity-plus')) {
            changeQuantity(productId, 1);
        }
        if (target.classList.contains('btn-quantity-minus')) {
            changeQuantity(productId, -1);
        }
    });

    // Event listener untuk form checkout
    const checkoutForm = document.getElementById('checkout-form');
    if (checkoutForm) {
        checkoutForm.addEventListener('submit', event => {
            event.preventDefault();
            if (cart.length === 0) {
                alert('Keranjang Anda kosong!');
                return;
            }
            cart = [];
            saveCart();
            window.location.href = 'confirmation.html';
        });
    }
});