// الحالة العامة للتطبيق
const appState = {
    products: [],
    filteredProducts: [],
    cart: [],
    categories: [],
    currentTheme: 'light',
    searchTerm: '',
    selectedCategory: 'all',
    sortBy: 'default',
    swiper: null,
    user: null,
    isAuthenticated: false
};

// ========== نظام إدارة المستخدم ==========
const auth = {
    // تحميل بيانات المستخدم من localStorage
    loadUser() {
        const savedUser = localStorage.getItem('user');
        const savedAuth = localStorage.getItem('isAuthenticated');
        
        if (savedUser && savedAuth === 'true') {
            try {
                appState.user = JSON.parse(savedUser);
                appState.isAuthenticated = true;
                return true;
            } catch (error) {
                console.error('خطأ في تحميل بيانات المستخدم:', error);
                return false;
            }
        }
        return false;
    },

    // حفظ بيانات المستخدم في localStorage
    saveUser(user) {
        try {
            localStorage.setItem('user', JSON.stringify(user));
            localStorage.setItem('isAuthenticated', 'true');
            appState.user = user;
            appState.isAuthenticated = true;
            return true;
        } catch (error) {
            console.error('خطأ في حفظ بيانات المستخدم:', error);
            return false;
        }
    },

    // تسجيل الخروج
    logout() {
        Swal.fire({
            title: 'تسجيل الخروج',
            text: 'هل أنت متأكد من تسجيل الخروج؟',
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: '#4361ee',
            cancelButtonColor: '#d33',
            confirmButtonText: 'نعم، سجل الخروج',
            cancelButtonText: 'إلغاء',
            background: 'var(--bg-primary)',
            color: 'var(--text-primary)'
        }).then((result) => {
            if (result.isConfirmed) {
                localStorage.removeItem('user');
                localStorage.setItem('isAuthenticated', 'false');
                appState.user = null;
                appState.isAuthenticated = false;
                
                updateAuthUI();
                closeAuthModal();
                
                showSuccessMessage('تم تسجيل الخروج بنجاح');
            }
        });
    },

    // تسجيل الدخول
    login(email, password) {
        if (!email || !password) {
            Swal.fire({
                icon: 'error',
                title: 'خطأ',
                text: 'الرجاء ملء جميع الحقول',
                confirmButtonText: 'حسناً'
            });
            return false;
        }

        // محاكاة تسجيل الدخول
        const user = {
            id: 1,
            name: email.split('@')[0],
            email: email,
            avatar: null,
            joinedDate: new Date().toISOString(),
            isAdmin: false
        };

        const success = this.saveUser(user);
        
        if (success) {
            updateAuthUI();
            closeAuthModal();
            showSuccessMessage(`مرحباً ${user.name}! تم تسجيل الدخول بنجاح`);
            return true;
        }
        
        return false;
    },

    // إنشاء حساب جديد
    register(name, email, password, confirmPassword) {
        // التحقق من صحة البيانات
        if (!name || !email || !password || !confirmPassword) {
            Swal.fire({
                icon: 'error',
                title: 'خطأ',
                text: 'الرجاء ملء جميع الحقول',
                confirmButtonText: 'حسناً'
            });
            return false;
        }

        if (password !== confirmPassword) {
            Swal.fire({
                icon: 'error',
                title: 'خطأ',
                text: 'كلمات المرور غير متطابقة',
                confirmButtonText: 'حسناً'
            });
            return false;
        }

        if (password.length < 8) {
            Swal.fire({
                icon: 'error',
                title: 'خطأ',
                text: 'كلمة المرور يجب أن تكون 8 أحرف على الأقل',
                confirmButtonText: 'حسناً'
            });
            return false;
        }

        // محاكاة إنشاء حساب
        const user = {
            id: Date.now(),
            name: name,
            email: email,
            avatar: null,
            joinedDate: new Date().toISOString(),
            isAdmin: false
        };

        const success = this.saveUser(user);
        
        if (success) {
            updateAuthUI();
            closeAuthModal();
            showSuccessMessage(`مرحباً ${user.name}! تم إنشاء حسابك بنجاح`);
            return true;
        }
        
        return false;
    }
};

