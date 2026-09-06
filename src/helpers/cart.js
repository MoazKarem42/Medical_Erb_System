const Cart = require("../models/cart.model");
const Product = require("../models/products.model");
const Coupon = require("../models/coupon.model");

//======================

const recalculateCartTotals = async (cart) => {
  cart.totalCartPrice = cart.products.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );

  if (cart.coupon) {
    const coupon = await Coupon.findById(cart.coupon);

    if (!coupon || coupon.expire < new Date()) {
      cart.coupon = undefined;
      cart.totalPriceAfterDiscount = cart.totalCartPrice;
    } else {
      cart.totalPriceAfterDiscount =
        cart.totalCartPrice - (cart.totalCartPrice * coupon.discount) / 100;
    }
  } else {
    cart.totalPriceAfterDiscount = cart.totalCartPrice;
  }
};

//==================  GET OR CREATE CART

const getOrCreateCart = async (userId) => {
  let cart = await Cart.findOne({ cartOwner: userId });

  if (!cart) {
    cart = new Cart({ cartOwner: userId, products: [] });
  }

  return cart;
};

module.exports = { recalculateCartTotals, getOrCreateCart };
