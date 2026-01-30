import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';

interface Store {
  id: number;
  name: string;
  email: string;
  address: string;
  averageRating: number;
  userRating?: number;
}

interface Rating {
  id: number;
  rating: number;
  User: { name: string; email: string };
  createdAt: string;
}

const StoreDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user, logout } = useAuth();
  const [store, setStore] = useState<Store | null>(null);
  const [ratings, setRatings] = useState<Rating[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    if (id) {
      fetchStore();
      fetchRatings();
    }
  }, [id, user]);

  const fetchStore = async () => {
    try {
      const response = await axios.get(`http://localhost:5000/api/stores/${id}`);
      setStore(response.data);
    } catch (error) {
      console.error('Error fetching store:', error);
    }
  };

  const fetchRatings = async () => {
    try {
      const response = await axios.get(`http://localhost:5000/api/ratings/store/${id}`);
      setRatings(response.data);
    } catch (error) {
      console.error('Error fetching ratings:', error);
    }
  };

  const handleRating = async (rating: number) => {
    try {
      await axios.post('http://localhost:5000/api/ratings', { storeId: id, rating });
      fetchStore(); // Refresh store data
      fetchRatings(); // Refresh ratings
    } catch (error) {
      console.error('Error submitting rating:', error);
    }
  };

  const renderStars = (rating: number, interactive: boolean = false) => {
    return (
      <div className="rating-stars">
        {[1, 2, 3, 4, 5].map((star) => (
          <span
            key={star}
            onClick={interactive ? () => handleRating(star) : undefined}
            style={{ cursor: interactive ? 'pointer' : 'default' }}
          >
            {star <= rating ? '★' : '☆'}
          </span>
        ))}
      </div>
    );
  };

  if (!store) {
    return <div>Loading...</div>;
  }

  return (
    <div>
      <nav>
        <ul>
          <li><Link to={user?.role === 'admin' ? '/admin' : user?.role === 'store_owner' ? '/store-owner' : '/dashboard'}>Dashboard</Link></li>
          <li><Link to="/stores">Stores</Link></li>
          <li><button onClick={logout}>Logout</button></li>
        </ul>
      </nav>

      <h1>{store.name}</h1>
      <p>Email: {store.email}</p>
      <p>Address: {store.address}</p>
      <p>Average Rating: {renderStars(store.averageRating)}</p>

      {user?.role === 'user' && (
        <div>
          <p>Your Rating: {store.userRating ? renderStars(store.userRating) : 'Not rated'}</p>
          <div>
            <p>Rate this store:</p>
            {renderStars(store.userRating || 0, true)}
          </div>
        </div>
      )}

      <h2>Ratings</h2>
      <div>
        {ratings.map((rating) => (
          <div key={rating.id} style={{ border: '1px solid #ddd', padding: '10px', margin: '10px 0' }}>
            <p><strong>{rating.User.name}</strong> ({rating.User.email})</p>
            <p>Rating: {renderStars(rating.rating)}</p>
            <p>Date: {new Date(rating.createdAt).toLocaleDateString()}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default StoreDetails;
