const axios = require('axios');

const testSignup = async () => {
  try {
    const response = await axios.post('http://localhost:5000/api/auth/signup', {
      name: 'Test User',
      email: 'testuser@example.com',
      password: 'TestPass123!',
      address: '123 Test Street'
    });
    
    console.log('Signup successful:', response.data);
  } catch (error) {
    console.error('Signup failed:', error.response ? error.response.data : error.message);
  }
};

testSignup();