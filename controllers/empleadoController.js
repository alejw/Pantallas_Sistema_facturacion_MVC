const Empleado = require('../models/empleado');

exports.getAllEmpleados = async (req, res) => {
    try {
        const empleados = await Empleado.getAll();
        res.json(empleados);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.getEmpleado = async (req, res) => {
    try {
        const empleado = await Empleado.getById(req.params.id);
        if (!empleado) {
            return res.status(404).json({ message: 'Empleado no encontrado' });
        }
        res.json(empleado);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.createEmpleado = async (req, res) => {
    try {
        const empleado = new Empleado(req.body);
        const result = await empleado.save();
        res.status(201).json(result);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.updateEmpleado = async (req, res) => {
    try {
        const empleado = new Empleado({
            idEmpleado: req.params.id,
            ...req.body
        });
        const result = await empleado.update();
        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Empleado no encontrado' });
        }
        res.json(result);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.deleteEmpleado = async (req, res) => {
    try {
        const result = await Empleado.delete(req.params.id);
        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Empleado no encontrado' });
        }
        res.json({ message: 'Empleado eliminado con éxito' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};