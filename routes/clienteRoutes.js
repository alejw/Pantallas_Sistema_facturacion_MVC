const express = require('express');
const router = express.Router();
const clienteController = require('../controllers/clienteController');
const authController = require('../controllers/authController');



router.get('/', clienteController.getAllClientes);
router.get('/:id', clienteController.getCliente);
router.post('/', clienteController.createCliente);
router.put('/:id', clienteController.updateCliente);
router.delete('/:id', clienteController.deleteCliente);

module.exports = router;