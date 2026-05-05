import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Utensils, ShoppingCart, Plus, Minus, CheckCircle, Coffee, Pizza, User, Lock, Phone } from 'lucide-react';

export default function App() {
  // --- AUTHENTICATION STATE ---
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [activeUser, setActiveUser] = useState("");
  const [isLoginMode, setIsLoginMode] = useState(true); // Toggle between Login and Signup
  
  // Auth Form State
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [authMessage, setAuthMessage] = useState("");

  // --- CANTEEN STATE ---
  const [menu, setMenu] = useState([]);
  const [cart, setCart] = useState({});
  const [orderId, setOrderId] = useState(null);

  useEffect(() => {
    if (isLoggedIn) fetchMenu();
  }, [isLoggedIn]);

  const fetchMenu = async () => {
    try {
      const response = await axios.get('http://127.0.0.1:8000/menu/');
      setMenu(response.data.menu);
    } catch (error) {
      console.error("Failed to fetch menu", error);
    }
  };

  // --- AUTH FUNCTIONS ---
  const handleAuth = async (e) => {
    e.preventDefault();
    setAuthMessage("");
    
    try {
      if (isLoginMode) {
        // LOGIN
        const res = await axios.post('http://127.0.0.1:8000/login/', { username, password });
        setActiveUser(res.data.username);
        setIsLoggedIn(true);
      } else {
        // SIGNUP
        await axios.post('http://127.0.0.1:8000/signup/', { username, password, phone_number: phone });
        setAuthMessage("Account created! Please log in.");
        setIsLoginMode(true); // Switch to login screen
        setPassword(""); // Clear password for safety
      }
    } catch (error) {
      setAuthMessage(error.response?.data?.detail || "An error occurred");
    }
  };

  // --- CART FUNCTIONS (Same as before) ---
  const addToCart = (item) => {
    setCart(prev => {
      const currentQty = prev[item.id]?.quantity || 0;
      if (currentQty >= item.stock) return prev;
      return { ...prev, [item.id]: { ...item, quantity: currentQty + 1 } };
    });
  };

  const removeFromCart = (itemId) => {
    setCart(prev => {
      const newCart = { ...prev };
      if (newCart[itemId].quantity > 1) newCart[itemId].quantity -= 1;
      else delete newCart[itemId];
      return newCart;
    });
  };

  const handleCheckout = () => {
    if (Object.keys(cart).length === 0) return;
    setOrderId("ORD-" + Math.floor(100 + Math.random() * 900));
    setCart({});
  };

  // --- STYLES ---
  const glassCard = {
    backgroundColor: 'rgba(30, 41, 59, 0.7)',
    backdropFilter: 'blur(10px)',
    border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: '16px',
    padding: '20px'
  };
  const inputStyle = {
    width: '100%', padding: '12px 12px 12px 40px', backgroundColor: '#0f172a', border: '1px solid #334155', color: 'white', borderRadius: '8px', marginBottom: '15px'
  };

  // ==========================================
  // SCREEN 1: LOGIN / SIGNUP PAGE
  // ==========================================
  if (!isLoggedIn) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
        <div style={{ ...glassCard, width: '100%', maxWidth: '400px' }}>
          <div style={{ textAlign: 'center', marginBottom: '30px' }}>
            <div style={{ backgroundColor: '#38BDF8', width: '60px', height: '60px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 15px', color: '#0f172a' }}>
              <Utensils size={32} />
            </div>
            <h2 style={{ margin: 0 }}>Campus Canteen</h2>
            <p style={{ color: '#94A3B8' }}>{isLoginMode ? "Welcome back!" : "Create your account"}</p>
          </div>

          {authMessage && <p style={{ color: authMessage.includes('created') ? '#4ADE80' : '#EF4444', textAlign: 'center', marginBottom: '15px' }}>{authMessage}</p>}

          <form onSubmit={handleAuth}>
            <div style={{ position: 'relative' }}>
              <User size={18} color="#94A3B8" style={{ position: 'absolute', top: '14px', left: '12px' }} />
              <input style={inputStyle} type="text" placeholder="Username" required value={username} onChange={e => setUsername(e.target.value)} />
            </div>

            {!isLoginMode && (
              <div style={{ position: 'relative' }}>
                <Phone size={18} color="#94A3B8" style={{ position: 'absolute', top: '14px', left: '12px' }} />
                <input style={inputStyle} type="tel" placeholder="Phone Number" required value={phone} onChange={e => setPhone(e.target.value)} />
              </div>
            )}

            <div style={{ position: 'relative' }}>
              <Lock size={18} color="#94A3B8" style={{ position: 'absolute', top: '14px', left: '12px' }} />
              <input style={inputStyle} type="password" placeholder="Password" required value={password} onChange={e => setPassword(e.target.value)} />
            </div>

            <button type="submit" style={{ width: '100%', padding: '14px', backgroundColor: '#38BDF8', color: '#0f172a', border: 'none', borderRadius: '8px', fontWeight: 'bold', fontSize: '16px', cursor: 'pointer', marginTop: '10px' }}>
              {isLoginMode ? "Sign In" : "Sign Up"}
            </button>
          </form>

          <p style={{ textAlign: 'center', marginTop: '20px', color: '#94A3B8' }}>
            {isLoginMode ? "Don't have an account? " : "Already have an account? "}
            <span onClick={() => setIsLoginMode(!isLoginMode)} style={{ color: '#38BDF8', cursor: 'pointer', fontWeight: 'bold' }}>
              {isLoginMode ? "Sign Up" : "Log In"}
            </span>
          </p>
        </div>
      </div>
    );
  }

  // ==========================================
  // SCREEN 2: SUCCESS CHECKOUT PAGE (Same as before)
  // ==========================================
  if (orderId) {
     return (
        <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
          <div style={{ ...glassCard, textAlign: 'center', maxWidth: '400px', width: '100%' }}>
            <CheckCircle size={64} color="#4ADE80" style={{ marginBottom: '20px' }} />
            <h2 style={{ margin: '0 0 10px 0' }}>Order Placed!</h2>
            <p style={{ color: '#94A3B8', marginBottom: '20px' }}>Show this code at the counter to pick up your food.</p>
            <div style={{ backgroundColor: '#0f172a', padding: '20px', borderRadius: '12px', border: '2px dashed #38BDF8' }}>
              <h1 style={{ margin: 0, fontSize: '42px', color: '#38BDF8', letterSpacing: '4px' }}>{orderId}</h1>
            </div>
            <button onClick={() => setOrderId(null)} style={{ marginTop: '30px', width: '100%', padding: '15px', backgroundColor: '#38BDF8', color: '#0f172a', border: 'none', borderRadius: '8px', fontSize: '16px', fontWeight: 'bold', cursor: 'pointer' }}>
              Order More Food
            </button>
          </div>
        </div>
      );
  }

  // ==========================================
  // SCREEN 3: MAIN CANTEEN PAGE
  // ==========================================
  const cartItems = Object.values(cart);
  const totalPrice = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '40px 20px', display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '30px' }}>
      
      {/* LEFT SIDE: MENU */}
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
            <div style={{ backgroundColor: '#38BDF8', padding: '12px', borderRadius: '12px', color: '#0f172a' }}>
              <Utensils size={28} />
            </div>
            <h1 style={{ margin: 0, fontSize: '32px' }}>Campus Canteen</h1>
          </div>
          <div style={{ color: '#94A3B8', fontSize: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <User size={18} /> Hi, <span style={{ color: 'white', fontWeight: 'bold' }}>{activeUser}</span>
            <button onClick={() => setIsLoggedIn(false)} style={{ marginLeft: '15px', background: 'none', border: '1px solid #EF4444', color: '#EF4444', padding: '5px 10px', borderRadius: '6px', cursor: 'pointer' }}>Logout</button>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '20px' }}>
          {menu.map(item => (
             <div key={item.id} style={{ ...glassCard, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
               <div>
                 <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
                   <h3 style={{ margin: 0, fontSize: '18px' }}>{item.item_name}</h3>
                   {item.category === 'Drinks' ? <Coffee size={20} color="#94A3B8"/> : <Pizza size={20} color="#94A3B8"/>}
                 </div>
                 <p style={{ margin: '0 0 15px 0', color: '#4ADE80', fontSize: '20px', fontWeight: 'bold' }}>₹{item.price}</p>
                 <p style={{ margin: '0 0 20px 0', color: '#94A3B8', fontSize: '14px' }}>In Stock: {item.stock}</p>
               </div>
               <button 
                 onClick={() => addToCart(item)}
                 style={{ width: '100%', padding: '12px', backgroundColor: 'rgba(56, 189, 248, 0.1)', color: '#38BDF8', border: '1px solid #38BDF8', borderRadius: '8px', fontWeight: '600', cursor: 'pointer', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px', transition: '0.2s' }}
               >
                 <Plus size={18} /> Add to Order
               </button>
             </div>
           ))}
           {menu.length === 0 && <p style={{ color: '#94A3B8' }}>Loading menu from kitchen...</p>}
        </div>
      </div>

      {/* RIGHT SIDE: CART */}
      <div style={{ alignSelf: 'start', position: 'sticky', top: '40px' }}>
        <div style={{ ...glassCard }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '25px', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '15px' }}>
            <ShoppingCart size={24} color="#38BDF8" />
            <h2 style={{ margin: 0, fontSize: '22px' }}>Your Tray</h2>
          </div>

          {cartItems.length === 0 ? (
            <p style={{ color: '#94A3B8', textAlign: 'center', margin: '40px 0' }}>Your tray is empty.</p>
          ) : (
             <div style={{ display: 'flex', flexDirection: 'column', gap: '15px', marginBottom: '25px' }}>
               {cartItems.map(item => (
                 <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                   <div>
                     <h4 style={{ margin: '0 0 5px 0', fontSize: '15px' }}>{item.item_name}</h4>
                     <p style={{ margin: 0, color: '#94A3B8', fontSize: '13px' }}>₹{item.price} x {item.quantity}</p>
                   </div>
                   <div style={{ display: 'flex', alignItems: 'center', gap: '10px', backgroundColor: 'rgba(0,0,0,0.3)', borderRadius: '8px', padding: '4px' }}>
                     <button onClick={() => removeFromCart(item.id)} style={{ background: 'none', border: 'none', color: '#94A3B8', cursor: 'pointer', display: 'flex', alignItems: 'center' }}><Minus size={16}/></button>
                     <span style={{ fontWeight: 'bold', width: '20px', textAlign: 'center' }}>{item.quantity}</span>
                     <button onClick={() => addToCart(item)} style={{ background: 'none', border: 'none', color: '#38BDF8', cursor: 'pointer', display: 'flex', alignItems: 'center' }}><Plus size={16}/></button>
                   </div>
                 </div>
               ))}
             </div>
           )}

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '15px' }}>
            <span style={{ color: '#94A3B8', fontSize: '16px' }}>Total to pay</span>
            <span style={{ fontSize: '24px', fontWeight: 'bold' }}>₹{totalPrice.toLocaleString()}</span>
          </div>

          <button 
             onClick={handleCheckout}
             disabled={cartItems.length === 0}
             style={{ width: '100%', padding: '16px', backgroundColor: cartItems.length === 0 ? '#475569' : '#38BDF8', color: '#0f172a', border: 'none', borderRadius: '10px', fontSize: '18px', fontWeight: 'bold', cursor: cartItems.length === 0 ? 'not-allowed' : 'pointer', transition: '0.2s' }}
           >
             Place Order
           </button>
        </div>
      </div>
    </div>
  );
}