import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useError } from '../context/ErrorContext';
import { useLoading } from '../context/LoadingContext';
import api from '../services/api';

interface Store {
  id: number;
  name: string;
  address: string;
  averageRating: number;
  userRating?: number;
}

const UserDashboard: React.FC = () => {
  const { user, logout } = useAuth();
  const [stores, setStores] = useState<Store[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      fetchStores();
    }
  }, [user]);

  const { showError } = useError();
  const { showLoading, hideLoading } = useLoading();

  const fetchStores = async () => {
    try {
      showLoading();
      const response = await api.get('/stores');
      setStores(response.data.stores);
    } catch (error: any) {
      showError(error.response?.data?.error || 'Error fetching stores');
    } finally {
      hideLoading();
    }
  };

  const filteredStores = stores.filter(store =>
    store.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    store.address.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleRating = async (storeId: number, rating: number) => {
    try {
      showLoading();
      await api.post('/ratings', { storeId, rating });
      await fetchStores(); // Refresh to get updated ratings
    } catch (error: any) {
      showError(error.response?.data?.error || 'Error submitting rating');
    } finally {
      hideLoading();
    }
  };

  const renderStars = (rating: number, interactive: boolean = false, storeId?: number) => {
    return (
      <div className="rating-stars">
        {[1, 2, 3, 4, 5].map((star) => (
          <span
            key={star}
            onClick={interactive ? () => handleRating(storeId!, star) : undefined}
            style={{ cursor: interactive ? 'pointer' : 'default' }}
          >
            {star <= rating ? '★' : '☆'}
          </span>
        ))}
      </div>
    );
  };

  return (
    <div>
      <nav>
        <ul>
          <li><Link to="/dashboard">Dashboard</Link></li>
          <li><Link to="/stores">Stores</Link></li>
          <li><button onClick={logout}>Logout</button></li>
        </ul>
      </nav>

      <h1>User Dashboard</h1>
      <p>Welcome, {user?.name}!</p>

      <h2>Stores</h2>
      <input
        type="text"
        placeholder="Search stores by name or address"
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        style={{ marginBottom: '20px', width: '100%', padding: '8px' }}
      />

      <div className="store-list">
        {filteredStores.map((store) => (
          <div key={store.id} className="store-item">
            <h3>{store.name}</h3>
            <p>{store.address}</p>
            <p>Average Rating: {renderStars(store.averageRating)}</p>
            <p>Your Rating: {store.userRating ? renderStars(store.userRating) : 'Not rated'}</p>
            <button onClick={() => navigate(`/stores/${store.id}`)}>View Details</button>
            <div>
              <p>Rate this store:</p>
              {renderStars(store.userRating || 0, true, store.id)}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default UserDashboard;
