exports.getLogin = (req, res) => {
    if (req.session.usuario) {
        return res.redirect('/dashboard');
    }
    res.render('login');
};

exports.getDashboard = (req, res) => {
    if (!req.session.usuario) {
        return res.redirect('/login');
    }
    res.render('dashboard', { usuario: req.session.usuario });
};

exports.getEmpleados = (req, res) => {
    if (!req.session.usuario) {
        return res.redirect('/login');
    }
    res.render('empleados/index', { usuario: req.session.usuario });
};

exports.getProductos = (req, res) => {
    if (!req.session.usuario) {
        return res.redirect('/login');
    }
    res.render('productos/index', { usuario: req.session.usuario });
};

exports.getClientes = (req, res) => {
    if (!req.session.usuario) {
        return res.redirect('/login');
    }
    res.render('clientes/index', { usuario: req.session.usuario });
};