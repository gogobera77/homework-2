const Product = require('../models/Product');



const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);


const getAllProducts = asyncHandler(async (req, res) => {
  const products = await Product.find().sort({ createdAt: -1 });
  res.json({ success: true, count: products.length, data: products });
});


const getProductById = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);

  if (!product) {
    return res.status(404).json({ success: false, message: 'Product not found' });
  }

  res.json({ success: true, data: product });
});


const createProduct = asyncHandler(async (req, res) => {
  const { title, category, price, warehouses, specifications } = req.body;

  const product = await Product.create({
    title,
    category,
    price,
    warehouses: warehouses || [],
    specifications: specifications || {},
  });

  res.status(201).json({ success: true, data: product });
});


const updateSpecifications = asyncHandler(async (req, res) => {
  const { specifications } = req.body;

  if (!specifications || typeof specifications !== 'object') {
    return res.status(400).json({
      success: false,
      message: '`specifications` object is required in request body',
    });
  }


  const setPayload = {};
  for (const [key, value] of Object.entries(specifications)) {
    setPayload[`specifications.${key}`] = value;
  }

  const product = await Product.findByIdAndUpdate(
    req.params.id,
    { $set: setPayload },
    { new: true, runValidators: true }
  );

  if (!product) {
    return res.status(404).json({ success: false, message: 'Product not found' });
  }

  res.json({ success: true, data: product });
});


const searchProducts = asyncHandler(async (req, res) => {
  const {
    title,
    category,
    minPrice,
    maxPrice,
    sortBy = 'createdAt',
    order = 'desc',
  } = req.query;


  const page  = Math.max(1, parseInt(req.query.page,  10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 10));
  const skip  = (page - 1) * limit;


  const filter = {};

  if (title) {

    filter.title = { $regex: title, $options: 'i' };
  }

  if (category) {
    filter.category = { $regex: category, $options: 'i' };
  }

  if (minPrice !== undefined || maxPrice !== undefined) {
    filter.price = {};
    if (minPrice !== undefined) filter.price.$gte = Number(minPrice);
    if (maxPrice !== undefined) filter.price.$lte = Number(maxPrice);
  }


  const allowedSortFields = ['createdAt', 'updatedAt', 'price', 'title'];
  const sortField = allowedSortFields.includes(sortBy) ? sortBy : 'createdAt';
  const sortDir   = order === 'asc' ? 1 : -1;


  const [products, total] = await Promise.all([
    Product.find(filter)
      .sort({ [sortField]: sortDir })
      .skip(skip)
      .limit(limit),
    Product.countDocuments(filter),
  ]);

  res.json({
    success: true,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      hasNextPage: page * limit < total,
      hasPrevPage: page > 1,
    },
    data: products,
  });
});

module.exports = {
  getAllProducts,
  getProductById,
  createProduct,
  updateSpecifications,
  searchProducts,
};