// ========== دوال المساعدة ==========
// تحديث واجهة المستخدم للتسجيل
function updateAuthUI() {
    const authButton = document.getElementById('authButton');
    const authStatus = document.getElementById('authStatus');
    const userDropdown = document.getElementById('userDropdown');
    const userName = document.getElementById('userName');
    const userEmail = document.getElementById('userEmail');
    
    if (appState.isAuthenticated && appState.user) {
        // حالة تسجيل الدخول
        authButton.innerHTML = `<i class="fas fa-user-circle"></i>`;
        authStatus.textContent = appState.user.name.split(' ')[0];
        userName.textContent = appState.user.name;
        userEmail.textContent = appState.user.email;
        
        if (window.innerWidth > 768) {
            authButton.innerHTML += `<span class="auth-status">${appState.user.name.split(' ')[0]}</span>`;
        }
        
        authButton.classList.add('logged-in');
    } else {
        // حالة الزائر
        authButton.innerHTML = `<i class="fas fa-user"></i>`;
        authStatus.textContent = 'تسجيل الدخول';
        
        if (window.innerWidth > 768) {
            authButton.innerHTML += `<span class="auth-status">تسجيل الدخول</span>`;
        }
        
        authButton.classList.remove('logged-in');
    }
}

// فتح نافذة التسجيل
function openAuthModal(formType = 'login') {
    const authModal = document.getElementById('authModal');
    const authOverlay = document.getElementById('authOverlay');
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    
    if (formType === 'login') {
        loginForm.classList.add('active');
        registerForm.classList.remove('active');
    } else {
        loginForm.classList.remove('active');
        registerForm.classList.add('active');
    }
    
    authModal.classList.add('active');
    authOverlay.classList.add('active');
    document.body.style.overflow = 'hidden';
}

// إغلاق نافذة التسجيل
function closeAuthModal() {
    const authModal = document.getElementById('authModal');
    const authOverlay = document.getElementById('authOverlay');
    
    authModal.classList.remove('active');
    authOverlay.classList.remove('active');
    document.body.style.overflow = 'auto';
    clearAuthForms();
}

// مسح حقول النماذج
function clearAuthForms() {
    document.getElementById('loginEmail').value = '';
    document.getElementById('loginPassword').value = '';
    document.getElementById('registerName').value = '';
    document.getElementById('registerEmail').value = '';
    document.getElementById('registerPassword').value = '';
    document.getElementById('registerConfirmPassword').value = '';
}

// تبديل إظهار/إخفاء كلمة المرور
function setupPasswordToggles() {
    const toggleLoginPassword = document.getElementById('toggleLoginPassword');
    const loginPassword = document.getElementById('loginPassword');
    
    if (toggleLoginPassword && loginPassword) {
        toggleLoginPassword.addEventListener('click', () => {
            const type = loginPassword.getAttribute('type') === 'password' ? 'text' : 'password';
            loginPassword.setAttribute('type', type);
            toggleLoginPassword.classList.toggle('fa-eye');
            toggleLoginPassword.classList.toggle('fa-eye-slash');
        });
    }
    
    const toggleRegisterPassword = document.getElementById('toggleRegisterPassword');
    const registerPassword = document.getElementById('registerPassword');
    
    if (toggleRegisterPassword && registerPassword) {
        toggleRegisterPassword.addEventListener('click', () => {
            const type = registerPassword.getAttribute('type') === 'password' ? 'text' : 'password';
            registerPassword.setAttribute('type', type);
            toggleRegisterPassword.classList.toggle('fa-eye');
            toggleRegisterPassword.classList.toggle('fa-eye-slash');
        });
    }
    
    const toggleConfirmPassword = document.getElementById('toggleConfirmPassword');
    const confirmPassword = document.getElementById('registerConfirmPassword');
    
    if (toggleConfirmPassword && confirmPassword) {
        toggleConfirmPassword.addEventListener('click', () => {
            const type = confirmPassword.getAttribute('type') === 'password' ? 'text' : 'password';
            confirmPassword.setAttribute('type', type);
            toggleConfirmPassword.classList.toggle('fa-eye');
            toggleConfirmPassword.classList.toggle('fa-eye-slash');
        });
    }
}

