const Seguridad = require('../models/seguridad');

exports.login = async (req, res) => {
    try {
        const { usuario, clave } = req.body;

        if (!usuario || !clave) {
            return res.status(400).json({ 
                success: false,
                message: 'Usuario y contraseña son requeridos' 
            });
        }

        const usuarioValidado = await Seguridad.validarUsuario(usuario, clave);
        
        if (!usuarioValidado) {
            return res.status(401).json({ 
                success: false,
                message: 'Usuario o contraseña incorrectos' 
            });
        }
        
        // Establecer los datos del usuario en la sesión
        req.session.usuario = {
            idSeguridad: usuarioValidado.IdSeguridad,
            idEmpleado: usuarioValidado.IdEmpleado,
            nombre: usuarioValidado.strNombre,
            usuario: usuarioValidado.StrUsuario
        };

        // Guardar la sesión de forma explícita
        await new Promise((resolve, reject) => {
            req.session.save((err) => {
                if (err) {
                    reject(err);
                } else {
                    resolve();
                }
            });
        });

        res.json({ 
            success: true,
            message: 'Inicio de sesión exitoso',
            redirectTo: '/dashboard'
        });

    } catch (error) {
        console.error('Error en login:', error);
        res.status(500).json({ 
            success: false,
            message: 'Error interno del servidor'
        });
    }
};

exports.logout = (req, res) => {
    if (req.session) {
        req.session.destroy(() => {
            res.json({ 
                success: true,
                message: 'Sesión cerrada con éxito' 
            });
        });
    } else {
        res.json({ 
            success: true,
            message: 'No había sesión activa' 
        });
    }
};
