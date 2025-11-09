const sql = require('mssql');
require('dotenv').config();

const config = {
    server: 'LAPTOP-9PBV2AJR\\SQLEXPRESS',  // Tu servidor SQL Server
    authentication: {
        type: 'default',
        options: {
            userName: 'Alejo1234',
            password: 'Alejo1234'
        }
    },
    database: 'DBFACTURAS',
    options: {
        encrypt: false,  // Cambiado a false para conexión local
        trustServerCertificate: true,
        enableArithAbort: true
    },
    pool: {
        max: 10,
        min: 0,
        idleTimeoutMillis: 30000
    }
};

const pool = new sql.ConnectionPool(config);

// Conectar al iniciar la aplicación
pool.connect().catch(err => console.log('Error de conexión:', err));

// Exportar el pool y una función helper para queries
module.exports = {
    pool,
    query: async (text, params) => {
        try {
            const request = pool.request();
            
            // Agregar parámetros si existen
            if (params) {
                Object.keys(params).forEach(key => {
                    request.input(key, params[key]);
                });
            }
            
            const result = await request.query(text);
            return result;
        } catch (err) {
            console.error('Error ejecutando query:', err);
            throw err;
        }
    }
};