// ========== رسائل الترحيب ==========
// عرض رسالة الترحيب
function showWelcomeMessage() {
    const hasVisitedBefore = localStorage.getItem('hasVisitedBefore');
    
    if (!hasVisitedBefore) {
        setTimeout(() => {
            Swal.fire({
                title: 'مرحباً بك في متجرنا الإلكتروني! 🛒',
                html: `
                    <div style="text-align: right; direction: rtl;">
                        <p style="font-size: 1.1rem; margin-bottom: 1rem;">
                            🌟 <strong>أهلاً وسهلاً بك في تجربة تسوق فريدة!</strong>
                        </p>
                        
                        <div style="background: #f8f9fa; padding: 1rem; border-radius: 10px; margin-bottom: 1rem;">
                            <h4 style="color: #4361ee; margin-bottom: 0.5rem;">🎁 ماذا يمكنك أن تفعل هنا:</h4>
                            <ul style="text-align: right; padding-right: 1rem;">
                                <li>تصفح المنتجات المميزة والعروض الحصرية</li>
                                <li>استخدام نظام بحث متطور للعثور على ما تريد</li>
                                <li>إضافة المنتجات إلى سلة التسوق وإدارة كمياتها</li>
                                <li>التبديل بين الوضع الفاتح والداكن</li>
                          </ul>
                        </div>
                        
                        <p style="color: #666; font-size: 0.9rem;">
                            💡 <strong>نصيحة:</strong> يمكنك التبديل بين الوضع الداكن والفاتح باستخدام زر القمر في أعلى الصفحة!
                        </p>
                    </div>
                `,
                icon: 'info',
                imageUrl: 'https://cdn-icons-png.flaticon.com/512/891/891419.png',
                imageWidth: 80,
                imageHeight: 80,
                imageAlt: 'Welcome Icon',
                confirmButtonText: '🚀 ابدأ التسوق الآن!',
                confirmButtonColor: '#4361ee',
                background: 'var(--bg-primary)',
                color: 'var(--text-primary)',
                showCloseButton: true,
                allowOutsideClick: false,
                allowEscapeKey: true,
                timer: 10000,
                timerProgressBar: true,
                didOpen: () => {
                    localStorage.setItem('hasVisitedBefore', 'true');
                }
            });
        }, 1000);
    }
}

// رسالة ترحيب عند العودة
function showReturnWelcome() {
    const lastVisit = localStorage.getItem('lastVisit');
    const now = new Date().getTime();
    
    if (lastVisit) {
        const daysSinceLastVisit = Math.floor((now - lastVisit) / (1000 * 60 * 60 * 24));
        
        if (daysSinceLastVisit >= 1) {
            setTimeout(() => {
                Swal.fire({
                    title: 'مرحباً بعودتك! 👋',
                    html: `
                        <div style="text-align: right; direction: rtl;">
                            <p style="font-size: 1.1rem; margin-bottom: 1rem;">
                                سعداء برجوعك إلينا مرة أخرى!
                            </p>
                            <p>
                                لقد قمنا بإضافة <strong>${Math.floor(Math.random() * 20) + 5}</strong> منتج جديد منذ زيارتك الأخيرة.
                            </p>
                            <p style="color: #4361ee; margin-top: 1rem;">
                                😊 نتمنى لك تجربة تسوق ممتعة!
                            </p>
                        </div>
                    `,
                    icon: 'success',
                    confirmButtonText: 'استكشاف المنتجات الجديدة',
                    confirmButtonColor: '#4361ee',
                    background: 'var(--bg-primary)',
                    color: 'var(--text-primary)',
                    showCloseButton: true,
                    timer: 5000,
                    timerProgressBar: true
                });
            }, 1500);
        }
    }
    
    localStorage.setItem('lastVisit', now);
}

// رسالة ترحيب موسمية
function showSeasonalWelcome() {
    const now = new Date();
    const month = now.getMonth() + 1;
    const day = now.getDate();
    
    let seasonalMessage = null;
    let icon = '🎉';
    
    if (month === 1 && day === 1) {
        seasonalMessage = '🎊 سنة جديدة سعيدة! نتمنى لك عاماً مليئاً بالنجاح والتوفيق.';
        icon = '🎊';
    } else if (month === 12 && day >= 20) {
        seasonalMessage = '🎄 أعياد مجيدة! استمتع بتجربة تسوق مميزة مع عروضنا الخاصة.';
        icon = '🎄';
    } else if (month === 9 && day >= 15 && day <= 25) {
        seasonalMessage = '🕌 كل عام وأنتم بخير بمناسبة شهر رمضان المبارك.';
        icon = '🕌';
    } else if (month === 10 && day >= 1 && day <= 3) {
        seasonalMessage = '🎇 عيد فطر سعيد! نتمنى لكم أياماً مليئة بالفرح والسعادة.';
        icon = '🎇';
    }
    
    if (seasonalMessage) {
        setTimeout(() => {
            Swal.fire({
                title: `${icon} تحية خاصة!`,
                text: seasonalMessage,
                icon: 'info',
                confirmButtonText: 'شكراً!',
                confirmButtonColor: '#4361ee',
                background: 'var(--bg-primary)',
                color: 'var(--text-primary)',
                showCloseButton: true,
                timer: 6000,
                timerProgressBar: true
            });
        }, 2000);
    }
}

