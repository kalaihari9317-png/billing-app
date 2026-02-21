import { useState, useEffect } from "react";

const TABS = ["பில்", "கடை பொருட்கள்", "வாடிக்கையாளர்", "வரலாறு"];

const initialProducts = [
  { id: 1, name: "அரிசி (1kg)", price: 60, stock: 100, unit: "kg" },
  { id: 2, name: "சர்க்கரை (1kg)", price: 45, stock: 80, unit: "kg" },
  { id: 3, name: "தேங்காய் எண்ணெய் (500ml)", price: 120, stock: 50, unit: "பாட்டில்" },
  { id: 4, name: "கோதுமை மாவு (1kg)", price: 55, stock: 60, unit: "kg" },
  { id: 5, name: "பால் (500ml)", price: 30, stock: 40, unit: "பாட்டில்" },
];

const initialCustomers = [
  { id: 1, name: "ராஜேஷ் குமார்", phone: "9876543210", address: "12, ஆனந்த் நகர்", totalPurchase: 1500 },
  { id: 2, name: "சுந்தரி அம்மாள்", phone: "9123456789", address: "45, கமலா நகர்", totalPurchase: 800 },
];

let billCounter = 1001;

export default function BillingApp() {
  const [tab, setTab] = useState(0);
  const [products, setProducts] = useState(initialProducts);
  const [customers, setCustomers] = useState(initialCustomers);
  const [invoices, setInvoices] = useState([]);
  const [cart, setCart] = useState([]);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [gst, setGst] = useState(true);
  const [toast, setToast] = useState(null);
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [showAddCustomer, setShowAddCustomer] = useState(false);
  const [showInvoice, setShowInvoice] = useState(null);
  const [search, setSearch] = useState("");
  const [newProduct, setNewProduct] = useState({ name: "", price: "", stock: "", unit: "kg" });
  const [newCustomer, setNewCustomer] = useState({ name: "", phone: "", address: "" });

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 2500);
  };

  const addToCart = (product) => {
    if (product.stock <= 0) { showToast("Stock இல்லை!", "error"); return; }
    setCart(prev => {
      const ex = prev.find(i => i.id === product.id);
      if (ex) {
        if (ex.qty >= product.stock) { showToast("போதுமான Stock இல்லை!", "error"); return prev; }
        return prev.map(i => i.id === product.id ? { ...i, qty: i.qty + 1 } : i);
      }
      return [...prev, { ...product, qty: 1 }];
    });
    showToast(`${product.name} சேர்க்கப்பட்டது`);
  };

  const updateQty = (id, delta) => {
    setCart(prev => prev.map(i => i.id === id ? { ...i, qty: Math.max(1, i.qty + delta) } : i).filter(i => i.qty > 0));
  };

  const removeFromCart = (id) => setCart(prev => prev.filter(i => i.id !== id));

  const subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const gstAmount = gst ? Math.round(subtotal * 0.18) : 0;
  const total = subtotal + gstAmount;

  const generateBill = () => {
    if (cart.length === 0) { showToast("Cart காலியாக உள்ளது!", "error"); return; }
    const invoice = {
      id: billCounter++,
      date: new Date().toLocaleDateString("ta-IN"),
      time: new Date().toLocaleTimeString("ta-IN", { hour: "2-digit", minute: "2-digit" }),
      customer: selectedCustomer,
      items: [...cart],
      subtotal,
      gst: gstAmount,
      total,
    };
    setInvoices(prev => [invoice, ...prev]);
    setProducts(prev => prev.map(p => {
      const ci = cart.find(c => c.id === p.id);
      return ci ? { ...p, stock: p.stock - ci.qty } : p;
    }));
    if (selectedCustomer) {
      setCustomers(prev => prev.map(c => c.id === selectedCustomer.id ? { ...c, totalPurchase: c.totalPurchase + total } : c));
    }
    setShowInvoice(invoice);
    setCart([]);
    setSelectedCustomer(null);
    showToast("பில் உருவாக்கப்பட்டது! ✓");
  };

  const addProduct = () => {
    if (!newProduct.name || !newProduct.price || !newProduct.stock) { showToast("அனைத்து விவரங்களையும் நிரப்பவும்!", "error"); return; }
    setProducts(prev => [...prev, { ...newProduct, id: Date.now(), price: +newProduct.price, stock: +newProduct.stock }]);
    setNewProduct({ name: "", price: "", stock: "", unit: "kg" });
    setShowAddProduct(false);
    showToast("பொருள் சேர்க்கப்பட்டது!");
  };

  const addCustomer = () => {
    if (!newCustomer.name || !newCustomer.phone) { showToast("பெயர் மற்றும் தொலைபேசி நம்பர் தேவை!", "error"); return; }
    setCustomers(prev => [...prev, { ...newCustomer, id: Date.now(), totalPurchase: 0 }]);
    setNewCustomer({ name: "", phone: "", address: "" });
    setShowAddCustomer(false);
    showToast("வாடிக்கையாளர் சேர்க்கப்பட்டது!");
  };

  const filteredProducts = products.filter(p => p.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div style={{ fontFamily: "'Noto Sans Tamil', 'Segoe UI', sans-serif", background: "#0f1117", minHeight: "100vh", color: "#e8e8f0", maxWidth: 430, margin: "0 auto", position: "relative", paddingBottom: 80 }}>
      {/* Header */}
      <div style={{ background: "linear-gradient(135deg, #1a1f35 0%, #0d1021 100%)", padding: "20px 20px 16px", borderBottom: "1px solid #2a2f4a", position: "sticky", top: 0, zIndex: 50 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 36, height: 36, background: "linear-gradient(135deg, #f59e0b, #ef4444)", borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>🛍️</div>
          <div>
            <div style={{ fontSize: 17, fontWeight: 700, color: "#fff" }}>கடை பில்லிங்</div>
            <div style={{ fontSize: 11, color: "#7c83a3" }}>Smart Retail Billing</div>
          </div>
        </div>
      </div>

      {/* Toast */}
      {toast && (
        <div style={{ position: "fixed", top: 80, left: "50%", transform: "translateX(-50%)", background: toast.type === "error" ? "#ef4444" : "#10b981", color: "#fff", padding: "10px 20px", borderRadius: 24, fontSize: 13, fontWeight: 600, zIndex: 999, whiteSpace: "nowrap", boxShadow: "0 4px 20px rgba(0,0,0,0.4)" }}>
          {toast.msg}
        </div>
      )}

      {/* Invoice Modal */}
      {showInvoice && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.8)", zIndex: 200, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
          <div style={{ background: "#1a1f35", borderRadius: 20, padding: 24, width: "100%", maxWidth: 380, boxShadow: "0 20px 60px rgba(0,0,0,0.5)", border: "1px solid #2a2f4a" }}>
            <div style={{ textAlign: "center", marginBottom: 20 }}>
              <div style={{ fontSize: 36, marginBottom: 8 }}>✅</div>
              <div style={{ fontSize: 18, fontWeight: 700, color: "#10b981" }}>பில் #{showInvoice.id}</div>
              <div style={{ fontSize: 12, color: "#7c83a3" }}>{showInvoice.date} — {showInvoice.time}</div>
            </div>
            {showInvoice.customer && (
              <div style={{ background: "#0f1117", borderRadius: 12, padding: "10px 14px", marginBottom: 14 }}>
                <div style={{ fontSize: 12, color: "#7c83a3" }}>வாடிக்கையாளர்</div>
                <div style={{ fontSize: 14, fontWeight: 600, color: "#fff" }}>{showInvoice.customer.name}</div>
                <div style={{ fontSize: 12, color: "#7c83a3" }}>{showInvoice.customer.phone}</div>
              </div>
            )}
            <div style={{ marginBottom: 14 }}>
              {showInvoice.items.map((item, i) => (
                <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "6px 0", borderBottom: "1px solid #2a2f4a", fontSize: 13 }}>
                  <span>{item.name} × {item.qty}</span>
                  <span style={{ color: "#f59e0b" }}>₹{item.price * item.qty}</span>
                </div>
              ))}
            </div>
            <div style={{ background: "#0f1117", borderRadius: 12, padding: 14 }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, color: "#7c83a3", marginBottom: 4 }}><span>உப மொத்தம்</span><span>₹{showInvoice.subtotal}</span></div>
              {showInvoice.gst > 0 && <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, color: "#7c83a3", marginBottom: 4 }}><span>GST (18%)</span><span>₹{showInvoice.gst}</span></div>}
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 16, fontWeight: 700, color: "#10b981", marginTop: 8, paddingTop: 8, borderTop: "1px solid #2a2f4a" }}><span>மொத்தம்</span><span>₹{showInvoice.total}</span></div>
            </div>
            <button onClick={() => setShowInvoice(null)} style={{ width: "100%", marginTop: 16, background: "linear-gradient(135deg, #f59e0b, #ef4444)", border: "none", borderRadius: 14, padding: "14px", color: "#fff", fontWeight: 700, fontSize: 15, cursor: "pointer" }}>
              மூடு
            </button>
          </div>
        </div>
      )}

      {/* Content */}
      <div style={{ padding: "16px" }}>

        {/* TAB 0 - BILLING */}
        {tab === 0 && (
          <div>
            {/* Customer Select */}
            <div style={{ background: "#1a1f35", borderRadius: 16, padding: 16, marginBottom: 14, border: "1px solid #2a2f4a" }}>
              <div style={{ fontSize: 12, color: "#7c83a3", marginBottom: 8 }}>வாடிக்கையாளர் தேர்வு (விருப்பம்)</div>
              <select value={selectedCustomer?.id || ""} onChange={e => setSelectedCustomer(customers.find(c => c.id === +e.target.value) || null)}
                style={{ width: "100%", background: "#0f1117", border: "1px solid #2a2f4a", borderRadius: 10, padding: "10px 12px", color: "#e8e8f0", fontSize: 14 }}>
                <option value="">-- வாடிக்கையாளர் இல்லை --</option>
                {customers.map(c => <option key={c.id} value={c.id}>{c.name} - {c.phone}</option>)}
              </select>
            </div>

            {/* Search Products */}
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="🔍 பொருள் தேடு..." style={{ width: "100%", background: "#1a1f35", border: "1px solid #2a2f4a", borderRadius: 12, padding: "12px 16px", color: "#e8e8f0", fontSize: 14, marginBottom: 12, boxSizing: "border-box" }} />

            {/* Products Grid */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 16 }}>
              {filteredProducts.map(p => (
                <button key={p.id} onClick={() => addToCart(p)} style={{ background: p.stock > 0 ? "#1a1f35" : "#161820", border: `1px solid ${p.stock > 0 ? "#2a2f4a" : "#1a1a2a"}`, borderRadius: 14, padding: 14, cursor: p.stock > 0 ? "pointer" : "not-allowed", textAlign: "left", transition: "all 0.15s" }}
                  onMouseEnter={e => { if (p.stock > 0) e.currentTarget.style.borderColor = "#f59e0b"; }}
                  onMouseLeave={e => e.currentTarget.style.borderColor = p.stock > 0 ? "#2a2f4a" : "#1a1a2a"}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: p.stock > 0 ? "#e8e8f0" : "#555", marginBottom: 6, lineHeight: 1.3 }}>{p.name}</div>
                  <div style={{ fontSize: 16, fontWeight: 700, color: "#f59e0b" }}>₹{p.price}</div>
                  <div style={{ fontSize: 11, color: p.stock < 10 ? "#ef4444" : "#10b981", marginTop: 4 }}>Stock: {p.stock} {p.unit}</div>
                </button>
              ))}
            </div>

            {/* Cart */}
            {cart.length > 0 && (
              <div style={{ background: "#1a1f35", borderRadius: 16, padding: 16, marginBottom: 14, border: "1px solid #2a2f4a" }}>
                <div style={{ fontSize: 14, fontWeight: 700, color: "#fff", marginBottom: 12 }}>🛒 Cart ({cart.length})</div>
                {cart.map(item => (
                  <div key={item.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10, padding: "10px", background: "#0f1117", borderRadius: 12 }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 12, fontWeight: 600, color: "#e8e8f0" }}>{item.name}</div>
                      <div style={{ fontSize: 12, color: "#f59e0b" }}>₹{item.price} × {item.qty} = ₹{item.price * item.qty}</div>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <button onClick={() => updateQty(item.id, -1)} style={{ width: 28, height: 28, background: "#2a2f4a", border: "none", borderRadius: 8, color: "#fff", cursor: "pointer", fontSize: 16 }}>−</button>
                      <span style={{ minWidth: 20, textAlign: "center", fontSize: 14 }}>{item.qty}</span>
                      <button onClick={() => updateQty(item.id, 1)} style={{ width: 28, height: 28, background: "#2a2f4a", border: "none", borderRadius: 8, color: "#fff", cursor: "pointer", fontSize: 16 }}>+</button>
                      <button onClick={() => removeFromCart(item.id)} style={{ width: 28, height: 28, background: "#3a1a1a", border: "none", borderRadius: 8, color: "#ef4444", cursor: "pointer", fontSize: 14 }}>✕</button>
                    </div>
                  </div>
                ))}

                {/* GST Toggle */}
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", margin: "12px 0", padding: "10px", background: "#0f1117", borderRadius: 12 }}>
                  <span style={{ fontSize: 13, color: "#7c83a3" }}>GST (18%)</span>
                  <div onClick={() => setGst(!gst)} style={{ width: 44, height: 24, background: gst ? "#10b981" : "#2a2f4a", borderRadius: 12, position: "relative", cursor: "pointer", transition: "background 0.2s" }}>
                    <div style={{ position: "absolute", top: 2, left: gst ? 22 : 2, width: 20, height: 20, background: "#fff", borderRadius: 10, transition: "left 0.2s" }} />
                  </div>
                </div>

                {/* Total */}
                <div style={{ borderTop: "1px solid #2a2f4a", paddingTop: 12 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, color: "#7c83a3", marginBottom: 4 }}><span>உப மொத்தம்</span><span>₹{subtotal}</span></div>
                  {gst && <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, color: "#7c83a3", marginBottom: 4 }}><span>GST</span><span>₹{gstAmount}</span></div>}
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 18, fontWeight: 700, color: "#10b981", marginTop: 8 }}><span>மொத்தம்</span><span>₹{total}</span></div>
                </div>

                <button onClick={generateBill} style={{ width: "100%", marginTop: 14, background: "linear-gradient(135deg, #10b981, #059669)", border: "none", borderRadius: 14, padding: "14px", color: "#fff", fontWeight: 700, fontSize: 16, cursor: "pointer" }}>
                  🖨️ பில் உருவாக்கு
                </button>
              </div>
            )}
          </div>
        )}

        {/* TAB 1 - PRODUCTS */}
        {tab === 1 && (
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
              <div style={{ fontSize: 16, fontWeight: 700 }}>கடை பொருட்கள் ({products.length})</div>
              <button onClick={() => setShowAddProduct(true)} style={{ background: "linear-gradient(135deg, #f59e0b, #ef4444)", border: "none", borderRadius: 12, padding: "8px 16px", color: "#fff", fontWeight: 700, fontSize: 13, cursor: "pointer" }}>+ சேர்</button>
            </div>

            {showAddProduct && (
              <div style={{ background: "#1a1f35", borderRadius: 16, padding: 16, marginBottom: 16, border: "1px solid #f59e0b" }}>
                <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 12, color: "#f59e0b" }}>புதிய பொருள்</div>
                {[["பொருளின் பெயர்", "name", "text"], ["விலை (₹)", "price", "number"], ["Stock அளவு", "stock", "number"]].map(([label, key, type]) => (
                  <div key={key} style={{ marginBottom: 10 }}>
                    <div style={{ fontSize: 11, color: "#7c83a3", marginBottom: 4 }}>{label}</div>
                    <input type={type} value={newProduct[key]} onChange={e => setNewProduct(p => ({ ...p, [key]: e.target.value }))}
                      style={{ width: "100%", background: "#0f1117", border: "1px solid #2a2f4a", borderRadius: 10, padding: "10px 12px", color: "#e8e8f0", fontSize: 14, boxSizing: "border-box" }} />
                  </div>
                ))}
                <div style={{ marginBottom: 12 }}>
                  <div style={{ fontSize: 11, color: "#7c83a3", marginBottom: 4 }}>அலகு</div>
                  <select value={newProduct.unit} onChange={e => setNewProduct(p => ({ ...p, unit: e.target.value }))}
                    style={{ width: "100%", background: "#0f1117", border: "1px solid #2a2f4a", borderRadius: 10, padding: "10px 12px", color: "#e8e8f0", fontSize: 14 }}>
                    {["kg", "g", "லிட்டர்", "ml", "பாட்டில்", "பாக்கெட்", "எண்ணிக்கை"].map(u => <option key={u}>{u}</option>)}
                  </select>
                </div>
                <div style={{ display: "flex", gap: 10 }}>
                  <button onClick={() => setShowAddProduct(false)} style={{ flex: 1, background: "#2a2f4a", border: "none", borderRadius: 12, padding: 12, color: "#fff", cursor: "pointer" }}>ரத்து</button>
                  <button onClick={addProduct} style={{ flex: 1, background: "linear-gradient(135deg, #f59e0b, #ef4444)", border: "none", borderRadius: 12, padding: 12, color: "#fff", fontWeight: 700, cursor: "pointer" }}>சேர்</button>
                </div>
              </div>
            )}

            {products.map(p => (
              <div key={p.id} style={{ background: "#1a1f35", borderRadius: 14, padding: 16, marginBottom: 10, border: "1px solid #2a2f4a", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 600, color: "#fff" }}>{p.name}</div>
                  <div style={{ fontSize: 13, color: "#f59e0b", marginTop: 2 }}>₹{p.price} / {p.unit}</div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontSize: 13, color: p.stock < 10 ? "#ef4444" : "#10b981", fontWeight: 700 }}>{p.stock} {p.unit}</div>
                  <div style={{ fontSize: 10, color: "#7c83a3" }}>Stock</div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* TAB 2 - CUSTOMERS */}
        {tab === 2 && (
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
              <div style={{ fontSize: 16, fontWeight: 700 }}>வாடிக்கையாளர்கள் ({customers.length})</div>
              <button onClick={() => setShowAddCustomer(true)} style={{ background: "linear-gradient(135deg, #f59e0b, #ef4444)", border: "none", borderRadius: 12, padding: "8px 16px", color: "#fff", fontWeight: 700, fontSize: 13, cursor: "pointer" }}>+ சேர்</button>
            </div>

            {showAddCustomer && (
              <div style={{ background: "#1a1f35", borderRadius: 16, padding: 16, marginBottom: 16, border: "1px solid #f59e0b" }}>
                <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 12, color: "#f59e0b" }}>புதிய வாடிக்கையாளர்</div>
                {[["பெயர்", "name", "text"], ["தொலைபேசி", "phone", "tel"], ["முகவரி", "address", "text"]].map(([label, key, type]) => (
                  <div key={key} style={{ marginBottom: 10 }}>
                    <div style={{ fontSize: 11, color: "#7c83a3", marginBottom: 4 }}>{label}</div>
                    <input type={type} value={newCustomer[key]} onChange={e => setNewCustomer(c => ({ ...c, [key]: e.target.value }))}
                      style={{ width: "100%", background: "#0f1117", border: "1px solid #2a2f4a", borderRadius: 10, padding: "10px 12px", color: "#e8e8f0", fontSize: 14, boxSizing: "border-box" }} />
                  </div>
                ))}
                <div style={{ display: "flex", gap: 10 }}>
                  <button onClick={() => setShowAddCustomer(false)} style={{ flex: 1, background: "#2a2f4a", border: "none", borderRadius: 12, padding: 12, color: "#fff", cursor: "pointer" }}>ரத்து</button>
                  <button onClick={addCustomer} style={{ flex: 1, background: "linear-gradient(135deg, #f59e0b, #ef4444)", border: "none", borderRadius: 12, padding: 12, color: "#fff", fontWeight: 700, cursor: "pointer" }}>சேர்</button>
                </div>
              </div>
            )}

            {customers.map(c => (
              <div key={c.id} style={{ background: "#1a1f35", borderRadius: 14, padding: 16, marginBottom: 10, border: "1px solid #2a2f4a" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 700, color: "#fff" }}>{c.name}</div>
                    <div style={{ fontSize: 12, color: "#7c83a3", marginTop: 2 }}>📞 {c.phone}</div>
                    {c.address && <div style={{ fontSize: 11, color: "#555", marginTop: 2 }}>📍 {c.address}</div>}
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontSize: 14, fontWeight: 700, color: "#10b981" }}>₹{c.totalPurchase}</div>
                    <div style={{ fontSize: 10, color: "#7c83a3" }}>மொத்த கொள்முதல்</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* TAB 3 - HISTORY */}
        {tab === 3 && (
          <div>
            <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>பில் வரலாறு ({invoices.length})</div>
            {invoices.length === 0 ? (
              <div style={{ textAlign: "center", padding: 40, color: "#7c83a3" }}>
                <div style={{ fontSize: 40, marginBottom: 10 }}>📋</div>
                <div>இன்னும் பில் இல்லை</div>
              </div>
            ) : invoices.map(inv => (
              <button key={inv.id} onClick={() => setShowInvoice(inv)} style={{ width: "100%", background: "#1a1f35", border: "1px solid #2a2f4a", borderRadius: 14, padding: 16, marginBottom: 10, cursor: "pointer", textAlign: "left" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 700, color: "#fff" }}>பில் #{inv.id}</div>
                    <div style={{ fontSize: 12, color: "#7c83a3" }}>{inv.date} {inv.time}</div>
                    {inv.customer && <div style={{ fontSize: 12, color: "#7c83a3" }}>👤 {inv.customer.name}</div>}
                    <div style={{ fontSize: 12, color: "#7c83a3" }}>{inv.items.length} பொருட்கள்</div>
                  </div>
                  <div style={{ fontSize: 18, fontWeight: 700, color: "#10b981" }}>₹{inv.total}</div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Bottom Navigation */}
      <div style={{ position: "fixed", bottom: 0, left: "50%", transform: "translateX(-50%)", width: "100%", maxWidth: 430, background: "#0d1021", borderTop: "1px solid #2a2f4a", display: "flex", zIndex: 100 }}>
        {[["🧾", "பில்"], ["📦", "பொருட்கள்"], ["👥", "வாடிக்கையாளர்"], ["📋", "வரலாறு"]].map(([icon, label], i) => (
          <button key={i} onClick={() => setTab(i)} style={{ flex: 1, background: "none", border: "none", padding: "12px 4px 8px", cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "center", gap: 3 }}>
            <span style={{ fontSize: 20 }}>{icon}</span>
            <span style={{ fontSize: 10, color: tab === i ? "#f59e0b" : "#555", fontWeight: tab === i ? 700 : 400, transition: "color 0.2s" }}>{label}</span>
            {tab === i && <div style={{ width: 20, height: 3, background: "#f59e0b", borderRadius: 2 }} />}
          </button>
        ))}
      </div>
    </div>
  );
}
