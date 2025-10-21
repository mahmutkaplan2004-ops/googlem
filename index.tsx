import React, { useState, useEffect, useMemo } from 'react';
import { createRoot } from 'react-dom/client';

// --- ICONS & LOGO ---
const Logo = () => (
    <div className="logo">
        <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 2L2 7V17L12 22L22 17V7L12 2Z" fill="var(--primary-color)"/>
            <path d="M12 2L22 7V17L12 22" stroke="var(--accent-color)" strokeWidth="1.5" strokeLinejoin="round"/>
            <path d="M2 7L12 12L22 7" stroke="var(--accent-color)" strokeWidth="1.5" strokeLinejoin="round"/>
            <path d="M12 22V12" stroke="var(--accent-color)" strokeWidth="1.5" strokeLinejoin="round"/>
        </svg>
        <h1>النخبة للتوزيع</h1>
    </div>
);
const SettingsIcon = () => (<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M19.14 12.94c.04-.3.06-.61.06-.94s-.02-.64-.06-.94l2.03-1.58a.49.49 0 0 0 .12-.61l-1.92-3.32a.49.49 0 0 0-.58-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54a.49.49 0 0 0-.48-.44H9.18a.49.49 0 0 0-.48.44l-.36 2.54c-.59.24-1.12.56-1.62.94l-2.39-.96a.49.49 0 0 0-.58.22l-1.92 3.32a.49.49 0 0 0 .12.61l2.03 1.58c-.04.3-.06.61-.06.94s.02.64.06.94l-2.03 1.58a.49.49 0 0 0-.12.61l1.92 3.32a.49.49 0 0 0 .58.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54a.49.49 0 0 0 .48.44h3.64a.49.49 0 0 0 .48-.44l.36-2.54c.59-.24 1.12-.56 1.62-.94l2.39.96a.49.49 0 0 0 .58-.22l1.92-3.32a.49.49 0 0 0-.12-.61l-2.03-1.58zM12 15.5c-1.93 0-3.5-1.57-3.5-3.5s1.57-3.5 3.5-3.5 3.5 1.57 3.5 3.5-1.57 3.5-3.5 3.5z" fill="currentColor"/></svg>);
const CartIcon = () => (<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M7 18c-1.1 0-1.99.9-1.99 2S5.9 22 7 22s2-.9 2-2-.9-2-2-2zM1 2v2h2l3.6 7.59-1.35 2.45c-.16.28-.25.61-.25.96 0 1.1.9 2 2 2h12v-2H7.42c-.14 0-.25-.11-.25-.25l.03-.12.9-1.63h7.45c.75 0 1.41-.41 1.75-1.03l3.58-6.49A1.003 1.003 0 0 0 20 4H5.21l-.94-2H1zm16 16c-1.1 0-1.99.9-1.99 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z" fill="currentColor"/></svg>);
const DownloadIcon = () => (<svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg"><path d="M5 20h14v-2H5v2zm14-9h-4V3H9v8H5l7 7 7-7z" fill="currentColor"/></svg>);


// --- DATA TYPES ---
type UserType = 'customer' | 'delegate' | 'admin';
type Section = 'العروضات' | 'المشروبات' | 'الحلويات' | 'السفريات';
type Product = {
    id: string;
    name: string;
    cartonPrice: number;
    section: Section;
    image: string; // Base64 string
    allowHalfCarton: boolean;
    packPrice?: number;
};
type Delegate = {
    username: string;
    password?: string;
};
type CartItem = {
    productId: string;
    productName: string;
    quantity: number;
    unit: 'carton' | 'half' | 'pack';
    price: number;
};
type Order = {
    id: string;
    user: { name: string; type: UserType };
    items: CartItem[];
    total: number;
    timestamp: string;
};
type Customer = {
    marketName: string;
    address: string;
    phone: string;
};

// --- MOCK DATA & HELPERS ---
const SECTIONS: Section[] = ['العروضات', 'المشروبات', 'الحلويات', 'السفريات'];
const generateId = () => `id_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

const initialProducts: Product[] = [
    { id: generateId(), name: 'مشروب غازي', cartonPrice: 120, section: 'المشروبات', image: 'https://via.placeholder.com/300x200/005A5A/FFFFFF?text=مشروب', allowHalfCarton: true, packPrice: 10 },
    { id: generateId(), name: 'شوكولاتة فاخرة', cartonPrice: 250, section: 'الحلويات', image: 'https://via.placeholder.com/300x200/28A745/FFFFFF?text=حلويات', allowHalfCarton: false, packPrice: 25 },
    { id: generateId(), name: 'مناديل ورقية', cartonPrice: 80, section: 'السفريات', image: 'https://via.placeholder.com/300x200/FFC107/000000?text=سفريات', allowHalfCarton: true },
    { id: generateId(), name: 'زيت طبخ عرض خاص', cartonPrice: 150, section: 'العروضات', image: 'https://via.placeholder.com/300x200/DC3545/FFFFFF?text=عروض', allowHalfCarton: false, packPrice: 15 },
];

const initialDelegates: Delegate[] = [
    { username: 'sale_rep1', password: '123' },
];

const App = () => {
    // --- STATE MANAGEMENT ---
    const [loggedInUser, setLoggedInUser] = useState<{ name: string; type: UserType } | null>(null);
    const [products, setProducts] = useState<Product[]>(initialProducts);
    const [delegates, setDelegates] = useState<Delegate[]>(initialDelegates);
    const [orders, setOrders] = useState<Order[]>([]);
    const [customers, setCustomers] = useState<Customer[]>([]);
    const [cart, setCart] = useState<CartItem[]>([]);

    const [modal, setModal] = useState<string | null>(null);
    const [editingProduct, setEditingProduct] = useState<Product | null>(null);
    const [isAdminPanelOpen, setIsAdminPanelOpen] = useState(false);
    const [isCartOpen, setIsCartOpen] = useState(false);
    const [installPrompt, setInstallPrompt] = useState(null);

    useEffect(() => {
        const handler = (e) => {
            e.preventDefault();
            setInstallPrompt(e);
        };
        window.addEventListener('beforeinstallprompt', handler);

        return () => {
            window.removeEventListener('beforeinstallprompt', handler);
        };
    }, []);

    const handleInstallClick = () => {
        if (!installPrompt) {
            return;
        }
        installPrompt.prompt();
        installPrompt.userChoice.then(({ outcome }) => {
            if (outcome === 'accepted') {
                setInstallPrompt(null);
            }
        });
    };

    // --- COMPUTED VALUES ---
    const cartTotal = useMemo(() => cart.reduce((total, item) => total + (item.price * item.quantity), 0), [cart]);
    const cartItemCount = useMemo(() => cart.reduce((count, item) => count + item.quantity, 0), [cart]);
    const customerOrders = useMemo(() => orders.filter(o => o.user.type === 'customer'), [orders]);
    const delegateOrders = useMemo(() => orders.filter(o => o.user.type === 'delegate'), [orders]);
    
    // --- HANDLERS & LOGIC ---
    const handleLogin = (user: { name: string; type: UserType }, customerData?: Customer) => {
        setLoggedInUser(user);
        if (user.type === 'customer' && customerData) {
            if (!customers.some(c => c.marketName === customerData.marketName && c.phone === customerData.phone)) {
                setCustomers(prev => [...prev, customerData]);
            }
        }
    };
    const handleLogout = () => {
        setLoggedInUser(null);
        setCart([]);
        setIsAdminPanelOpen(false);
    };

    const addToCart = (product: Product, unit: 'carton' | 'half' | 'pack') => {
        const price = unit === 'carton' ? product.cartonPrice : unit === 'half' ? product.cartonPrice / 2 : product.packPrice || 0;
        const existingItem = cart.find(item => item.productId === product.id && item.unit === unit);

        if (existingItem) {
            setCart(cart.map(item => item.productId === product.id && item.unit === unit ? { ...item, quantity: item.quantity + 1 } : item));
        } else {
            setCart([...cart, { productId: product.id, productName: product.name, quantity: 1, unit, price }]);
        }
    };

    const updateCartQuantity = (productId: string, unit: 'carton' | 'half' | 'pack', change: number) => {
        setCart(currentCart =>
            currentCart
                .map(item => {
                    if (item.productId === productId && item.unit === unit) {
                        return { ...item, quantity: item.quantity + change };
                    }
                    return item;
                })
                .filter(item => item.quantity > 0) // Remove item if quantity is 0 or less
        );
    };

    const removeFromCart = (productId: string, unit: 'carton' | 'half' | 'pack') => {
        setCart(currentCart =>
            currentCart.filter(
                item => !(item.productId === productId && item.unit === unit)
            )
        );
    };
    
    const placeOrder = () => {
        if (!loggedInUser || cart.length === 0) return;
        const newOrder: Order = {
            id: generateId(),
            user: loggedInUser,
            items: cart,
            total: cartTotal,
            timestamp: new Date().toLocaleString('ar-EG'),
        };
        setOrders(prev => [newOrder, ...prev]);
        setCart([]);
        setIsCartOpen(false);
        alert('تم إرسال طلبك بنجاح!');
    };

    // --- RENDER ---
    if (!loggedInUser) {
        return <LoginPage onLogin={handleLogin} delegates={delegates} />;
    }

    return (
        <>
            <AppHeader 
                user={loggedInUser} 
                onLogout={handleLogout} 
                onMenuClick={() => setIsAdminPanelOpen(true)}
                onInstallClick={handleInstallClick}
                showInstallButton={!!installPrompt} 
            />
            <main className="container">
                {SECTIONS.map(section => (
                    <ProductSection 
                        key={section} 
                        section={section} 
                        products={products.filter(p => p.section === section)}
                        isAdmin={loggedInUser.type === 'admin'}
                        onEdit={(product) => { setEditingProduct(product); setModal('product'); }}
                        onDelete={(id) => setProducts(products.filter(p => p.id !== id))}
                        onAddToCart={addToCart}
                    />
                ))}
            </main>

             {loggedInUser.type !== 'admin' && cart.length > 0 && (
                <button className="cart-fab" onClick={() => setIsCartOpen(true)} aria-label="Open Cart">
                    <CartIcon />
                    <span className="cart-count">{cartItemCount}</span>
                </button>
            )}

            <ShoppingCartModal 
                isOpen={isCartOpen}
                onClose={() => setIsCartOpen(false)}
                cart={cart} 
                total={cartTotal} 
                onPlaceOrder={placeOrder} 
                onUpdateQuantity={updateCartQuantity}
                onRemoveItem={removeFromCart}
            />

            {loggedInUser.type === 'admin' && (
                <>
                    <AdminPanel 
                        isOpen={isAdminPanelOpen} 
                        onClose={() => setIsAdminPanelOpen(false)} 
                        onMenuSelect={(modalName) => { setModal(modalName); setIsAdminPanelOpen(false); }}
                    />
                    {modal && <ModalManager
                        modal={modal}
                        onClose={() => { setModal(null); setEditingProduct(null); }}
                        products={products}
                        setProducts={setProducts}
                        editingProduct={editingProduct}
                        orders={orders}
                        customers={customers}
                        customerOrders={customerOrders}
                        delegateOrders={delegateOrders}
                        delegates={delegates}
                        setDelegates={setDelegates}
                    />}
                </>
            )}
        </>
    );
};

// --- COMPONENTS ---
const LoginPage = ({ onLogin, delegates }) => {
    const [activeTab, setActiveTab] = useState<UserType>('customer');
    const [formData, setFormData] = useState({ marketName: '', address: '', phone: '', delegateName: '', delegatePassword: '', adminPassword: '' });

    const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

    const handleSubmit = (e) => {
        e.preventDefault();
        switch (activeTab) {
            case 'customer':
                if (!formData.marketName || !formData.address || !formData.phone) { alert('يرجى ملء جميع الحقول'); return; }
                const customerData = { marketName: formData.marketName, address: formData.address, phone: formData.phone };
                onLogin({ name: formData.marketName, type: 'customer' }, customerData);
                break;
            case 'delegate':
                const delegate = delegates.find(d => d.username === formData.delegateName && d.password === formData.delegatePassword);
                if (delegate) { onLogin({ name: delegate.username, type: 'delegate' }); } 
                else { alert('اسم المندوب أو الرمز السري غير صحيح'); }
                break;
            case 'admin':
                if (formData.adminPassword === '2004') { onLogin({ name: 'مشرف', type: 'admin' }); }
                else { alert('الرمز السري غير صحيح'); }
                break;
        }
    };
    
    return (
        <div className="login-container">
            <div className="login-card">
                <Logo />
                <div className="login-tabs">
                    <div className={`login-tab ${activeTab === 'customer' && 'active'}`} onClick={() => setActiveTab('customer')}>زبون</div>
                    <div className={`login-tab ${activeTab === 'delegate' && 'active'}`} onClick={() => setActiveTab('delegate')}>مندوب</div>
                    <div className={`login-tab ${activeTab === 'admin' && 'active'}`} onClick={() => setActiveTab('admin')}>مشرف</div>
                </div>
                <form onSubmit={handleSubmit}>
                    {activeTab === 'customer' && <>
                        <div className="form-group"><label>اسم الماركت</label><input type="text" name="marketName" onChange={handleChange} required /></div>
                        <div className="form-group"><label>العنوان</label><input type="text" name="address" onChange={handleChange} required /></div>
                        <div className="form-group"><label>رقم الهاتف</label><input type="tel" name="phone" onChange={handleChange} required /></div>
                    </>}
                    {activeTab === 'delegate' && <>
                        <div className="form-group"><label>اسم المندوب</label><input type="text" name="delegateName" onChange={handleChange} required /></div>
                        <div className="form-group"><label>الرمز السري</label><input type="password" name="delegatePassword" onChange={handleChange} required /></div>
                    </>}
                    {activeTab === 'admin' && <>
                        <div className="form-group"><label>الرمز السري</label><input type="password" name="adminPassword" onChange={handleChange} required /></div>
                    </>}
                    <button type="submit" className="btn btn-primary">دخول</button>
                </form>
            </div>
        </div>
    );
};

const AppHeader = ({ user, onLogout, onMenuClick, onInstallClick, showInstallButton }) => (
    <header className="app-header">
        <Logo />
        <h2>أهلاً بك، {user.name}</h2>
        <div className="header-controls">
            {showInstallButton && <button onClick={onInstallClick}><DownloadIcon /> تثبيت التطبيق</button>}
            {user.type === 'admin' && <button onClick={onMenuClick}><SettingsIcon /> أدوات التحكم</button>}
            <button onClick={onLogout} className="logout-btn">تسجيل الخروج</button>
        </div>
    </header>
);

const ProductSection: React.FC<{
    section: Section;
    products: Product[];
    isAdmin: boolean;
    onEdit: (product: Product) => void;
    onDelete: (id: string) => void;
    onAddToCart: (product: Product, unit: 'carton' | 'half' | 'pack') => void;
}> = ({ section, products, isAdmin, onEdit, onDelete, onAddToCart }) => (
    <section className="product-section">
        <h2>{section}</h2>
        <div className="product-grid">
            {products.map(p => <ProductCard key={p.id} product={p} isAdmin={isAdmin} onEdit={onEdit} onDelete={onDelete} onAddToCart={onAddToCart} />)}
        </div>
    </section>
);

const ProductCard: React.FC<{
    product: Product;
    isAdmin: boolean;
    onEdit: (product: Product) => void;
    onDelete: (id: string) => void;
    onAddToCart: (product: Product, unit: 'carton' | 'half' | 'pack') => void;
}> = ({ product, isAdmin, onEdit, onDelete, onAddToCart }) => (
    <div className="product-card">
        <img src={product.image} alt={product.name} />
        <div className="product-content">
            <h3>{product.name}</h3>
            <div className="product-prices">
                <p>سعر الكارتون: <span>{product.cartonPrice}</span></p>
                {product.allowHalfCarton && <p>سعر نصف كارتون: <span>{product.cartonPrice / 2}</span></p>}
                {product.packPrice && <p>سعر الباكيت: <span>{product.packPrice}</span></p>}
            </div>
        </div>
        <div className="product-actions">
            <button className="btn btn-primary btn-sm" onClick={() => onAddToCart(product, 'carton')}>أضف كارتون</button>
            {product.allowHalfCarton && <button className="btn btn-secondary btn-sm" onClick={() => onAddToCart(product, 'half')}>أضف نصف</button>}
            {product.packPrice && <button className="btn btn-success btn-sm" onClick={() => onAddToCart(product, 'pack')}>أضف باكيت</button>}
            {isAdmin && (
                <div className="product-admin-actions">
                    <button className="btn btn-secondary btn-sm" onClick={() => onEdit(product)}>تعديل</button>
                    <button className="btn btn-danger btn-sm" onClick={() => onDelete(product.id)}>حذف</button>
                </div>
            )}
        </div>
    </div>
);

const ShoppingCartModal = ({ isOpen, onClose, cart, total, onPlaceOrder, onUpdateQuantity, onRemoveItem }) => {
    if (!isOpen) return null;

    return (
         <div className="modal-overlay open" onClick={onClose}>
            <div className="modal-content" onClick={e => e.stopPropagation()}>
                <div className="cart">
                    <div className="modal-header">
                        <h2>سلة المشتريات</h2>
                         <button onClick={onClose} className="modal-close-btn">&times;</button>
                    </div>
                    {cart.length === 0 ? <p>سلتك فارغة.</p> : cart.map((item) => {
                        const itemKey = `${item.productId}-${item.unit}`;
                        return (
                            <div key={itemKey} className="cart-item">
                                <div className="cart-item-details">
                                   {item.productName} ({item.unit})
                                </div>
                                <div className="cart-controls">
                                    <div className="cart-quantity-controls">
                                        <button onClick={() => onUpdateQuantity(item.productId, item.unit, -1)}>-</button>
                                        <span>{item.quantity}</span>
                                        <button onClick={() => onUpdateQuantity(item.productId, item.unit, 1)}>+</button>
                                    </div>
                                     <div className="cart-item-price">
                                       {item.price * item.quantity}
                                    </div>
                                    <button className="cart-remove-btn" onClick={() => onRemoveItem(item.productId, item.unit)}>&times;</button>
                                </div>
                            </div>
                        )
                    })}
                    {cart.length > 0 && (
                        <div className="cart-summary">
                            <div className="cart-summary-content">
                                <h3>الإجمالي:</h3>
                                <h3>{total}</h3>
                            </div>
                            <button className="btn btn-primary" onClick={onPlaceOrder}>إتمام الشراء</button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

const AdminPanel = ({ isOpen, onClose, onMenuSelect }) => (
    <div className={`admin-panel ${isOpen ? 'open' : ''}`}>
        <button className="admin-panel-close" onClick={onClose}>&times;</button>
        <h3>أدوات التحكم</h3>
        <ul>
            <li><button onClick={() => onMenuSelect('product')}>إضافة منتج جديد</button></li>
            <li><button onClick={() => onMenuSelect('all_orders')}>عرض الطلبات عام</button></li>
            <li><button onClick={() => onMenuSelect('customers')}>كشف الزبائن</button></li>
            <li><button onClick={() => onMenuSelect('customer_sales')}>عرض مبيعات الزبائن</button></li>
            <li><button onClick={() => onMenuSelect('delegate_sales')}>عرض مبيعات المندوبين</button></li>
            <li><button onClick={() => onMenuSelect('delegate_manager')}>إدارة المندوبين</button></li>
        </ul>
    </div>
);

const ModalManager = (props) => {
    const renderModalContent = () => {
        switch (props.modal) {
            case 'product':
                return <ProductFormModal {...props} />;
            case 'all_orders':
                return <OrdersModal title="جميع الطلبات" orders={props.orders} onClose={props.onClose} />;
            case 'customers':
                return <CustomersModal customers={props.customers} onClose={props.onClose} />;
            case 'customer_sales':
                return <OrdersModal title="مبيعات الزبائن" orders={props.customerOrders} onClose={props.onClose} />;
            case 'delegate_sales':
                return <OrdersModal title="مبيعات المندوبين" orders={props.delegateOrders} onClose={props.onClose} />;
            case 'delegate_manager':
                return <DelegateManagerModal delegates={props.delegates} setDelegates={props.setDelegates} onClose={props.onClose} />;
            default:
                return null;
        }
    };

    if (!props.modal) return null;

    return (
        <div className="modal-overlay open" onClick={props.onClose}>
            <div className="modal-content" onClick={e => e.stopPropagation()}>
                {renderModalContent()}
            </div>
        </div>
    );
};

// --- MODAL COMPONENTS ---

const ProductFormModal = ({ onClose, setProducts, products, editingProduct }) => {
    const [productData, setProductData] = useState({
        id: editingProduct?.id || generateId(),
        name: editingProduct?.name || '',
        cartonPrice: editingProduct?.cartonPrice || 0,
        section: editingProduct?.section || 'العروضات',
        image: editingProduct?.image || '',
        allowHalfCarton: editingProduct?.allowHalfCarton || false,
        packPrice: editingProduct?.packPrice || undefined,
    });
    const [showPackPrice, setShowPackPrice] = useState(!!editingProduct?.packPrice);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setProductData(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
    };

    const handleImageUpload = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setProductData(prev => ({ ...prev, image: reader.result as string }));
            };
            reader.readAsDataURL(file);
        }
    };
    
    const handleSubmit = (e) => {
        e.preventDefault();
        const finalProductData = {
            ...productData,
            cartonPrice: parseFloat(productData.cartonPrice),
            packPrice: showPackPrice ? parseFloat(productData.packPrice) : undefined,
        };

        if (editingProduct) {
            setProducts(products.map(p => p.id === editingProduct.id ? finalProductData : p));
        } else {
            setProducts([...products, finalProductData]);
        }
        onClose();
    };

    return (
        <>
            <div className="modal-header">
                <h2>{editingProduct ? 'تعديل منتج' : 'إضافة منتج جديد'}</h2>
                <button onClick={onClose} className="modal-close-btn">&times;</button>
            </div>
            <form onSubmit={handleSubmit}>
                <div className="form-group">
                    <label>اسم المنتج</label>
                    <input type="text" name="name" value={productData.name} onChange={handleChange} required />
                </div>
                <div className="form-group">
                    <label>سعر الكارتون</label>
                    <input type="number" name="cartonPrice" value={productData.cartonPrice} onChange={handleChange} required />
                </div>
                <div className="form-group">
                    <label>القسم</label>
                    <select name="section" value={productData.section} onChange={handleChange}>
                        {SECTIONS.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                </div>
                <div className="form-group">
                    <label>صورة المنتج</label>
                    <input type="file" accept="image/*" onChange={handleImageUpload} />
                    {productData.image && <img src={productData.image} alt="preview" style={{ width: '100px', marginTop: '10px', borderRadius: '8px' }} />}
                </div>
                <div className="form-group checkbox-group">
                     <input type="checkbox" id="allowHalfCarton" name="allowHalfCarton" checked={productData.allowHalfCarton} onChange={handleChange} />
                    <label htmlFor="allowHalfCarton">تفعيل البيع بنصف كارتون</label>
                </div>
                <div className="form-group checkbox-group">
                     <input type="checkbox" id="allowPackPrice" checked={showPackPrice} onChange={(e) => setShowPackPrice(e.target.checked)} />
                    <label htmlFor="allowPackPrice">تفعيل البيع بالباكيت</label>
                </div>
                {showPackPrice && (
                    <div className="form-group">
                        <label>سعر الباكيت</label>
                        <input type="number" name="packPrice" value={productData.packPrice || ''} onChange={handleChange} required />
                    </div>
                )}
                <button type="submit" className="btn btn-primary">{editingProduct ? 'حفظ التعديلات' : 'إضافة المنتج'}</button>
            </form>
        </>
    );
};

const OrdersModal = ({ title, orders, onClose }) => (
    <>
        <div className="modal-header">
            <h2>{title}</h2>
            <button onClick={onClose} className="modal-close-btn">&times;</button>
        </div>
        <div className="table-container">
            <table>
                <thead>
                    <tr>
                        <th>رقم الطلب</th>
                        <th>المستخدم</th>
                        <th>النوع</th>
                        <th>الإجمالي</th>
                        <th>التاريخ</th>
                        <th>التفاصيل</th>
                    </tr>
                </thead>
                <tbody>
                    {orders.map(order => (
                        <tr key={order.id}>
                            <td>{order.id.substring(0, 8)}</td>
                            <td>{order.user.name}</td>
                            <td>{order.user.type === 'customer' ? 'زبون' : 'مندوب'}</td>
                            <td>{order.total}</td>
                            <td>{order.timestamp}</td>
                            <td>{order.items.map(i => `${i.productName} (${i.quantity} ${i.unit})`).join(', ')}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    </>
);

const CustomersModal = ({ customers, onClose }) => (
     <>
        <div className="modal-header">
            <h2>كشف الزبائن</h2>
            <button onClick={onClose} className="modal-close-btn">&times;</button>
        </div>
        <div className="table-container">
            <table>
                <thead>
                    <tr>
                        <th>اسم الماركت</th>
                        <th>العنوان</th>
                        <th>رقم الهاتف</th>
                    </tr>
                </thead>
                <tbody>
                    {customers.map(customer => (
                        <tr key={customer.phone}>
                            <td>{customer.marketName}</td>
                            <td>{customer.address}</td>
                            <td>{customer.phone}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    </>
);

const DelegateManagerModal = ({ delegates, setDelegates, onClose }) => {
    const [newDelegate, setNewDelegate] = useState({ username: '', password: '' });

    const handleAddDelegate = (e) => {
        e.preventDefault();
        if (newDelegate.username && newDelegate.password) {
            if (delegates.some(d => d.username === newDelegate.username)) {
                alert('اسم المستخدم هذا موجود بالفعل.');
                return;
            }
            setDelegates([...delegates, newDelegate]);
            setNewDelegate({ username: '', password: '' });
        }
    };

    const handleDeleteDelegate = (username) => {
        setDelegates(delegates.filter(d => d.username !== username));
    };
    
    return (
         <>
            <div className="modal-header">
                <h2>إدارة المندوبين</h2>
                <button onClick={onClose} className="modal-close-btn">&times;</button>
            </div>
            
            <h3>إنشاء حساب مندوب جديد</h3>
            <form onSubmit={handleAddDelegate}>
                <div className="form-group">
                    <label>اسم المستخدم (بالانكليزي)</label>
                    <input type="text" value={newDelegate.username} onChange={(e) => setNewDelegate({...newDelegate, username: e.target.value})} required/>
                </div>
                <div className="form-group">
                    <label>الرمز السري</label>
                    <input type="password" value={newDelegate.password} onChange={(e) => setNewDelegate({...newDelegate, password: e.target.value})} required/>
                </div>
                <button type="submit" className="btn btn-primary">إنشاء حساب</button>
            </form>
            
            <h3 style={{marginTop: '30px'}}>قائمة المندوبين</h3>
             <div className="table-container">
                <table>
                    <thead>
                        <tr>
                            <th>اسم المستخدم</th>
                            <th>إجراء</th>
                        </tr>
                    </thead>
                    <tbody>
                        {delegates.map(d => (
                            <tr key={d.username}>
                                <td>{d.username}</td>
                                <td><button className="btn btn-danger btn-sm" onClick={() => handleDeleteDelegate(d.username)}>حذف</button></td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </>
    );
};

const root = createRoot(document.getElementById('root'));
root.render(<App />);