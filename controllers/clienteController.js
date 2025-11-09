const Cliente = require('../models/cliente');

exports.getAllClientes = async (req, res) => {
    try {
        console.log('Intentando obtener todos los clientes');
        const clientes = await Cliente.getAll();
        
        if (!clientes || !Array.isArray(clientes)) {
            console.error('Error: Los clientes no son un array:', clientes);
            return res.status(500).json({ 
                success: false,
                message: 'Error al obtener los clientes',
                error: 'Formato de datos inválido'
            });
        }

        console.log(`Se encontraron ${clientes.length} clientes`);
        res.json({
            success: true,
            data: clientes,
            count: clientes.length
        });
    } catch (error) {
        console.error('Error al obtener clientes:', error);
        res.status(500).json({ 
            success: false,
            message: 'Error al obtener los clientes',
            error: error.message 
        });
    }
};

exports.getCliente = async (req, res) => {
    try {
        const cliente = await Cliente.getById(req.params.id);
        if (!cliente) {
            return res.status(404).json({ message: 'Cliente no encontrado' });
        }
        res.json(cliente);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.createCliente = async (req, res) => {
    try {
        const cliente = new Cliente(req.body);
        const result = await cliente.save();
        res.status(201).json(result);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.updateCliente = async (req, res) => {
    try {
        const cliente = new Cliente({
            idCliente: req.params.id,
            ...req.body
        });
        const result = await cliente.update();
        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Cliente no encontrado' });
        }
        res.json(result);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.deleteCliente = async (req, res) => {
    try {
        const result = await Cliente.delete(req.params.id);
        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Cliente no encontrado' });
        }
        res.json({ message: 'Cliente eliminado con éxito' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};