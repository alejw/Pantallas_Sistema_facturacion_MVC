const express = require('express');
const router = express.Router();
const viewController = require('../controllers/viewController');
const authController = require('../controllers/authController');

// Rutas públicas
router.get('/', (req, res) => res.redirect('/login'));
router.get('/login', viewController.getLogin);

// Rutas protegidas

router.get('/dashboard', viewController.getDashboard);
router.get('/empleados', viewController.getEmpleados);
router.get('/productos', viewController.getProductos);
router.get('/clientes', viewController.getClientes);

module.exports = router;