
import { useEffect, useState } from 'react';
import axios from 'axios';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import Register from './register';
import Login from './login';
import Cart from './cart';
import Orders from './orders';
import './App.css';

function Home() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');

  useEffect(() => {
    axios.get('http://localhost:5002/api/products')
      .then(response => setProducts(response.data))
      .catch(error => console.log(error));
  }, []);

const addToCart = async (productId) => {
  const token = localStorage.getItem('token');

  if (!token) {
    alert('Please login first!');
    return;
  }

  try {
    await axios.post(
     'http://localhost:5002/api/cart',
      { productId, quantity: 1 },
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );

    alert('Product added to cart!');
  } catch (error) {
    alert(error.response?.data?.message || 'Could not add product to cart');
  }
};


  const filteredProducts = products.filter(product =>
    product.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="app">
      <nav className="navbar">
        <h2 className="logo">ShopEase</h2>
        <input
          placeholder="Search products..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        <div className="nav-links">
          <Link to="/">Home</Link>
          <Link to="/login">Login</Link>
          <Link to="/register">Register</Link>
          <Link to="/cart">Cart</Link>
        </div>
      </nav>

      <header className="hero">
        <h1>Welcome to ShopEase</h1>
        <p>Discover amazing products at great prices.</p>
        <button onClick={() =>
          document.getElementById('products').scrollIntoView({
            behavior: 'smooth'
          })
        }>
          Shop Now
        </button>
      </header>

      <main className="products-section" id="products">
        <h2>Our Products</h2>

        {filteredProducts.length === 0 ? (
          <p className="empty-message">No products available yet.</p>
        ) : (
          <div className="product-grid">
            {filteredProducts.map(product => (
              <div className="product-card" key={product._id}>
                <img
                  src={product.image || 'https://via.placeholder.com/250'}
                  alt={product.name}
                />
                <h3>{product.name}</h3>
                <p>{product.description}</p>
                <h4>₹{product.price}</h4>
                <button onClick={() => addToCart(product._id)}>
  Add to Cart
</button>
              </div>
            ))}
          </div>
        )}
      </main>

      <footer>
        <p>© 2026 ShopEase. All rights reserved.</p>
      </footer>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/orders" element={<Orders />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