// رسالة ترحيب خاصة للمستخدمين المسجلين
function showUserWelcome() {
    if (appState.isAuthenticated && appState.user) {
        const lastLogin = localStorage.getItem('lastLogin');
        const now = new Date().getTime();
        
        if (!lastLogin || (now - parseInt(lastLogin)) > (4 * 60 * 60 * 1000)) {
            setTimeout(() => {
                Swal.fire({
                    title: `أهلاً بعودتك، ${appState.user.name}! 👋`,
                    html: `
                        <div style="text-align: right; direction: rtl;">
                            <p style="margin-bottom: 1rem;">
                                سعداء برجوعك إلينا. هل تريد استكشاف العروض الجديدة؟
                            </p>
                            <div style="background: #f8f9fa; padding: 1rem; border-radius: 10px; margin-top: 1rem;">
                                <p style="color: #4361ee; font-weight: bold;">
                                    🎁 لديك 5 نقاط مكافآت جاهزة للاستخدام!
                                </p>
                            </div>
                        </div>
                    `,
                    icon: 'success',
                    confirmButtonText: 'عرض العروض',
                    confirmButtonColor: '#4361ee',
                    background: 'var(--bg-primary)',
                    color: 'var(--text-primary)',
                    showCloseButton: true,
                    timer: 7000,
                    timerProgressBar: true
                });
            }, 3000);
            
            localStorage.setItem('lastLogin', now.toString());
        }
    }
}

// ========== دوال المنتجات والسلة ==========
// جلب المنتجات من API
async function fetchProducts() {
    try {
        showLoading(true);
        
        const response = await fetch('https://dummyjson.com/products?limit=100');
        
        if (!response.ok) {
            throw new Error(`خطأ في الشبكة: ${response.status}`);
        }
        
        const data = await response.json();
        appState.products = data.products;
        appState.filteredProducts = [...appState.products];
        
        const uniqueCategories = [...new Set(appState.products.map(product => product.category))];
        appState.categories = uniqueCategories;
        
        showLoading(false);
        
    } catch (error) {
        console.error('خطأ في جلب المنتجات:', error);
        showLoading(false);
        showError('فشل في تحميل المنتجات. تحقق من اتصالك بالإنترنت.');
    }
}

// إظهار/إخفاء مؤشر التحميل
function showLoading(show) {
    const productsGrid = document.getElementById('productsGrid');
    
    if (show) {
        productsGrid.innerHTML = `
            <div class="loading-spinner">
                <div class="spinner"></div>
                <p>جاري تحميل المنتجات...</p>
            </div>
        `;
    }
}

// عرض رسالة خطأ
function showError(message) {
    Swal.fire({
        icon: 'error',
        title: 'خطأ',
        text: message,
        confirmButtonText: 'حسناً',
        confirmButtonColor: '#4361ee'
    });
}

// تحميل الثيم من localStorage
function loadTheme() {
    const savedTheme = localStorage.getItem('theme') || 'light';
    appState.currentTheme = savedTheme;
    
    if (savedTheme === 'dark') {
        document.body.classList.add('dark-theme');
        updateThemeToggleIcon(true);
    } else {
        document.body.classList.remove('dark-theme');
        updateThemeToggleIcon(false);
    }
}

// حفظ الثيم في localStorage
function saveTheme() {
    localStorage.setItem('theme', appState.currentTheme);
}

// تبديل الثيم
function toggleTheme() {
    if (appState.currentTheme === 'light') {
        document.body.classList.add('dark-theme');
        appState.currentTheme = 'dark';
        updateThemeToggleIcon(true);
    } else {
        document.body.classList.remove('dark-theme');
        appState.currentTheme = 'light';
        updateThemeToggleIcon(false);
    }
    
    saveTheme();
}

// تحديث أيقونة تبديل الثيم
function updateThemeToggleIcon(isDark) {
    const themeToggle = document.getElementById('themeToggle');
    if (themeToggle) {
        themeToggle.innerHTML = isDark ? '<i class="fas fa-sun"></i>' : '<i class="fas fa-moon"></i>';
    }
}

// تهيئة سلايدر المنتجات المميزة
function initSwiper() {
    if (appState.swiper) {
        appState.swiper.destroy();
    }
    
    appState.swiper = new Swiper('.featured-swiper', {
        slidesPerView: 1,
        spaceBetween: 20,
        loop: true,
        autoplay: {
            delay: 5000,
            disableOnInteraction: false,
        },
        pagination: {
            el: '.swiper-pagination',
            clickable: true,
        },
        navigation: {
            nextEl: '.swiper-button-next',
            prevEl: '.swiper-button-prev',
        },
        breakpoints: {
            768: {
                slidesPerView: 2,
            },
            1024: {
                slidesPerView: 3,
            },
        }
    });
}

