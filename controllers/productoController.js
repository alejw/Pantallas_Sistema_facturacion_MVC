const Producto = require('../models/producto');

exports.getAllProductos = async (req, res) => {
    try {
        console.log('Intentando obtener todos los productos');
        const productos = await Producto.getAll();
        
        if (!productos || !Array.isArray(productos)) {
            console.error('Error: Los productos no son un array:', productos);
            return res.status(500).json({ 
                success: false,
                message: 'Error al obtener los productos',
                error: 'Formato de datos inválido'
            });
        }

        console.log(`Se encontraron ${productos.length} productos`);
        res.json({
            success: true,
            data: productos,
            count: productos.length
        });
    } catch (error) {
        console.error('Error al obtener productos:', error);
        res.status(500).json({ 
            success: false,
            message: 'Error al obtener los productos',
            error: error.message 
        });
    }
};

exports.getProducto = async (req, res) => {
    try {
        const producto = await Producto.getById(req.params.id);
        if (!producto) {
            return res.status(404).json({ message: 'Producto no encontrado' });
        }
        res.json(producto);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.createProducto = async (req, res) => {
    try {
        const producto = new Producto(req.body);
        const result = await producto.save();
        res.status(201).json(result);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.updateProducto = async (req, res) => {
    try {
        const producto = new Producto({
            idProducto: req.params.id,
            ...req.body
        });
        const result = await producto.update();
        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Producto no encontrado' });
        }
        res.json(result);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.deleteProducto = async (req, res) => {
    try {
        const result = await Producto.delete(req.params.id);
        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Producto no encontrado' });
        }
        res.json({ message: 'Producto eliminado con éxito' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};