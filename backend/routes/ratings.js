const express = require('express');
const { body, validationResult } = require('express-validator');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');
const Rating = require('../models/Rating');
const Store = require('../models/Store');
const User = require('../models/User');

const router = express.Router();

// Submit or update rating (Authenticated users)
router.post('/', authenticateToken, authorizeRoles('user'), [
  body('storeId').isInt().withMessage('Store ID must be an integer'),
  body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const { storeId, rating } = req.body;
    const userId = req.user.id;

    // Check if store exists
    const store = await Store.findByPk(storeId);
    if (!store) {
      return res.status(404).json({ error: 'Store not found' });
    }

    // Check if rating already exists
    const existingRating = await Rating.findOne({
      where: { userId, storeId },
    });

    if (existingRating) {
      // Update existing rating
      await existingRating.update({ rating });
      res.json({ message: 'Rating updated successfully', rating: existingRating });
    } else {
      // Create new rating
      const newRating = await Rating.create({
        userId,
        storeId,
        rating,
      });
      res.status(201).json({ message: 'Rating submitted successfully', rating: newRating });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get ratings for a store (Authenticated users)
router.get('/store/:storeId', authenticateToken, async (req, res) => {
  try {
    const storeId = req.params.storeId;

    // Check if store exists
    const store = await Store.findByPk(storeId);
    if (!store) {
      return res.status(404).json({ error: 'Store not found' });
    }

    const ratings = await Rating.findAll({
      where: { storeId },
      include: [
        {
          model: User,
          attributes: ['name', 'email'],
        },
      ],
      order: [['createdAt', 'DESC']],
    });

    res.json(ratings);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get user's ratings (Authenticated users)
router.get('/my', authenticateToken, async (req, res) => {
  try {
    const ratings = await Rating.findAll({
      where: { userId: req.user.id },
      include: [
        {
          model: Store,
          attributes: ['name', 'address'],
        },
      ],
      order: [['createdAt', 'DESC']],
    });

    res.json(ratings);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get ratings for store owner (Store owners)
router.get('/store-owner', authenticateToken, authorizeRoles('store_owner'), async (req, res) => {
  try {
    // Get stores owned by the user
    const stores = await Store.findAll({
      where: { ownerId: req.user.id },
      attributes: ['id', 'name'],
    });

    const storeIds = stores.map(store => store.id);

    const ratings = await Rating.findAll({
      where: { storeId: storeIds },
      include: [
        {
          model: User,
          attributes: ['name', 'email'],
        },
        {
          model: Store,
          attributes: ['name'],
        },
      ],
      order: [['createdAt', 'DESC']],
    });

    res.json(ratings);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