// عرض المنتجات المميزة
function renderFeaturedProducts() {
    const featuredContainer = document.getElementById('featuredProducts');
    
    if (!featuredContainer) return;
    
    const featuredProducts = [...appState.products]
        .sort((a, b) => b.rating - a.rating)
        .slice(0, 6);
    
    featuredContainer.innerHTML = featuredProducts.map(product => `
        <div class="swiper-slide">
            <div class="featured-slide">
                <img src="${product.thumbnail}" alt="${product.title}" class="featured-slide-image">
                <div class="featured-slide-content">
                    <h3 class="featured-slide-title">${product.title}</h3>
                    <div class="product-price">$${product.price}</div>
                    <p class="featured-slide-description">${product.description}</p>
                    <button class="add-to-cart-btn" data-id="${product.id}">
                        <i class="fas fa-cart-plus"></i> إضافة إلى السلة
                    </button>
                </div>
            </div>
        </div>
    `).join('');
    
    if (appState.swiper) {
        appState.swiper.update();
    }
}

// عرض جميع المنتجات
function renderAllProducts() {
    const productsGrid = document.getElementById('productsGrid');
    const filteredCount = document.getElementById('filteredCount');
    
    if (!productsGrid) return;
    
    applyFilters();
    
    filteredCount.textContent = appState.filteredProducts.length;
    
    if (appState.filteredProducts.length === 0) {
        productsGrid.innerHTML = `
            <div class="no-products">
                <i class="fas fa-search"></i>
                <h3>لا توجد منتجات تطابق بحثك</h3>
                <p>حاول تغيير كلمات البحث أو الفلاتر المطبقة</p>
            </div>
        `;
        return;
    }
    
    productsGrid.innerHTML = appState.filteredProducts.map(product => {
        const isInCart = appState.cart.some(item => item.id === product.id);
        
        return `
            <div class="product-card">
                <img src="${product.thumbnail}" alt="${product.title}" class="product-image">
                <div class="product-content">
                    <span class="product-category">${product.category}</span>
                    <h3 class="product-title">${product.title}</h3>
                    <p class="product-description">${product.description}</p>
                    <div class="product-price-rating">
                        <div class="product-price">$${product.price}</div>
                        <div class="product-rating">
                            <i class="fas fa-star"></i>
                            <span>${product.rating}</span>
                        </div>
                    </div>
                    <button class="add-to-cart-btn ${isInCart ? 'added' : ''}" data-id="${product.id}">
                        ${isInCart ? '<i class="fas fa-check"></i> مضافة' : '<i class="fas fa-cart-plus"></i> إضافة إلى السلة'}
                    </button>
                </div>
            </div>
        `;
    }).join('');
}

// تطبيق الفلاتر والبحث والترتيب
function applyFilters() {
    let filtered = [...appState.products];
    
    if (appState.searchTerm) {
        const searchLower = appState.searchTerm.toLowerCase();
        filtered = filtered.filter(product => 
            product.title.toLowerCase().includes(searchLower) ||
            product.description.toLowerCase().includes(searchLower) ||
            product.brand?.toLowerCase().includes(searchLower) ||
            product.category.toLowerCase().includes(searchLower)
        );
    }
    
    if (appState.selectedCategory !== 'all') {
        filtered = filtered.filter(product => 
            product.category === appState.selectedCategory
        );
    }
    
    switch (appState.sortBy) {
        case 'price-low':
            filtered.sort((a, b) => a.price - b.price);
            break;
        case 'price-high':
            filtered.sort((a, b) => b.price - a.price);
            break;
        case 'rating':
            filtered.sort((a, b) => b.rating - a.rating);
            break;
        case 'name':
            filtered.sort((a, b) => a.title.localeCompare(b.title, 'ar'));
            break;
        default:
            break;
    }
    
    appState.filteredProducts = filtered;
}

// ملء خيارات التصفية حسب الفئة
function populateCategoryFilter() {
    const categoryFilter = document.getElementById('categoryFilter');
    
    if (!categoryFilter || appState.categories.length === 0) return;
    
    appState.categories.forEach(category => {
        const option = document.createElement('option');
        option.value = category;
        option.textContent = category;
        categoryFilter.appendChild(option);
    });
}

// ========== إدارة السلة ==========
// إضافة منتج إلى السلة
function addToCart(productId) {
    const product = appState.products.find(p => p.id === productId);
    
    if (!product) return;
    
    const existingItem = appState.cart.find(item => item.id === productId);
    
    if (existingItem) {
        existingItem.quantity += 1;
        showSuccessMessage(`${product.title} <br> تم زيادة الكمية إلى ${existingItem.quantity}`);
    } else {
        appState.cart.push({
            id: product.id,
            title: product.title,
            price: product.price,
            thumbnail: product.thumbnail,
            quantity: 1
        });
        showSuccessMessage(`${product.title} <br> تمت الإضافة إلى السلة بنجاح`);
    }
    
    saveCart();
    updateCartCount();
    renderAllProducts();
    renderCartItems();
}

