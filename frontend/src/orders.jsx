
import { useEffect, useState } from 'react';
import axios from 'axios';

function Orders() {
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    const token = localStorage.getItem('token');

    axios.get('http://localhost:5002/api/orders/my-orders', {
      headers: {
        Authorization: `Bearer ${token}`
      }
    })
    .then(response => setOrders(response.data))
    .catch(error => console.log(error));
  }, []);

  return (
    <div className="products-section">
      <h2>My Orders</h2>

      {orders.length === 0 ? (
        <p>You haven't placed any orders yet.</p>
      ) : (
        orders.map(order => (
          <div className="product-card" key={order._id}>
            <h3>Order ID: {order._id}</h3>
            <p>Total: ₹{order.totalAmount}</p>
            <p>Status: {order.status}</p>

            {order.items.map((item, index) => (
              <p key={index}>
                {item.name} × {item.quantity} — ₹{item.price}
              </p>
            ))}
          </div>
        ))
      )}
    </div>
  );
}

export default Orders;
