import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';

interface Store {
  id: number;
  name: string;
  averageRating: number;
  totalRatings: number;
}

interface Rating {
  id: number;
  rating: number;
  User: { name: string; email: string };
  Store: { name: string };
  createdAt: string;
}

const StoreOwnerDashboard: React.FC = () => {
  const { user, logout } = useAuth();
  const [stores, setStores] = useState<Store[]>([]);
  const [ratings, setRatings] = useState<Rating[]>([]);

  useEffect(() => {
    fetchStores();
    fetchRatings();
  }, [user]);

  const fetchStores = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/stores/my/stores');
      setStores(response.data);
    } catch (error) {
      console.error('Error fetching stores:', error);
    }
  };

  const fetchRatings = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/ratings/store-owner');
      setRatings(response.data);
    } catch (error) {
      console.error('Error fetching ratings:', error);
    }
  };

  return (
    <div>
      <nav>
        <ul>
          <li><a href="/store-owner">Dashboard</a></li>
          <li><button onClick={logout}>Logout</button></li>
        </ul>
      </nav>

      <h1>Store Owner Dashboard</h1>
      <p>Welcome, {user?.name}!</p>

      <h2>Your Stores</h2>
      <div className="store-list">
        {stores.map((store) => (
          <div key={store.id} className="store-item">
            <h3>{store.name}</h3>
            <p>Average Rating: {store.averageRating}</p>
            <p>Total Ratings: {store.totalRatings}</p>
          </div>
        ))}
      </div>

      <h2>Ratings for Your Stores</h2>
      <table className="table">
        <thead>
          <tr>
            <th>Store</th>
            <th>User</th>
            <th>Email</th>
            <th>Rating</th>
            <th>Date</th>
          </tr>
        </thead>
        <tbody>
          {ratings.map((rating) => (
            <tr key={rating.id}>
              <td>{rating.Store.name}</td>
              <td>{rating.User.name}</td>
              <td>{rating.User.email}</td>
              <td>{'★'.repeat(rating.rating)}{'☆'.repeat(5 - rating.rating)}</td>
              <td>{new Date(rating.createdAt).toLocaleDateString()}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default StoreOwnerDashboard;
