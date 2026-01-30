import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';

interface Store {
  id: number;
  name: string;
  address: string;
  averageRating: number;
  userRating?: number;
}

const StoreList: React.FC = () => {
  const { user, logout } = useAuth();
  const [stores, setStores] = useState<Store[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetchStores();
  }, [user]);

  const fetchStores = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/stores');
      setStores(response.data.stores);
    } catch (error) {
      console.error('Error fetching stores:', error);
    }
  };

  const filteredStores = stores.filter(store =>
    store.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    store.address.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleRating = async (storeId: number, rating: number) => {
    try {
      await axios.post('http://localhost:5000/api/ratings', { storeId, rating });
      fetchStores(); // Refresh to get updated ratings
    } catch (error) {
      console.error('Error submitting rating:', error);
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
          <li><Link to={user?.role === 'admin' ? '/admin' : user?.role === 'store_owner' ? '/store-owner' : '/dashboard'}>Dashboard</Link></li>
          <li><Link to="/stores">Stores</Link></li>
          <li><button onClick={logout}>Logout</button></li>
        </ul>
      </nav>

      <h1>Stores</h1>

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
            {user?.role === 'user' && (
              <>
                <p>Your Rating: {store.userRating ? renderStars(store.userRating) : 'Not rated'}</p>
                <div>
                  <p>Rate this store:</p>
                  {renderStars(store.userRating || 0, true, store.id)}
                </div>
              </>
            )}
            <button onClick={() => navigate(`/stores/${store.id}`)}>View Details</button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default StoreList;
