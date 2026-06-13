import Product from '../models/Product.js';
import Order from '../models/Order.js';

const addOrder = async (req, res) => {
  try {
    const { productId, quantity, total } = req.body;
    const userId = req.user._id;
    const product = await Product.findById({_id: productId});
    if (!product) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }
    // If product has zero stock, return explicit out-of-stock error
    if (product.stock === 0) {
      return res.status(400).json({ success: false, message: "Product out of stock" });
    }

    if (product.stock < quantity) {
      return res.status(400).json({ success: false, message: "Insufficient stock" });
    } else {
      product.stock -= parseInt(quantity);
      await product.save();
    }
    const orderObj = new Order ({
        customer : userId,
        product : productId,
        quantity : quantity,
        totalPrice : total
    })
    await orderObj.save();
    return res.status(201).json({ success: true, message: "Order placed successfully"});  

  } catch (error) {
    console.error("Add Order Error:", error);
    return res.status(500).json({ success: false, message: "Server Error while placing order" });
  }
}

const getOrders = async (req, res) => {
    try {
        const userId = req.user._id;
        let query = {};
        if (req.user.role === 'customer') {
            query = { customer: userId };
        }
        const orders =  await Order.find(query).populate({path: 'product', populate:{
            path: 'categoryId',
          select: 'categoryName'
        }, select: 'name price'}).populate('customer', 'name email');
        return  res.status(200).json({ success: true, orders });
    } catch (error) {
        console.error("Get Orders Error:", error);
        return res.status(500).json({ success: false, message: "Server Error while fetching orders" });
    }
}

export { addOrder , getOrders};