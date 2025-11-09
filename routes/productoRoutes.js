const express = require('express');
const router = express.Router();
const productoController = require('../controllers/productoController');
const authController = require('../controllers/authController');


router.get('/', productoController.getAllProductos);
router.get('/:id', productoController.getProducto);
router.post('/', productoController.createProducto);
router.put('/:id', productoController.updateProducto);
router.delete('/:id', productoController.deleteProducto);

module.exports = router;