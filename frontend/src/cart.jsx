
import { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

function Cart() {
  const [cart, setCart] = useState({ items: [] });
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const token = localStorage.getItem('token');

  const fetchCart = async () => {
    try {
      const response = await axios.get(
        'http://localhost:5002/api/cart',
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setCart(response.data);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCart();
  }, []);

  const updateQuantity = async (productId, quantity) => {
    if (quantity < 1) return;

    try {
      const response = await axios.put(
        `http://localhost:5002/api/cart/${productId}`,
        { quantity },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setCart(response.data);
    } catch (error) {
      alert(error.response?.data?.message || 'Unable to update quantity');
    }
  };

  const removeProduct = async (productId) => {
    try {
      await axios.delete(
        `http://localhost:5002/api/cart/${productId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      fetchCart();
    } catch (error) {
      alert('Unable to remove product');
    }
  };

  const placeOrder = async () => {
    try {
      const response = await axios.post(
        'http://localhost:5002/api/orders',
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      alert(response.data.message || 'Order placed successfully!');
      navigate('/orders');
    } catch (error) {
      alert(error.response?.data?.message || 'Unable to place order');
    }
  };

  const total = cart.items.reduce((sum, item) => {
    return sum + (item.product?.price || 0) * item.quantity;
  }, 0);

  if (loading) return <h2>Loading cart...</h2>;

  return (
    <div className="products-section">
      <h2>My Shopping Cart</h2>

      {cart.items.length === 0 ? (
        <p>Your cart is empty.</p>
      ) : (
        <>
          <div className="product-grid">
            {cart.items.map(item => (
              <div className="product-card" key={item.product._id}>
                <img
                  src={item.product.image || 'https://via.placeholder.com/250'}
                  alt={item.product.name}
                />

                <h3>{item.product.name}</h3>
                <p>Price: ₹{item.product.price}</p>
                <p>Quantity: {item.quantity}</p>

                <button onClick={() =>
                  updateQuantity(item.product._id, item.quantity - 1)
                }>
                  -
                </button>

                <button onClick={() =>
                  updateQuantity(item.product._id, item.quantity + 1)
                }>
                  +
                </button>

                <button onClick={() =>
                  removeProduct(item.product._id)
                }>
                  Remove
                </button>
              </div>
            ))}
          </div>

          <h2>Total Amount: ₹{total}</h2>

          <button onClick={placeOrder}>
            Place Order
          </button>
        </>
      )}
    </div>
  );
}

export default Cart;
