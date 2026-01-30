const express = require('express');
const { body, validationResult } = require('express-validator');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');
const User = require('../models/User');
const Store = require('../models/Store');
const Rating = require('../models/Rating');
const { Op } = require('sequelize');

const router = express.Router();

// Get all stores (Authenticated users)
router.get('/', authenticateToken, async (req, res) => {
  try {
    console.log('GET /stores - User:', req.user?.id);
    const { name, address, page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    const where = {};
    if (name) where.name = { [Op.iLike]: `%${name}%` };
    if (address) where.address = { [Op.iLike]: `%${address}%` };

    const stores = await Store.findAndCountAll({
      where,
      limit: parseInt(limit),
      offset: parseInt(offset),
      attributes: ['id', 'name', 'email', 'address'],
      include: [
        {
          model: User,
          as: 'User',
          attributes: ['name'],
        }
      ],
      distinct: true,
    });

    // Calculate average rating for each store
    const storesWithRating = await Promise.all(
      stores.rows.map(async (store) => {
        const ratings = await Rating.findAll({
          where: { storeId: store.id },
          attributes: ['rating'],
        });
        const averageRating = ratings.length > 0 ? ratings.reduce((sum, r) => sum + r.rating, 0) / ratings.length : 0;
        return {
          ...store.toJSON(),
          averageRating: parseFloat(averageRating.toFixed(1)),
        };
      })
    );

    res.json({
      stores: storesWithRating,
      total: stores.count,
      page: parseInt(page),
      totalPages: Math.ceil(stores.count / parseInt(limit)),
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get store by ID (Authenticated users)
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const store = await Store.findByPk(req.params.id, {
      attributes: ['id', 'name', 'email', 'address'],
      include: [
        {
          model: User,
          as: 'User',
          attributes: ['name'],
        },
      ],
    });

    if (!store) {
      return res.status(404).json({ error: 'Store not found' });
    }

    // Calculate average rating
    const ratings = await Rating.findAll({
      where: { storeId: store.id },
      attributes: ['rating'],
    });
    const averageRating = ratings.length > 0 ? ratings.reduce((sum, r) => sum + r.rating, 0) / ratings.length : 0;

    // Get user's rating if exists
    let userRating = null;
    if (req.user) {
      const rating = await Rating.findOne({
        where: { storeId: store.id, userId: req.user.id },
        attributes: ['rating'],
      });
      userRating = rating ? rating.rating : null;
    }

    res.json({
      ...store.toJSON(),
      averageRating: parseFloat(averageRating.toFixed(1)),
      userRating,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Create store (Admin only)
router.post('/', authenticateToken, authorizeRoles('admin'), [
  body('name').notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('Invalid email format'),
  body('address').isLength({ max: 400 }).withMessage('Address must be less than 400 characters'),
  body('ownerId').isInt().withMessage('Owner ID must be an integer'),
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const { name, email, address, ownerId } = req.body;

    // Check if store already exists
    const existingStore = await Store.findOne({ where: { email } });
    if (existingStore) {
      return res.status(400).json({ error: 'Store already exists' });
    }

    // Check if owner exists and is a store owner
    const owner = await User.findByPk(ownerId);
    if (!owner || owner.role !== 'store_owner') {
      return res.status(400).json({ error: 'Invalid owner' });
    }

    // Create store
    const store = await Store.create({
      name,
      email,
      address,
      ownerId,
    });

    res.status(201).json({ message: 'Store created successfully', store });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get stores owned by current user (Store owners)
router.get('/my/stores', authenticateToken, authorizeRoles('store_owner'), async (req, res) => {
  try {
    const stores = await Store.findAll({
      where: { ownerId: req.user.id },
      attributes: ['id', 'name', 'email', 'address'],
      include: [
        {
          model: Rating,
          attributes: ['rating'],
          required: false,
        },
      ],
    });

    // Calculate average rating for each store
    const storesWithRating = stores.map(store => {
      const ratings = store.Ratings || [];
      const averageRating = ratings.length > 0 ? ratings.reduce((sum, r) => sum + r.rating, 0) / ratings.length : 0;
      return {
        ...store.toJSON(),
        averageRating: parseFloat(averageRating.toFixed(1)),
        totalRatings: ratings.length,
      };
    });

    res.json(storesWithRating);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