// إزالة منتج من السلة
function removeFromCart(productId) {
    Swal.fire({
        title: 'هل أنت متأكد؟',
        text: "سيتم إزالة هذا المنتج من السلة",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#4361ee',
        cancelButtonColor: '#d33',
        confirmButtonText: 'نعم، إزالة',
        cancelButtonText: 'إلغاء'
    }).then((result) => {
        if (result.isConfirmed) {
            appState.cart = appState.cart.filter(item => item.id !== productId);
            saveCart();
            updateCartCount();
            renderAllProducts();
            renderCartItems();
            showSuccessMessage('تم إزالة المنتج من السلة');
        }
    });
}

// تحديث كمية المنتج في السلة
function updateCartQuantity(productId, change) {
    const item = appState.cart.find(item => item.id === productId);
    
    if (!item) return;
    
    const newQuantity = item.quantity + change;
    
    if (newQuantity < 1) {
        removeFromCart(productId);
        return;
    }
    
    item.quantity = newQuantity;
    saveCart();
    updateCartCount();
    renderCartItems();
}

// عرض محتويات السلة
function renderCartItems() {
    const cartItemsContainer = document.getElementById('cartItems');
    const cartTotal = document.getElementById('cartTotal');
    const checkoutBtn = document.getElementById('checkoutBtn');
    
    if (!cartItemsContainer) return;
    
    if (appState.cart.length === 0) {
        cartItemsContainer.innerHTML = `
            <div class="empty-cart">
                <i class="fas fa-shopping-basket"></i>
                <p>سلة التسوق فارغة</p>
            </div>
        `;
        cartTotal.textContent = '$0.00';
        checkoutBtn.disabled = true;
        return;
    }
    
    let total = 0;
    
    cartItemsContainer.innerHTML = appState.cart.map(item => {
        const itemTotal = item.price * item.quantity;
        total += itemTotal;
        
        return `
            <div class="cart-item">
                <img src="${item.thumbnail}" alt="${item.title}" class="cart-item-image">
                <div class="cart-item-details">
                    <h4 class="cart-item-title">${item.title}</h4>
                    <div class="cart-item-price">$${item.price} × ${item.quantity} = $${itemTotal.toFixed(2)}</div>
                    <div class="cart-item-controls">
                        <button class="quantity-btn" data-id="${item.id}" data-action="decrease">
                            <i class="fas fa-minus"></i>
                        </button>
                        <span class="quantity-display">${item.quantity}</span>
                        <button class="quantity-btn" data-id="${item.id}" data-action="increase">
                            <i class="fas fa-plus"></i>
                        </button>
                        <button class="remove-item" data-id="${item.id}">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
            </div>
        `;
    }).join('');
    
    cartTotal.textContent = `$${total.toFixed(2)}`;
    checkoutBtn.disabled = false;
}

// اتمام عملية الشراء
function checkout() {
    if (appState.cart.length === 0) return;
    
    const total = appState.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    
    Swal.fire({
        title: 'اكمال عملية الشراء',
        html: `
            <p>عدد المنتجات: ${appState.cart.length}</p>
            <p>المجموع: $${total.toFixed(2)}</p>
            <p>سيتم حفظ طلبك وسنقوم بالتواصل معك قريباً.</p>
        `,
        icon: 'info',
        showCancelButton: true,
        confirmButtonText: 'تأكيد الشراء',
        cancelButtonText: 'إلغاء',
        confirmButtonColor: '#4361ee'
    }).then((result) => {
        if (result.isConfirmed) {
            appState.cart = [];
            saveCart();
            updateCartCount();
            renderCartItems();
            renderAllProducts();
            
            Swal.fire({
                title: 'تم بنجاح!',
                text: 'شكراً لك! تم تأكيد طلبك بنجاح.',
                icon: 'success',
                confirmButtonText: 'حسناً',
                confirmButtonColor: '#4361ee'
            });
        }
    });
}

// تحديث عداد السلة
function updateCartCount() {
    const cartCount = document.getElementById('cartCount');
    
    if (!cartCount) return;
    
    const totalItems = appState.cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCount.textContent = totalItems;
    
    if (totalItems === 0) {
        cartCount.classList.add('hidden');
    } else {
        cartCount.classList.remove('hidden');
    }
}

// تحميل السلة من localStorage
function loadCart() {
    const savedCart = localStorage.getItem('cart');
    
    if (savedCart) {
        try {
            appState.cart = JSON.parse(savedCart);
            renderCartItems();
        } catch (error) {
            console.error('خطأ في تحميل السلة:', error);
            appState.cart = [];
        }
    }
}

