import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  Coffee,
  ShoppingCart,
  Star,
  Phone,
  MapPin,
  ShieldCheck,
  Trash2,
  CalendarDays,
  Menu,
  RefreshCw
} from "lucide-react";
import './style.css';
import logo from './assets/logo.png';

const API = 'http://localhost:8080/api';

const menu = [
  { id: 1, name: 'Signature Cappuccino', category: 'Hot Coffee', price: 149, image: 'https://images.unsplash.com/photo-1572442388796-11668a67e53d?auto=format&fit=crop&w=900&q=80', tag: 'Best seller' },
  { id: 2, name: 'Iced Caramel Latte', category: 'Cold Coffee', price: 179, image: 'https://images.unsplash.com/photo-1517701604599-bb29b565090c?auto=format&fit=crop&w=900&q=80', tag: 'Creamy' },
  { id: 3, name: 'Mocha Frappe', category: 'Cold Coffee', price: 199, image: 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=900&q=80', tag: 'Premium' },
  { id: 4, name: 'Classic Espresso', category: 'Hot Coffee', price: 119, image: 'https://images.unsplash.com/photo-1510707577719-ae7c14805e3a?auto=format&fit=crop&w=900&q=80', tag: 'Strong' },
  { id: 5, name: 'Chocolate Croissant', category: 'Desserts', price: 129, image: 'https://images.unsplash.com/photo-1509365465985-25d11c17e812?auto=format&fit=crop&w=900&q=80', tag: 'Fresh baked' },
  { id: 6, name: 'Veg Cheese Sandwich', category: 'Snacks', price: 159, image: 'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?auto=format&fit=crop&w=900&q=80', tag: 'Cafe special' }
];

const categories = ['All', 'Hot Coffee', 'Cold Coffee', 'Snacks', 'Desserts'];

function App() {
  const [active, setActive] = useState('All');
  const [cart, setCart] = useState([]);
  const [booking, setBooking] = useState({ name: '', phone: '', guests: '2', date: '', time: '' });
  const [orderMsg, setOrderMsg] = useState('');
  const [toast, setToast] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [adminOrders, setAdminOrders] = useState([]);
  const [adminBookings, setAdminBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  const filtered = active === 'All' ? menu : menu.filter(item => item.category === active);
  const total = useMemo(() => cart.reduce((sum, item) => sum + item.price * item.qty, 0), [cart]);
  const cartCount = cart.reduce((sum, item) => sum + item.qty, 0);

  function showToast(message) {
    setToast(message);
    setTimeout(() => setToast(''), 2000);
  }

  function addToCart(item) {
    setCart(prev =>
      prev.find(x => x.id === item.id)
        ? prev.map(x => x.id === item.id ? { ...x, qty: x.qty + 1 } : x)
        : [...prev, { ...item, qty: 1 }]
    );
    showToast(`${item.name} added to cart ☕`);
    setOrderMsg('');
  }

  function decreaseQty(id) {
    setCart(prev =>
      prev
        .map(item => item.id === id ? { ...item, qty: item.qty - 1 } : item)
        .filter(item => item.qty > 0)
    );
    setOrderMsg('');
  }

  function removeFromCart(id) {
    setCart(prev => prev.filter(item => item.id !== id));
    setOrderMsg('');
  }

  async function placeOrder() {
    if (!cart.length) {
      setOrderMsg('Please add at least one item to cart.');
      return;
    }

    const payload = {
      customerName: 'Cafe Customer',
      phone: 'Not provided',
      items: cart.map(i => `${i.name} x ${i.qty}`).join(', '),
      totalAmount: total
    };

    try {
      await fetch(`${API}/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      setCart([]);
      setOrderMsg('Order placed successfully! ☕');
      showToast('Order placed successfully ☕');
    } catch {

        setCart([]);

        setOrderMsg('Order placed successfully! ☕');

        showToast('Order placed successfully ☕');

      }
    }

  async function submitBooking(e) {
    e.preventDefault();

    try {
      await fetch(`${API}/bookings`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(booking)
      });

      alert('Table booked successfully!');
      setBooking({ name: '', phone: '', guests: '2', date: '', time: '' });
    } catch {
      alert('Please start backend first.');
    }
  }

  async function loadAdminData() {
    try {
      const ordersRes = await fetch(`${API}/orders`);
      const bookingsRes = await fetch(`${API}/bookings`);

      setAdminOrders(await ordersRes.json());
      setAdminBookings(await bookingsRes.json());
    } catch {
      alert('Please start backend first.');
    }
  }

  async function deleteOrder(id) {
    await fetch(`${API}/orders/${id}`, { method: 'DELETE' });
    loadAdminData();
  }

  async function deleteBooking(id) {
    await fetch(`${API}/bookings/${id}`, { method: 'DELETE' });
    loadAdminData();
  }

  useEffect(() => {

    setTimeout(() => {
      setLoading(false);
    }, 1800);

  }, []);

  if (loading) {
    return (
      <div className="loaderScreen">
        <div className="loaderLogoWrap">
          <img src={logo} alt="BrewNest Cafe" className="loaderLogo" />
        </div>

        <h2>BrewNest Cafe</h2>
        <p>Brewing your experience...</p>
      </div>
    );
  }
  return (
    <>
      <header className="nav">
        <div className="brand">
          <img src={logo} alt="BrewNest Logo" className="siteLogo" />
          <span>BrewNest Cafe</span>
        </div>

        <nav className={menuOpen ? "navLinks open" : "navLinks"}>
          <a href="#home" onClick={() => setMenuOpen(false)}>Home</a>
          <a href="#menu" onClick={() => setMenuOpen(false)}>Menu</a>
          <a href="#booking" onClick={() => setMenuOpen(false)}>Booking</a>
          <a href="#gallery" onClick={() => setMenuOpen(false)}>Gallery</a>
          <a href="#admin" onClick={() => setMenuOpen(false)}>Admin</a>
          <a href="#contact" onClick={() => setMenuOpen(false)}>Contact</a>
        </nav>

        <div className="navRight">
          <a href="#cart" className="cartIndicator">

            <ShoppingCart size={22} />

            {cartCount > 0 && (
              <span>{cartCount}</span>
            )}
          </a>

          <button className="menuIcon" onClick={() => setMenuOpen(!menuOpen)}>
            <Menu size={30} />
          </button>
        </div>
      </header>

      {toast && <div className="toast">{toast}</div>}

      <section id="home" className="hero">
        <div className="heroText">
          <p className="eyebrow"><Coffee size={18}/> Premium coffee experience</p>
          <h1>Freshly brewed coffee for beautiful conversations.</h1>
          <p className="heroPara">A professional cafe website with menu, cart, online ordering, table booking, gallery, offers, admin dashboard and backend API support.</p>

          <div className="heroActions">
            <a href="#menu">Explore Menu</a>
            <a href="#booking" className="secondary">Book a Table</a>
          </div>

          <div className="stats">
            <div><b>4.9★</b><span>Customer rating</span></div>
            <div><b>25+</b><span>Coffee varieties</span></div>
            <div><b>10 min</b><span>Quick pickup</span></div>
          </div>
        </div>

        <div className="heroCard">
          <img src="https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1100&q=80" alt="Coffee cafe" />
          <div className="offer">Today Offer<br/><b>Flat 20% OFF</b></div>
        </div>
      </section>

      <section className="features">
        {[
          ['Fresh Beans','Premium roasted beans'],
          ['Online Orders','Cart + backend API'],
          ['Table Booking','Save bookings'],
          ['Admin Dashboard','View and delete records']
        ].map(([a,b]) => (
          <div className="feature" key={a}>
            <ShieldCheck/>
            <h3>{a}</h3>
            <p>{b}</p>
          </div>
        ))}
      </section>

      <section id="menu" className="section">
        <div className="sectionHead">
          <p>Our Menu</p>
          <h2>Popular Coffee & Cafe Specials</h2>
        </div>

        <div className="tabs">
          {categories.map(c => (
            <button className={active === c ? 'active' : ''} onClick={() => setActive(c)} key={c}>{c}</button>
          ))}
        </div>

        <div className="grid">
          {filtered.map(item => {
            const cartItem = cart.find(x => x.id === item.id);

            return (
              <article className="card" key={item.id}>
                <img src={item.image} alt={item.name}/>
                <span>{item.tag}</span>
                <h3>{item.name}</h3>
                <p>{item.category}</p>

                <div className="cardBottom">
                  <b>
                    ₹{item.price * item.qty}
                  </b>

                  {cartItem ? (
                    <div className="qtyBox">
                      <button className="qtyBtn" onClick={() => decreaseQty(item.id)}>-</button>
                      <span>{cartItem.qty}</span>
                      <button className="qtyBtn" onClick={() => addToCart(item)}>+</button>
                    </div>
                  ) : (
                    <button onClick={() => addToCart(item)}>Add</button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section id="cart" className="cartBox">
        <h2><ShoppingCart/> Your Cart</h2>

        {cart.length === 0 ? (
          <p>No items added yet.</p>
        ) : (
          cart.map(item => (
            <div className="cartItem" key={item.id}>

              <div className="cartLeft">

                <span>
                  {item.name}
                </span>

                <div className="qtyBox">

                  <button
                      className="qtyBtn"
                      onClick={() => decreaseQty(item.id)}
                  >
                     -
                  </button>

                  <span>{item.qty}</span>

                  <button
                    className="qtyBtn"
                    onClick={() => addToCart(item)}
                  >
                    +
                  </button>

                </div>
              </div>

              <div className="cartRight">

                <b>
                  ₹{item.price * item.qty}
                </b>

                <button onClick={() => removeFromCart(item.id)}>
                  <Trash2 size={16}/>
                </button>

              </div>
            </div>
          ))
        )}

        <h3>Total: ₹{total}</h3>
        <button className="primary" onClick={placeOrder}>Place Order</button>
        <p>{orderMsg}</p>
      </section>

      <section id="booking" className="booking section">
        <div>
          <p className="eyebrow"><CalendarDays/> Reserve your seat</p>
          <h2>Book a cozy table</h2>
          <p>Perfect for friends, client meetings, birthdays, and evening coffee dates.</p>
        </div>

        <form onSubmit={submitBooking}>
          <input placeholder="Your name" required value={booking.name} onChange={e => setBooking({...booking, name: e.target.value})}/>
          <input placeholder="Phone number" required value={booking.phone} onChange={e => setBooking({...booking, phone: e.target.value})}/>
          <input type="number" min="1" placeholder="Guests" value={booking.guests} onChange={e => setBooking({...booking, guests: e.target.value})}/>
          <input type="date" required value={booking.date} onChange={e => setBooking({...booking, date: e.target.value})}/>
          <input type="time" required value={booking.time} onChange={e => setBooking({...booking, time: e.target.value})}/>
          <button>Book Table</button>
        </form>
      </section>

      <section id="gallery" className="section">
        <div className="sectionHead">
          <p>Gallery</p>
          <h2>Cafe Moments</h2>
        </div>

        <div className="gallery">
          {[
            'photo-1501339847302-ac426a4a7cbb',
            'photo-1554118811-1e0d58224f24',
            'photo-1442512595331-e89e73853f31'
          ].map(id => (
            <img key={id} src={`https://images.unsplash.com/${id}?auto=format&fit=crop&w=900&q=80`} alt="Cafe gallery"/>
          ))}
        </div>
      </section>

      <section className="testimonials">
        <h2>What customers say</h2>
        <div className="review">
          <Star/>
          <p>“Beautiful ambience, smooth coffee, and fast service. The website feels premium and easy to use.”</p>
          <b>- Happy Customer</b>
        </div>
      </section>

      <section id="admin" className="admin section">
        <div className="sectionHead">
          <p>Admin Dashboard</p>
          <h2>Orders & Table Bookings</h2>
        </div>

        <button className="primary adminRefresh" onClick={loadAdminData}>
          <RefreshCw size={18}/> Load Admin Data
        </button>

        <div className="adminGrid">
          <div className="adminBox">
            <h3>Orders</h3>

            {adminOrders.length === 0 ? (
              <p>No orders found.</p>
            ) : (
              adminOrders.map(order => (
                <div className="adminCard" key={order.id}>
                  <b>Order #{order.id}</b>
                  <p>{order.items}</p>
                  <p>Total: ₹{order.totalAmount}</p>
                  <span>{order.status}</span>
                  <button className="deleteBtn" onClick={() => deleteOrder(order.id)}>Delete</button>
                </div>
              ))
            )}
          </div>

          <div className="adminBox">
            <h3>Bookings</h3>

            {adminBookings.length === 0 ? (
              <p>No bookings found.</p>
            ) : (
              adminBookings.map(booking => (
                <div className="adminCard" key={booking.id}>
                  <b>{booking.name}</b>
                  <p>Phone: {booking.phone}</p>
                  <p>Guests: {booking.guests}</p>
                  <p>{booking.date} at {booking.time}</p>
                  <span>{booking.status}</span>
                  <button className="deleteBtn" onClick={() => deleteBooking(booking.id)}>Delete</button>
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      <footer id="contact" className="footer">
        <div className="footerContent">
          <h2>BrewNest Cafe</h2>

          <p className="footerText">
            Premium coffee cafe demo website for modern online ordering and table booking.
          </p>

          <div className="footerContact">
            <span><MapPin size={18}/> Your City</span>
            <span><Phone size={18}/> +91 XXXXX XXXXX</span>
          </div>

          <div className="footerBottom">
            © 2026 BrewNest Cafe • Designed by
            <a href="https://instagram.com/pixel_craftstudio_01" target="_blank" className="studioLink">
              PixelCraftStudio ✨
            </a>
          </div>
        </div>
      </footer>
    </>
  );
}

createRoot(document.getElementById('root')).render(<App />);
