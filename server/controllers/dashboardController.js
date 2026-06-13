import Product from '../models/Product.js';
import Order from '../models/Order.js';

const LOW_STOCK_THRESHOLD = 5;

const getData = async (req, res) => {
  try {
    const totalProducts = await Product.countDocuments({ isDeleted: false });

    const stockResult = await Product.aggregate([
      { $match: { isDeleted: false } },
      {
        $group: {
          _id: null,
          totalStock: { $sum: '$stock' },
        },
      },
    ]);
    const totalStock = stockResult[0]?.totalStock || 0;

    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date();
    endOfDay.setHours(23, 59, 59, 999);

    const ordersToday = await Order.countDocuments({
      orderDate: { $gte: startOfDay, $lte: endOfDay },
    });

    const revenueResult = await Order.aggregate([
      {
        $match: {
          orderDate: { $gte: startOfDay, $lte: endOfDay },
        },
      },
      {
        $group: {
          _id: null,
          revenue: { $sum: '$totalPrice' },
        },
      },
    ]);
    const revenue = revenueResult[0]?.revenue || 0;

    const outOfStock = await Product.find({ isDeleted: false, stock: 0 })
      .populate('categoryId', 'name')
      .select('name stock categoryId')
      .sort({ name: 1 });

    const outOfStockWithCategoryName = outOfStock.map((product) => ({
      ...product.toObject(),
      categoryName: product.categoryId?.name || 'Uncategorized',
    }));

    const lowStock = await Product.find({
      isDeleted: false,
      stock: { $gt: 0, $lte: LOW_STOCK_THRESHOLD },
    })
      .populate('categoryId', 'name')
      .select('name stock categoryId')
      .sort({ stock: 1, name: 1 });

    const lowStockWithCategoryName = lowStock.map((product) => ({
      ...product.toObject(),
      categoryName: product.categoryId?.name || 'Uncategorized',
    }));

    const highestSaleAggregation = await Order.aggregate([
      {
        $group: {
          _id: '$product',
          totalUnitsSold: { $sum: '$quantity' },
        },
      },
      { $sort: { totalUnitsSold: -1 } },
      { $limit: 1 },
    ]);

    let highestSaleproduct = null;
    if (highestSaleAggregation.length > 0) {
      const highestSaleProductId = highestSaleAggregation[0]._id;
      const highestSaleProduct = await Product.findById(highestSaleProductId)
        .populate('categoryId', 'name')
        .select('name stock categoryId');

      if (highestSaleProduct) {
        highestSaleproduct = {
          ...highestSaleProduct.toObject(),
          categoryName: highestSaleProduct.categoryId?.name || 'Uncategorized',
          totalUnitsSold: highestSaleAggregation[0].totalUnitsSold,
        };
      }
    }

    return res.json({
      totalProducts,
      totalStock,
      ordersToday,
      revenue,
      outOfStock: outOfStockWithCategoryName,
      highestSaleproduct,
      lowStock: lowStockWithCategoryName,
    });
  } catch (error) {
    console.error('Dashboard data error:', error);
    return res.status(500).json({ success: false, message: 'Failed to load dashboard data' });
  }
};

export { getData };