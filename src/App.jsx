import React, { useState, useEffect, useRef } from 'react';
import { DEFAULT_PRODUCTS } from './data/productsData';

export default function App() {

  const [products, setProducts] = useState(() => {
    const saved = localStorage.getItem('luxenoir_products');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        // Reset if using old cache with empty image placeholders
        const needsImageRefresh = parsed.length > 0 && parsed.some(p => p.id === 'prod-1' && p.image === "");
        if (!needsImageRefresh) return parsed;
      } catch (e) {
        console.error("Failed to parse products:", e);
      }
    }
    localStorage.setItem('luxenoir_products', JSON.stringify(DEFAULT_PRODUCTS));
    return DEFAULT_PRODUCTS;
  });

  const [cart, setCart] = useState(() => {
    const saved = localStorage.getItem('luxenoir_cart');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error("Failed to parse cart:", e);
      }
    }
    return [];
  });

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState('all');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('hero');
  const [isHeroMuted, setIsHeroMuted] = useState(true);
  const [isCampaignMuted, setIsCampaignMuted] = useState(true);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(() => {
    return sessionStorage.getItem('luxenoir_admin_logged') === 'true';
  });
  const [adminUsername, setAdminUsername] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [adminError, setAdminError] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formTitle, setFormTitle] = useState('Add New Product');
  const [editProductId, setEditProductId] = useState('');
  const [formFields, setFormFields] = useState({
    name: '',
    category: '',
    manufacturer: '',
    price: '',
    discount: '0',
    weight: '',
    stock: '50',
    rating: '4.5',
    description: '',
    ingredients: '',
    sizes: '',
    image: ''
  });

  const [newsletterEmail, setNewsletterEmail] = useState('');

  const heroVideoRef = useRef(null);
  const campaignVideoRef = useRef(null);

  useEffect(() => {
    localStorage.setItem('luxenoir_products', JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem('luxenoir_cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    if (selectedProduct || isCartOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [selectedProduct, isCartOpen]);

  const addToCart = (product) => {
    setCart(prevCart => {
      const existingIndex = prevCart.findIndex(item => item.id === product.id);
      if (existingIndex > -1) {
        const updated = [...prevCart];
        updated[existingIndex] = {
          ...updated[existingIndex],
          quantity: updated[existingIndex].quantity + 1
        };
        return updated;
      } else {
        return [...prevCart, { ...product, quantity: 1 }];
      }
    });
  };

  const updateCartQuantity = (productId, delta) => {
    setCart(prevCart => {
      return prevCart.map(item => {
        if (item.id === productId) {
          const newQty = item.quantity + delta;
          return newQty > 0 ? { ...item, quantity: newQty } : null;
        }
        return item;
      }).filter(Boolean);
    });
  };

  const removeFromCart = (productId) => {
    setCart(prevCart => prevCart.filter(item => item.id !== productId));
  };

  const totalCartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const cartSubtotal = cart.reduce((sum, item) => {
    const finalPrice = item.discount > 0
      ? Math.round(item.price * (1 - item.discount / 100))
      : item.price;
    return sum + (finalPrice * item.quantity);
  }, 0);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);

      const sections = ['hero', 'editorial', 'sale', 'products', 'footer'];
      const scrollPosition = window.scrollY + 120; 

      for (const sectionId of sections) {
        const element = document.getElementById(sectionId);
        if (element) {
          const sectionTop = element.offsetTop;
          const sectionHeight = element.offsetHeight;
          if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
            setActiveSection(sectionId);
            break;
          }
        }
      }
    };

    window.addEventListener('scroll', handleScroll);
    handleScroll(); 

    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const revealItems = document.querySelectorAll('.reveal-item');
    if (revealItems.length === 0) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('active');
          observer.unobserve(entry.target);
        }
      });
    }, {
      root: null,
      rootMargin: '0px',
      threshold: 0.15
    });

    revealItems.forEach((item) => observer.observe(item));

    return () => observer.disconnect();
  }, [products, activeCategory]); // Re-observe when active view changes

  useEffect(() => {
    if (heroVideoRef.current) {
      heroVideoRef.current.muted = isHeroMuted;
    }
  }, [isHeroMuted]);

  useEffect(() => {
    if (campaignVideoRef.current) {
      campaignVideoRef.current.muted = isCampaignMuted;
    }
  }, [isCampaignMuted]);

  const handleNewsletterSubmit = (e) => {
    e.preventDefault();
    if (newsletterEmail.trim() !== '') {
      alert(`✦ Welcome to LUXE NOIR. Subscribed successfully with: ${newsletterEmail}`);
      setNewsletterEmail('');
    }
  };

  const handleAdminLoginSubmit = (e) => {
    e.preventDefault();
    if (adminUsername === 'admin' && adminPassword === 'luxenoir2026') {
      sessionStorage.setItem('luxenoir_admin_logged', 'true');
      setIsAdminLoggedIn(true);
      setAdminError('');
      setAdminUsername('');
      setAdminPassword('');
    } else {
      setAdminError('Invalid username or password.');
    }
  };

  const handleAdminLogout = () => {
    sessionStorage.removeItem('luxenoir_admin_logged');
    setIsAdminLoggedIn(false);
  };

  const handleOpenAddForm = () => {
    setFormTitle('Add New Product');
    setEditProductId('');
    setFormFields({
      name: '',
      category: 'makeup',
      manufacturer: '',
      price: '',
      discount: '0',
      weight: '',
      stock: '50',
      rating: '4.5',
      description: '',
      ingredients: '',
      sizes: '',
      image: ''
    });
    setIsFormOpen(true);
  };

  const handleOpenEditForm = (product) => {
    setFormTitle(`Edit Product: ${product.name}`);
    setEditProductId(product.id);
    setFormFields({
      name: product.name,
      category: product.category,
      manufacturer: product.manufacturer,
      price: product.price.toString(),
      discount: product.discount.toString(),
      weight: product.weight || '',
      stock: product.stock.toString(),
      rating: product.rating.toString(),
      description: product.description || '',
      ingredients: product.ingredients || '',
      sizes: (product.sizes || []).join(', '),
      image: product.image || ''
    });
    setIsFormOpen(true);
  };

  const handleFormChange = (e) => {
    const { id, value } = e.target;
    const fieldName = id.replace('product-', '').replace('edit-', '');
    setFormFields(prev => ({
      ...prev,
      [fieldName]: value
    }));
  };

  const handleSaveProduct = (e) => {
    e.preventDefault();
    const sizesArray = formFields.sizes
      ? formFields.sizes.split(',').map(s => s.trim()).filter(s => s !== '')
      : [];

    const productData = {
      id: editProductId || 'prod-' + Date.now(),
      name: formFields.name,
      category: formFields.category,
      manufacturer: formFields.manufacturer,
      price: parseInt(formFields.price) || 0,
      discount: parseInt(formFields.discount) || 0,
      weight: formFields.weight,
      stock: parseInt(formFields.stock) || 0,
      rating: parseFloat(formFields.rating) || 4.5,
      description: formFields.description,
      ingredients: formFields.ingredients,
      sizes: sizesArray,
      image: formFields.image
    };

    if (editProductId) {
      setProducts(prev => prev.map(p => p.id === editProductId ? productData : p));
    } else {
      setProducts(prev => [...prev, productData]);
    }

    resetForm();
  };

  const resetForm = () => {
    setIsFormOpen(false);
    setEditProductId('');
    setFormFields({
      name: '',
      category: 'makeup',
      manufacturer: '',
      price: '',
      discount: '0',
      weight: '',
      stock: '50',
      rating: '4.5',
      description: '',
      ingredients: '',
      sizes: '',
      image: ''
    });
  };

  const handleDeleteProduct = (productId) => {
    if (!confirm('Are you sure you want to delete this product?')) return;
    setProducts(prev => prev.filter(p => p.id !== productId));
  };

  const getImageSource = (product) => {
    if (product.image && product.image.trim() !== '') {
      return product.image;
    }

    let svgPath = '';
    const bgColor = '#1A1412';
    const strokeColor = '#D6B98C';

    if (product.category === 'lips') {
      svgPath = `<path d="M40 70h20v15H40zM45 40h10v30H45zM45 40l5-15h5v15" fill="none" stroke="${strokeColor}" stroke-width="2"/>`;
    } else if (product.category === 'skincare') {
      svgPath = `<path d="M35 50h30v30H35zM32 42h36v8H32z" fill="none" stroke="${strokeColor}" stroke-width="2"/>`;
    } else if (product.category === 'fragrance') {
      svgPath = `<path d="M35 45h30v35H35zM45 35h10v10H45zM48 25h4v10h-4z" fill="none" stroke="${strokeColor}" stroke-width="2"/>`;
    } else if (product.category === 'makeup') {
      svgPath = `<circle cx="50" cy="50" r="25" fill="none" stroke="${strokeColor}" stroke-width="2"/><circle cx="50" cy="50" r="15" fill="none" stroke="${strokeColor}" stroke-dasharray="4 2"/>`;
    } else {
      svgPath = `<path d="M38 48h24v32H38zM46 32h8v16h-8zM48 24h4v8h-4z" fill="none" stroke="${strokeColor}" stroke-width="2"/>`;
    }

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100" style="background:${bgColor};"><g transform="translate(0, 0)">${svgPath}</g></svg>`;
    return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
  };

  const renderStars = (rating) => {
    const stars = [];
    const wholeStars = Math.floor(rating);
    for (let i = 1; i <= 5; i++) {
      if (i <= wholeStars) {
        stars.push(<span key={i} className="star-filled">★</span>);
      } else {
        stars.push(<span key={i} className="star-empty">☆</span>);
      }
    }
    return stars;
  };

  const smoothScrollTo = (e, targetId) => {
    e.preventDefault();
    setIsMobileMenuOpen(false);
    const targetElement = document.getElementById(targetId);
    if (targetElement) {
      const navHeight = document.getElementById('navbar')?.offsetHeight || 80;
      const targetPosition = targetElement.getBoundingClientRect().top + window.pageYOffset - navHeight;
      window.scrollTo({
        top: targetPosition,
        behavior: 'smooth'
      });
    }
  };

  const filteredProducts = products.filter(
    p => activeCategory === 'all' || p.category === activeCategory
  );
  const saleProducts = products.filter(p => p.discount > 0).slice(0, 3);

  return (
    <>
      {/* NAVBAR */}
      <nav id="navbar" className={`navbar ${isScrolled ? 'scrolled' : ''}`}>
        <a href="#hero" className="navbar-brand" onClick={(e) => smoothScrollTo(e, 'hero')}>LUXE NOIR</a>
        <div className="navbar-links" id="navbar-links">
          {['hero', 'editorial', 'sale', 'products'].map(section => (
            <a
              key={section}
              href={`#${section}`}
              className={`nav-link ${activeSection === section ? 'active' : ''}`}
              onClick={(e) => smoothScrollTo(e, section)}
            >
              {section === 'products' ? 'Collections' : section.charAt(0).toUpperCase() + section.slice(1)}
            </a>
          ))}
        </div>
        <div className="navbar-right">
          <button
            id="cart-btn"
            className="cart-nav-btn"
            aria-label="View Cart"
            onClick={() => setIsCartOpen(true)}
          >
            <svg className="cart-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4H6z" />
              <line x1="3" y1="6" x2="21" y2="6" />
              <path d="M16 10a4 4 0 01-8 0" />
            </svg>
            {totalCartCount > 0 && (
              <span className="cart-count-badge">{totalCartCount}</span>
            )}
          </button>
          <button id="admin-btn" className="admin-btn" onClick={() => setIsAdminOpen(true)}>Admin Panel</button>
          <button
            id="navbar-toggle"
            className={`navbar-toggle ${isMobileMenuOpen ? 'open' : ''}`}
            aria-label="Toggle navigation menu"
            onClick={() => setIsMobileMenuOpen(prev => !prev)}
          >
            <span className="toggle-bar"></span>
            <span className="toggle-bar"></span>
            <span className="toggle-bar"></span>
          </button>
        </div>
      </nav>

      {/* MOBILE NAVIGATION MENU */}
      <div id="mobile-menu" className={`mobile-menu ${isMobileMenuOpen ? 'open' : ''}`}>
        {['hero', 'editorial', 'sale', 'products'].map(section => (
          <a
            key={section}
            href={`#${section}`}
            className="mobile-link"
            onClick={(e) => smoothScrollTo(e, section)}
          >
            {section === 'products' ? 'Collections' : section.charAt(0).toUpperCase() + section.slice(1)}
          </a>
        ))}
        <button
          id="mobile-cart-btn"
          className="admin-btn mobile"
          style={{ marginBottom: '0.5rem' }}
          onClick={() => {
            setIsMobileMenuOpen(false);
            setIsCartOpen(true);
          }}
        >
          Cart ({totalCartCount})
        </button>
        <button
          id="mobile-admin-btn"
          className="admin-btn mobile"
          onClick={() => {
            setIsMobileMenuOpen(false);
            setIsAdminOpen(true);
          }}
        >
          Admin Panel
        </button>
      </div>

      {/* HERO SECTION */}
      <section id="hero" className="hero-section">
        <div className="hero-bg">
          <video className="hero-video" ref={heroVideoRef} autoPlay loop muted playsInline id="hero-video">
            <source src="heroscreen.mp4" type="video/mp4" />
          </video>
          <div className="hero-video-overlay"></div>
          <div className="hero-gradient-1"></div>
          <div className="hero-gradient-2"></div>
          <div className="hero-gradient-3"></div>
          <div className="hero-smoke"></div>
          <div className="hero-vignette"></div>
        </div>

        <div className="hero-content">
          <div className="hero-tagline">
            <span className="hero-line line-1">BEAUTY</span>
            <span className="hero-line line-2">IS OUR</span>
            <span className="hero-line line-3">OBSESSION</span>
          </div>
          <p className="hero-subtitle">Where Elegance Meets Artistry</p>
          <a href="#products" className="hero-cta" id="hero-cta" onClick={(e) => smoothScrollTo(e, 'products')}>
            <span className="cta-text">Explore Collection</span>
            <span className="cta-shimmer"></span>
            <svg className="cta-arrow" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 12h14M12 5l7 7-7 7" />
            </svg>
          </a>
        </div>

        <button
          id="hero-audio-toggle"
          className="hero-audio-btn"
          aria-label="Toggle Sound"
          onClick={() => setIsHeroMuted(prev => !prev)}
        >
          <svg className={isHeroMuted ? "audio-icon-muted" : ""} width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M11 5L6 9H2v6h4l5 4V5z" />
            {isHeroMuted && <path className="audio-mute-lines" id="audio-mute-lines" d="M23 9l-6 6M17 9l6 6" />}
          </svg>
        </button>

        <div className="hero-scroll-indicator">
          <div className="scroll-line"></div>
          <span className="scroll-text">SCROLL</span>
        </div>
      </section>

      {/* THREE IMAGE EDITORIAL SECTION */}
      <section id="editorial" className="editorial-section">
        <div className="editorial-container">
          <div className="editorial-grid">
            {/* Panel 1 */}
            <div className="editorial-panel reveal-item" data-index="0">
              <div className="editorial-img-wrapper">
                <img src="assets/images/ritika.jpeg" alt="Define Your Beauty — LUXE NOIR Editorial Campaign" className="editorial-img" loading="lazy" />
              </div>
              <div className="editorial-overlay">
                <h2 className="editorial-title">DEFINE<br />YOUR<br />BEAUTY</h2>
                <div className="editorial-accent-line"></div>
              </div>
              <div className="editorial-gloss-bubble bubble-1"></div>
              <div className="editorial-gloss-bubble bubble-2"></div>
            </div>

            {/* Panel 2 */}
            <div className="editorial-panel reveal-item" data-index="1">
              <div className="editorial-img-wrapper">
                <img src="assets/images/editorial-2.png" alt="Shades For Every Soul — LUXE NOIR Editorial Campaign" className="editorial-img" loading="lazy" />
              </div>
              <div className="editorial-overlay">
                <h2 className="editorial-title">SHADES<br />FOR EVERY<br />SOUL</h2>
                <div className="editorial-accent-line"></div>
              </div>
              <div className="editorial-gloss-bubble bubble-1"></div>
              <div className="editorial-gloss-bubble bubble-2"></div>
            </div>

            {/* Panel 3 */}
            <div className="editorial-panel reveal-item" data-index="2">
              <div className="editorial-img-wrapper">
                <img src="assets/images/amberlaal.jpeg" alt="Embrace The Glow — LUXE NOIR Editorial Campaign" className="editorial-img" loading="lazy" />
              </div>
              <div className="editorial-overlay">
                <h2 className="editorial-title">EMBRACE<br />THE<br />GLOW</h2>
                <div className="editorial-accent-line"></div>
              </div>
              <div className="editorial-gloss-bubble bubble-1"></div>
              <div className="editorial-gloss-bubble bubble-2"></div>
            </div>
          </div>
        </div>
      </section>

      {/* CAMPAIGN VIDEO SECTION */}
      <section id="campaign" className="campaign-section reveal-item">
        <div className="campaign-container">
          <div className="campaign-video-wrapper">
            <video id="campaign-video" className="campaign-video" ref={campaignVideoRef} autoPlay loop muted playsInline>
              <source src="makeupvideo.mp4" type="video/mp4" />
            </video>
            <div className="campaign-overlay">
              <button
                id="campaign-audio-toggle"
                className="campaign-audio-btn"
                aria-label="Toggle Sound"
                onClick={() => setIsCampaignMuted(prev => !prev)}
              >
                <svg className="audio-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <path d="M11 5L6 9H2v6h4l5 4V5z" />
                  {isCampaignMuted && <path className="campaign-audio-mute-lines" id="campaign-audio-mute-lines" d="M23 9l-6 6M17 9l6 6" />}
                </svg>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* SALE SECTION */}
      <section id="sale" className="sale-section">
        <div className="sale-header reveal-item">
          <span className="sale-eyebrow">✦ EXCLUSIVE OFFER ✦</span>
          <h2 className="sale-title">40% OFF — SALE IS LIVE</h2>
          <div className="sale-divider">
            <span className="divider-diamond">◆</span>
          </div>
        </div>
        <div className="sale-banner-container">
          <img src="assets/images/sale.png" alt="Sale is Live — Exclusive Offer" className="sale-banner-img" />
        </div>
      </section>

      {/* PRODUCTS SECTION */}
      <section id="products" className="products-section">
        <div className="products-bg">
          <div className="products-bg-gradient"></div>
        </div>
        <div className="products-content">
          <div className="products-header reveal-item">
            <span className="products-eyebrow">CURATED LUXURY</span>
            <h2 className="products-title">OUR COLLECTIONS</h2>
            <div className="products-divider">
              <span className="divider-diamond">◆</span>
            </div>
          </div>

          {/* Category Filter */}
          <div className="category-filter" id="category-filter">
            {['all', 'makeup', 'skincare', 'lips', 'fragrance', 'hair', 'suncare'].map(cat => (
              <button
                key={cat}
                className={`category-btn ${activeCategory === cat ? 'active' : ''}`}
                data-category={cat}
                onClick={() => {
                  setActiveCategory(cat);
                  setSelectedProduct(null);
                }}
              >
                {cat === 'suncare' ? 'Sun Care' : cat.charAt(0).toUpperCase() + cat.slice(1)}
              </button>
            ))}
          </div>

          {/* Products Grid + Side Modal Wrapper */}
          <div className={`products-grid-wrapper ${selectedProduct ? 'modal-active' : ''}`}>
            <div className="products-grid" id="products-grid">
              {filteredProducts.map(prod => {
                const hasDiscount = prod.discount > 0;
                const displayPrice = hasDiscount
                  ? Math.round(prod.price * (1 - prod.discount / 100))
                  : prod.price;

                return (
                  <div
                    key={prod.id}
                    className={`product-card reveal-item ${hasDiscount ? 'has-discount' : ''}`}
                    data-id={prod.id}
                    data-category={prod.category}
                    onClick={() => setSelectedProduct(prod)}
                  >
                    <div className="product-img-box">
                      <img src={getImageSource(prod)} alt={prod.name} className="product-img" loading="lazy" />
                    </div>
                    <span className="product-info-cat">{prod.category}</span>
                    <h3 className="product-title">{prod.name}</h3>
                    <div className="product-bottom">
                      <span className="product-price">₹{displayPrice.toLocaleString('en-IN')}</span>
                      <span className="product-card-cta">View ✦</span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Side Modal for Product Details */}
            <div 
              className={`product-side-modal ${selectedProduct ? 'open' : ''}`} 
              id="product-side-modal"
              onClick={() => setSelectedProduct(null)}
            >
              <div className="side-modal-glass" onClick={(e) => e.stopPropagation()}>
                <button
                  className="side-modal-close"
                  id="side-modal-close"
                  aria-label="Close product details"
                  onClick={() => setSelectedProduct(null)}
                >
                  &times;
                </button>
                {selectedProduct && (
                  <div className="side-modal-body" id="side-modal-body">
                    <div className="modal-img-container">
                      <img src={getImageSource(selectedProduct)} alt={selectedProduct.name} className="modal-img" />
                    </div>
                    <div className="modal-header-section">
                      <span className="modal-manufacturer">{selectedProduct.manufacturer}</span>
                      <h3 className="modal-title">{selectedProduct.name}</h3>
                      <div className="modal-meta">
                        <span className="modal-weight">{selectedProduct.weight || 'Standard Size'}</span>
                        <span className="modal-rating">
                          {renderStars(selectedProduct.rating)}
                          <span> ({selectedProduct.rating})</span>
                        </span>
                      </div>
                    </div>

                    <div className="modal-price-row">
                      <span className="modal-price">
                        ₹{
                          Math.round(
                            selectedProduct.price * (1 - (selectedProduct.discount || 0) / 100)
                          ).toLocaleString('en-IN')
                        }
                      </span>
                      {selectedProduct.discount > 0 && (
                        <>
                          <span className="modal-original-price">₹{selectedProduct.price.toLocaleString('en-IN')}</span>
                          <span className="modal-discount-badge">-{selectedProduct.discount}% OFF</span>
                        </>
                      )}
                    </div>

                    <div className="modal-stock-status">
                      {selectedProduct.stock > 15 ? (
                        <><span className="status-indicator status-in-stock"></span> In Stock ({selectedProduct.stock})</>
                      ) : selectedProduct.stock > 0 ? (
                        <><span className="status-indicator status-low-stock"></span> Low Stock ({selectedProduct.stock} left)</>
                      ) : (
                        <><span className="status-indicator status-out-of-stock"></span> Out of Stock</>
                      )}
                    </div>

                    <div className="modal-divider"></div>

                    <h4 className="modal-section-title">The Description</h4>
                    <p className="modal-description">{selectedProduct.description || 'No description available for this luxury formula.'}</p>

                    <h4 className="modal-section-title">Ingredients</h4>
                    <p className="modal-ingredients">{selectedProduct.ingredients || 'Natural extracts, Aqua, Perfume.'}</p>

                    {selectedProduct.sizes && selectedProduct.sizes.length > 0 && (
                      <>
                        <h4 className="modal-section-title">Product Sizes</h4>
                        <table className="modal-sizes-table">
                          <thead>
                            <tr>
                              <th>Size Option</th>
                              <th>Availability</th>
                            </tr>
                          </thead>
                          <tbody>
                            {selectedProduct.sizes.map((sz, i) => (
                              <tr key={i}>
                                <td>{sz}</td>
                                <td>Available</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </>
                    )}

                    <button
                      className="modal-cta-btn"
                      id="modal-add-to-bag"
                      onClick={() => {
                        addToCart(selectedProduct);
                        alert(`✦ ${selectedProduct.name} has been added to your curated luxury collection.`);
                      }}
                    >
                      Add to Collection
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer id="footer" className="footer">
        <div className="footer-content">
          <div className="footer-top">
            <div className="footer-brand-section">
              <h3 className="footer-brand">LUXE NOIR</h3>
              <p className="footer-tagline">Where Elegance Meets Artistry</p>
            </div>

            <div className="footer-links-section">
              <div className="footer-col">
                <h4 className="footer-col-title">Explore</h4>
                <a href="#products" className="footer-link" onClick={(e) => smoothScrollTo(e, 'products')}>Collections</a>
                <a href="#sale" className="footer-link" onClick={(e) => smoothScrollTo(e, 'sale')}>Sale</a>
                <a href="#editorial" className="footer-link" onClick={(e) => smoothScrollTo(e, 'editorial')}>Editorial</a>
              </div>
              <div className="footer-col">
                <h4 className="footer-col-title">Company</h4>
                <a href="#" className="footer-link" onClick={(e) => e.preventDefault()}>About Us</a>
                <a href="#" className="footer-link" onClick={(e) => e.preventDefault()}>Contact</a>
                <a href="#" className="footer-link" onClick={(e) => e.preventDefault()}>Careers</a>
              </div>
              <div className="footer-col">
                <h4 className="footer-col-title">Support</h4>
                <a href="#" className="footer-link" onClick={(e) => e.preventDefault()}>FAQ</a>
                <a href="#" className="footer-link" onClick={(e) => e.preventDefault()}>Shipping</a>
                <a href="#" className="footer-link" onClick={(e) => e.preventDefault()}>Returns</a>
              </div>
            </div>

            <div className="footer-newsletter-section">
              <h4 className="footer-col-title">Newsletter</h4>
              <p className="footer-newsletter-text">Subscribe for exclusive offers and beauty insights.</p>
              <form className="newsletter-form" id="newsletter-form" onSubmit={handleNewsletterSubmit}>
                <input
                  type="email"
                  className="newsletter-input"
                  id="newsletter-email"
                  placeholder="Your email address"
                  required
                  aria-label="Email address"
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                />
                <button type="submit" className="newsletter-btn" aria-label="Subscribe to newsletter">→</button>
              </form>
            </div>
          </div>

          <div className="footer-divider"></div>

          <div className="footer-bottom">
            <p className="footer-copyright">&copy; 2026 LUXE NOIR. All rights reserved.</p>
            <div className="footer-social">
              <a href="#" className="social-link" aria-label="Instagram" onClick={(e) => e.preventDefault()}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="2" width="20" height="20" rx="5" /><circle cx="12" cy="12" r="5" /><circle cx="17.5" cy="6.5" r="1.5" fill="currentColor" /></svg>
              </a>
              <a href="#" className="social-link" aria-label="Twitter / X" onClick={(e) => e.preventDefault()}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M4 4l11.733 16h4.267l-11.733-16zM4 20l6.768-6.768M13.232 10.768L20 4" /></svg>
              </a>
              <a href="#" className="social-link" aria-label="Facebook" onClick={(e) => e.preventDefault()}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M18 2h-3a5 5 0 00-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 011-1h3z" /></svg>
              </a>
              <a href="#" className="social-link" aria-label="Pinterest" onClick={(e) => e.preventDefault()}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2C6.477 2 2 6.477 2 12c0 4.236 2.636 7.855 6.356 9.312-.087-.791-.167-2.005.035-2.868.181-.78 1.172-4.97 1.172-4.97s-.299-.598-.299-1.482c0-1.388.806-2.425 1.808-2.425.852 0 1.264.64 1.264 1.408 0 .858-.546 2.14-.828 3.33-.236.995.499 1.806 1.48 1.806 1.778 0 3.144-1.874 3.144-4.58 0-2.393-1.72-4.068-4.177-4.068-2.845 0-4.515 2.134-4.515 4.34 0 .859.331 1.781.745 2.282a.3.3 0 01.069.288l-.278 1.133c-.044.183-.145.222-.335.134-1.249-.581-2.03-2.407-2.03-3.874 0-3.154 2.292-6.052 6.608-6.052 3.469 0 6.165 2.472 6.165 5.776 0 3.447-2.173 6.22-5.19 6.22-1.013 0-1.965-.527-2.291-1.148l-.623 2.378c-.226.869-.835 1.958-1.244 2.621.937.29 1.931.446 2.962.446 5.523 0 10-4.477 10-10S17.523 2 12 2z" /></svg>
              </a>
            </div>
          </div>
        </div>
      </footer>

      {/* ADMIN PANEL OVERLAY */}
      <div className={`admin-overlay ${isAdminOpen ? 'open' : ''}`} id="admin-overlay">
        {!isAdminLoggedIn ? (
          /* Login Screen */
          <div className="admin-login" id="admin-login">
            <div class="admin-login-card">
              <button className="admin-close-btn" id="admin-close-login" onClick={() => setIsAdminOpen(false)}>&times;</button>
              <div className="admin-login-brand">LUXE NOIR</div>
              <h2 className="admin-login-title">ADMIN ACCESS</h2>
              <p className="admin-login-subtitle">Enter your credentials to continue</p>
              <form id="admin-login-form" className="admin-form" onSubmit={handleAdminLoginSubmit}>
                <div className="admin-field">
                  <label htmlFor="admin-username">Username</label>
                  <input
                    type="text"
                    id="admin-username"
                    placeholder="Enter username"
                    autoComplete="username"
                    required
                    value={adminUsername}
                    onChange={(e) => setAdminUsername(e.target.value)}
                  />
                </div>
                <div className="admin-field">
                  <label htmlFor="admin-password">Password</label>
                  <input
                    type="password"
                    id="admin-password"
                    placeholder="Enter password"
                    autoComplete="current-password"
                    required
                    value={adminPassword}
                    onChange={(e) => setAdminPassword(e.target.value)}
                  />
                </div>
                {adminError && <p className="admin-error" id="admin-error">{adminError}</p>}
                <button type="submit" class="admin-submit-btn">Sign In</button>
              </form>
            </div>
          </div>
        ) : (
          /* Admin Dashboard */
          <div className="admin-dashboard" id="admin-dashboard" style={{ display: 'block' }}>
            <div className="admin-dashboard-inner">
              <div className="admin-dash-header">
                <h2 className="admin-dash-title">LUXE NOIR<span className="dash-separator">—</span>Admin Dashboard</h2>
                <div className="admin-dash-actions">
                  <button id="admin-add-product-btn" className="admin-action-btn primary" onClick={handleOpenAddForm}>
                    <span>+ Add Product</span>
                  </button>
                  <button id="admin-logout-btn" className="admin-action-btn secondary" onClick={handleAdminLogout}>Logout</button>
                  <button className="admin-close-btn" id="admin-close-dash" onClick={() => setIsAdminOpen(false)}>&times;</button>
                </div>
              </div>

              {/* Add/Edit Product Form */}
              {isFormOpen && (
                <div className="admin-product-form-wrapper" id="admin-product-form-wrapper" style={{ display: 'block' }}>
                  <form id="admin-product-form" className="admin-product-form" onSubmit={handleSaveProduct}>
                    <h3 className="admin-form-title" id="admin-form-title">{formTitle}</h3>
                    <div className="admin-form-grid">
                      <div className="admin-field">
                        <label htmlFor="product-name">Product Name *</label>
                        <input type="text" id="product-name" required value={formFields.name} onChange={handleFormChange} />
                      </div>
                      <div className="admin-field">
                        <label htmlFor="product-category">Category *</label>
                        <select id="product-category" required value={formFields.category} onChange={handleFormChange}>
                          <option value="makeup">Makeup</option>
                          <option value="skincare">Skincare</option>
                          <option value="lips">Lips</option>
                          <option value="fragrance">Fragrance</option>
                          <option value="hair">Hair</option>
                          <option value="suncare">Sun Care</option>
                        </select>
                      </div>
                      <div className="admin-field">
                        <label htmlFor="product-manufacturer">Manufacturer *</label>
                        <input type="text" id="product-manufacturer" required value={formFields.manufacturer} onChange={handleFormChange} />
                      </div>
                      <div className="admin-field">
                        <label htmlFor="product-price">Price (₹) *</label>
                        <input type="number" id="product-price" step="1" min="1" required value={formFields.price} onChange={handleFormChange} />
                      </div>
                      <div className="admin-field">
                        <label htmlFor="product-discount">Discount (%)</label>
                        <input type="number" id="product-discount" min="0" max="100" value={formFields.discount} onChange={handleFormChange} />
                      </div>
                      <div className="admin-field">
                        <label htmlFor="product-weight">Weight / Volume</label>
                        <input type="text" id="product-weight" placeholder="e.g. 50ml, 30g" value={formFields.weight} onChange={handleFormChange} />
                      </div>
                      <div className="admin-field">
                        <label htmlFor="product-stock">Stock</label>
                        <input type="number" id="product-stock" min="0" value={formFields.stock} onChange={handleFormChange} />
                      </div>
                      <div className="admin-field">
                        <label htmlFor="product-rating">Rating (1–5)</label>
                        <input type="number" id="product-rating" min="1" max="5" step="0.1" value={formFields.rating} onChange={handleFormChange} />
                      </div>
                      <div className="admin-field full-width">
                        <label htmlFor="product-description">Description</label>
                        <textarea id="product-description" rows="3" placeholder="Product description..." value={formFields.description} onChange={handleFormChange}></textarea>
                      </div>
                      <div className="admin-field full-width">
                        <label htmlFor="product-ingredients">Ingredients</label>
                        <textarea id="product-ingredients" rows="2" placeholder="Comma separated ingredients..." value={formFields.ingredients} onChange={handleFormChange}></textarea>
                      </div>
                      <div className="admin-field full-width">
                        <label htmlFor="product-sizes">Sizes (comma separated)</label>
                        <input type="text" id="product-sizes" placeholder="e.g. 15ml, 30ml, 50ml" value={formFields.sizes} onChange={handleFormChange} />
                      </div>
                      <div className="admin-field full-width">
                        <label htmlFor="product-image">Image URL (optional)</label>
                        <input type="text" id="product-image" placeholder="https://..." value={formFields.image} onChange={handleFormChange} />
                      </div>
                    </div>
                    <div className="admin-form-actions">
                      <button type="submit" className="admin-submit-btn">Save Product</button>
                      <button type="button" id="admin-form-cancel-btn" className="admin-action-btn secondary" onClick={resetForm}>Cancel</button>
                    </div>
                  </form>
                </div>
              )}

              {/* Products Table */}
              <div className="admin-table-wrapper">
                <table className="admin-table" id="admin-table">
                  <thead>
                    <tr>
                      <th>Product</th>
                      <th>Category</th>
                      <th>Price (₹)</th>
                      <th>Discount</th>
                      <th>Stock</th>
                      <th>Rating</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody id="admin-table-body">
                    {products.map(prod => (
                      <tr key={prod.id}>
                        <td style={{ fontWeight: 500, color: 'var(--color-cream-ivory)' }}>{prod.name}</td>
                        <td style={{ textTransform: 'uppercase', fontSize: '0.75rem' }}>{prod.category}</td>
                        <td>₹{prod.price.toLocaleString('en-IN')}</td>
                        <td>{prod.discount}%</td>
                        <td>{prod.stock}</td>
                        <td>★ {prod.rating}</td>
                        <td>
                          <button className="admin-row-btn edit" onClick={() => handleOpenEditForm(prod)}>Edit</button>
                          <button className="admin-row-btn delete" onClick={() => handleDeleteProduct(prod.id)}>Delete</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* CART SIDE DRAWER MODAL */}
      <div className={`cart-side-modal ${isCartOpen ? 'open' : ''}`} id="cart-side-modal" onClick={() => setIsCartOpen(false)}>
        <div className="cart-modal-glass" onClick={(e) => e.stopPropagation()}>
          <div className="cart-header">
            <div className="cart-title-box">
              <h3 className="cart-title">YOUR SELECTIONS</h3>
              <span className="cart-subtitle">{totalCartCount} {totalCartCount === 1 ? 'ITEM' : 'ITEMS'}</span>
            </div>
            <button
              className="side-modal-close"
              id="cart-modal-close"
              aria-label="Close cart"
              onClick={() => setIsCartOpen(false)}
            >
              &times;
            </button>
          </div>

          <div className="cart-body">
            {cart.length === 0 ? (
              <div className="cart-empty-state">
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="var(--color-mocha-beige)" strokeWidth="1" opacity="0.6">
                  <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4H6z" />
                  <line x1="3" y1="6" x2="21" y2="6" />
                  <path d="M16 10a4 4 0 01-8 0" />
                </svg>
                <p className="cart-empty-title">Your curated collection is empty</p>
                <p className="cart-empty-text">Explore our timeless products and add your desired items.</p>
                <button
                  className="modal-cta-btn cart-explore-btn"
                  onClick={(e) => {
                    setIsCartOpen(false);
                    smoothScrollTo(e, 'products');
                  }}
                >
                  Explore Collection
                </button>
              </div>
            ) : (
              <>
                <div className="cart-items-list">
                  {cart.map(item => {
                    const finalUnitPrice = item.discount > 0
                      ? Math.round(item.price * (1 - item.discount / 100))
                      : item.price;
                    const itemTotal = finalUnitPrice * item.quantity;

                    return (
                      <div key={item.id} className="cart-item-row">
                        <div className="cart-item-img-wrap">
                          <img src={getImageSource(item)} alt={item.name} className="cart-item-img" />
                        </div>
                        <div className="cart-item-details">
                          <div className="cart-item-header">
                            <span className="cart-item-cat">{item.category}</span>
                            <button
                              className="cart-item-remove"
                              title="Remove item"
                              onClick={() => removeFromCart(item.id)}
                            >
                              &times;
                            </button>
                          </div>
                          <h4 className="cart-item-title">{item.name}</h4>
                          <div className="cart-item-price-row">
                            <span className="cart-item-unit-price">₹{finalUnitPrice.toLocaleString('en-IN')}</span>
                            {item.discount > 0 && (
                              <span className="cart-item-orig-price">₹{item.price.toLocaleString('en-IN')}</span>
                            )}
                          </div>
                          <div className="cart-item-actions">
                            <div className="cart-qty-control">
                              <button
                                className="cart-qty-btn"
                                aria-label="Decrease quantity"
                                onClick={() => updateCartQuantity(item.id, -1)}
                              >
                                –
                              </button>
                              <span className="cart-qty-val">{item.quantity}</span>
                              <button
                                className="cart-qty-btn"
                                aria-label="Increase quantity"
                                onClick={() => updateCartQuantity(item.id, 1)}
                              >
                                +
                              </button>
                            </div>
                            <span className="cart-item-total">₹{itemTotal.toLocaleString('en-IN')}</span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="cart-summary-footer">
                  <div className="cart-summary-line">
                    <span>Subtotal</span>
                    <span>₹{cartSubtotal.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="cart-summary-line shipping">
                    <span>Shipping</span>
                    <span className="free-shipping">Complimentary</span>
                  </div>
                  <div className="cart-summary-divider"></div>
                  <div className="cart-summary-line total">
                    <span>Total</span>
                    <span>₹{cartSubtotal.toLocaleString('en-IN')}</span>
                  </div>
                  <button
                    className="modal-cta-btn cart-checkout-btn"
                    onClick={() => {
                      alert(`✦ Thank you for choosing LUXE NOIR. Your order total of ₹${cartSubtotal.toLocaleString('en-IN')} has been placed successfully.`);
                      setCart([]);
                      setIsCartOpen(false);
                    }}
                  >
                    Proceed to Checkout ✦
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