// حفظ السلة في localStorage
function saveCart() {
    localStorage.setItem('cart', JSON.stringify(appState.cart));
}

// ========== معالجات الأحداث ==========
function setupEventListeners() {
    // البحث
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.addEventListener('input', debounce((e) => {
            appState.searchTerm = e.target.value.trim();
            renderAllProducts();
        }, 300));
    }
    
    // التصفية حسب الفئة
    const categoryFilter = document.getElementById('categoryFilter');
    if (categoryFilter) {
        categoryFilter.addEventListener('change', (e) => {
            appState.selectedCategory = e.target.value;
            renderAllProducts();
        });
    }
    
    // الترتيب
    const sortBy = document.getElementById('sortBy');
    if (sortBy) {
        sortBy.addEventListener('change', (e) => {
            appState.sortBy = e.target.value;
            renderAllProducts();
        });
    }
    
    // إعادة التعيين
    const resetFilters = document.getElementById('resetFilters');
    if (resetFilters) {
        resetFilters.addEventListener('click', () => {
            appState.searchTerm = '';
            appState.selectedCategory = 'all';
            appState.sortBy = 'default';
            
            if (searchInput) searchInput.value = '';
            if (categoryFilter) categoryFilter.value = 'all';
            if (sortBy) sortBy.value = 'default';
            
            renderAllProducts();
        });
    }
    
    // تبديل الثيم
    const themeToggle = document.getElementById('themeToggle');
    if (themeToggle) {
        themeToggle.addEventListener('click', toggleTheme);
    }
    
    // فتح/إغلاق السلة
    const cartToggle = document.getElementById('cartToggle');
    const closeCart = document.getElementById('closeCart');
    const cartSidebar = document.getElementById('cartSidebar');
    
    if (cartToggle && cartSidebar) {
        cartToggle.addEventListener('click', () => {
            cartSidebar.classList.add('open');
            document.body.style.overflow = 'hidden';
        });
    }
    
    if (closeCart && cartSidebar) {
        closeCart.addEventListener('click', () => {
            cartSidebar.classList.remove('open');
            document.body.style.overflow = 'auto';
        });
    }
    
    // النقر على المنتجات لإضافة/إزالة من السلة
    document.addEventListener('click', (e) => {
        if (e.target.closest('.add-to-cart-btn')) {
            const button = e.target.closest('.add-to-cart-btn');
            const productId = parseInt(button.dataset.id);
            addToCart(productId);
        }
        
        if (e.target.closest('.remove-item')) {
            const button = e.target.closest('.remove-item');
            const productId = parseInt(button.dataset.id);
            removeFromCart(productId);
        }
        
        if (e.target.closest('.quantity-btn')) {
            const button = e.target.closest('.quantity-btn');
            const productId = parseInt(button.dataset.id);
            const action = button.dataset.action;
            
            if (action === 'increase') {
                updateCartQuantity(productId, 1);
            } else if (action === 'decrease') {
                updateCartQuantity(productId, -1);
            }
        }
    });
    
    // اتمام الشراء
    const checkoutBtn = document.getElementById('checkoutBtn');
    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', checkout);
    }
    
    // ========== أحداث تسجيل الدخول ==========
    const authButton = document.getElementById('authButton');
    if (authButton) {
        authButton.addEventListener('click', (e) => {
            e.stopPropagation();
            
            if (appState.isAuthenticated) {
                const userDropdown = document.getElementById('userDropdown');
                userDropdown.classList.toggle('show');
            } else {
                openAuthModal();
            }
        });
    }
    
    // إغلاق قائمة المستخدم عند النقر خارجها
    document.addEventListener('click', (e) => {
        const userDropdown = document.getElementById('userDropdown');
        const authButton = document.getElementById('authButton');
        
        if (userDropdown && authButton && 
            !userDropdown.contains(e.target) && 
            !authButton.contains(e.target)) {
            userDropdown.classList.remove('show');
        }
    });
    
    // إغلاق نافذة التسجيل
    const closeAuthModalBtn = document.getElementById('closeAuthModal');
    const authOverlay = document.getElementById('authOverlay');
    
    if (closeAuthModalBtn) {
        closeAuthModalBtn.addEventListener('click', closeAuthModal);
    }
    
    if (authOverlay) {
        authOverlay.addEventListener('click', closeAuthModal);
    }
    
    // التبديل بين نموذجي تسجيل الدخول وإنشاء حساب
    const switchToRegister = document.getElementById('switchToRegister');
    const switchToLogin = document.getElementById('switchToLogin');
    
    if (switchToRegister) {
        switchToRegister.addEventListener('click', (e) => {
            e.preventDefault();
            openAuthModal('register');
        });
    }
    
    if (switchToLogin) {
        switchToLogin.addEventListener('click', (e) => {
            e.preventDefault();
            openAuthModal('login');
        });
    }
    
    // معالجة نموذج تسجيل الدخول
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const email = document.getElementById('loginEmail').value;
            const password = document.getElementById('loginPassword').value;
            
            auth.login(email, password);
        });
    }
    
    // معالجة نموذج إنشاء حساب
    const registerForm = document.getElementById('registerForm');
    if (registerForm) {
        registerForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const name = document.getElementById('registerName').value;
            const email = document.getElementById('registerEmail').value;
            const password = document.getElementById('registerPassword').value;
            const confirmPassword = document.getElementById('registerConfirmPassword').value;
            
            auth.register(name, email, password, confirmPassword);
        });
    }
    
    // روابط قائمة المستخدم
    const profileLink = document.getElementById('profileLink');
    const ordersLink = document.getElementById('ordersLink');
    const wishlistLink = document.getElementById('wishlistLink');
    const logoutLink = document.getElementById('logoutLink');
    
    if (profileLink) {
        profileLink.addEventListener('click', (e) => {
            e.preventDefault();
            if (appState.isAuthenticated) {
                Swal.fire({
                    title: 'الملف الشخصي',
                    text: 'هذه الميزة قيد التطوير',
                    icon: 'info',
                    confirmButtonText: 'حسناً'
                });
            }
        });
    }
    
    if (ordersLink) {
        ordersLink.addEventListener('click', (e) => {
            e.preventDefault();
            if (appState.isAuthenticated) {
                Swal.fire({
                    title: 'طلباتي',
                    text: 'هذه الميزة قيد التطوير',
                    icon: 'info',
                    confirmButtonText: 'حسناً'
                });
            }
        });
    }
    
    if (wishlistLink) {
        wishlistLink.addEventListener('click', (e) => {
            e.preventDefault();
            if (appState.isAuthenticated) {
                Swal.fire({
                    title: 'قائمة المفضلة',
                    text: 'هذه الميزة قيد التطوير',
                    icon: 'info',
                    confirmButtonText: 'حسناً'
                });
            }
        });
    }
    
    if (logoutLink) {
        logoutLink.addEventListener('click', (e) => {
            e.preventDefault();
            auth.logout();
            const userDropdown = document.getElementById('userDropdown');
            if (userDropdown) {
                userDropdown.classList.remove('show');
            }
        });
    }
    
    // إغلاق شريط الترحيب
    const closeWelcomeBanner = document.getElementById('closeWelcomeBanner');
    if (closeWelcomeBanner) {
        closeWelcomeBanner.addEventListener('click', () => {
            const welcomeBanner = document.getElementById('welcomeBanner');
            if (welcomeBanner) {
                welcomeBanner.style.animation = 'slideUp 0.5s ease-out';
                setTimeout(() => {
                    welcomeBanner.remove();
                }, 500);
            }
        });
    }
    
    // إضافة animation للإغلاق
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideUp {
            from {
                transform: translateY(0);
                opacity: 1;
            }
            to {
                transform: translateY(-100%);
                opacity: 0;
            }
        }
    `;
    document.head.appendChild(style);
}

// ========== دوال المساعدة ==========
// عرض رسالة نجاح
function showSuccessMessage(message) {
    Swal.fire({
        title: 'تم بنجاح!',
        html: message,
        icon: 'success',
        timer: 1500,
        showConfirmButton: false,
        position: 'top-end',
        toast: true,
        background: 'var(--bg-primary)',
        color: 'var(--text-primary)'
    });
}

// دالة debounce لتحسين أداء البحث
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// ========== تهيئة التطبيق ==========
async function initApp() {
    try {
        loadTheme();
        auth.loadUser();
        await fetchProducts();
        initSwiper();
        loadCart();
        setupEventListeners();
        setupPasswordToggles();
        renderAllProducts();
        renderFeaturedProducts();
        updateCartCount();
        updateAuthUI();
        populateCategoryFilter();
        
        const visitCount = parseInt(localStorage.getItem('visitCount') || '0');
        
        if (visitCount === 0) {
            showWelcomeMessage();
        } else if (visitCount >= 1) {
            setTimeout(() => {
                showReturnWelcome();
            }, 2000);
        }
        
        showSeasonalWelcome();
        showUserWelcome();
        localStorage.setItem('visitCount', (visitCount + 1).toString());
        
    } catch (error) {
        console.error('خطأ في تهيئة التطبيق:', error);
        showError('حدث خطأ في تحميل التطبيق. يرجى تحديث الصفحة.');
    }
}

// بدء تشغيل التطبيق
document.addEventListener('DOMContentLoaded', function() {
    initApp();
});



