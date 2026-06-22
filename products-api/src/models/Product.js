const mongoose = require('mongoose');

const warehouseStockSchema = new mongoose.Schema(
  {
    warehouseId: {
      type: String,
      required: true,
      trim: true,
    },
    warehouseName: {
      type: String,
      trim: true,
    },
    quantity: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
    },
  },
  { _id: false }
);

const productSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Product title is required'],
      trim: true,
      index: true,
    },

    category: {
      type: String,
      required: [true, 'Category is required'],
      trim: true,
    },

    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: [0, 'Price must be non-negative'],
    },

    warehouses: {
      type: [warehouseStockSchema],
      default: [],
    },


    specifications: {
      type: Map,
      of: mongoose.Schema.Types.Mixed,
      default: {},
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
  }
);

productSchema.virtual('totalStock').get(function () {
  return this.warehouses.reduce((sum, w) => sum + (w.quantity || 0), 0);
});

productSchema.index({ title: 'text' });

module.exports = mongoose.model('Product', productSchema);
