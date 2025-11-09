const db = require('../config/database');
const sql = require('mssql');

class Cliente {
    constructor(cliente) {
        this.idCliente = cliente.idCliente;
        this.strNombre = cliente.strNombre;
        this.numDocumento = cliente.numDocumento;
        this.strDireccion = cliente.strDireccion;
        this.strTelefono = cliente.strTelefono;
        this.strEmail = cliente.strEmail;
        this.dtmFechaModifica = cliente.dtmFechaModifica;
        this.strUsuarioModifica = cliente.strUsuarioModifica;
    }

    static async getAll() {
        try {
            const pool = await db.pool;
            const result = await pool.request().query('SELECT * FROM TBLCLIENTES');
            return result.recordset;
        } catch (error) {
            console.error('Error en getAll:', error);
            throw error;
        }
    }

    static async getById(id) {
        try {
            const pool = await db.pool;
            const result = await pool.request()
                .input('id', sql.Int, id)
                .query('SELECT * FROM TBLCLIENTES WHERE IdCliente = @id');
            return result.recordset[0];
        } catch (error) {
            console.error('Error en getById:', error);
            throw error;
        }
    }

    async save() {
        try {
            const pool = await db.pool;
            const result = await pool.request()
                .input('nombre', sql.VarChar, this.strNombre)
                .input('documento', sql.VarChar, this.numDocumento)
                .input('direccion', sql.VarChar, this.strDireccion)
                .input('telefono', sql.VarChar, this.strTelefono)
                .input('email', sql.VarChar, this.strEmail)
                .input('usuario', sql.VarChar, this.strUsuarioModifica)
                .query(`
                    INSERT INTO TBLCLIENTES 
                    (StrNombre, NumDocumento, StrDireccion, StrTelefono, StrEmail, DtmFechaModifica, StrUsuarioModifica) 
                    VALUES 
                    (@nombre, @documento, @direccion, @telefono, @email, GETDATE(), @usuario)
                `);
            return result;
        } catch (error) {
            console.error('Error en save:', error);
            throw error;
        }
    }

    async update() {
        try {
            const pool = await db.pool;
            const result = await pool.request()
                .input('id', sql.Int, this.idCliente)
                .input('nombre', sql.VarChar, this.strNombre)
                .input('documento', sql.VarChar, this.numDocumento)
                .input('direccion', sql.VarChar, this.strDireccion)
                .input('telefono', sql.VarChar, this.strTelefono)
                .input('email', sql.VarChar, this.strEmail)
                .input('usuario', sql.VarChar, this.strUsuarioModifica)
                .query(`
                    UPDATE TBLCLIENTES 
                    SET StrNombre = @nombre, 
                        NumDocumento = @documento, 
                        StrDireccion = @direccion, 
                        StrTelefono = @telefono, 
                        StrEmail = @email, 
                        DtmFechaModifica = GETDATE(), 
                        StrUsuarioModifica = @usuario 
                    WHERE IdCliente = @id
                `);
            return result;
        } catch (error) {
            console.error('Error en update:', error);
            throw error;
        }
    }

    static async delete(id) {
        try {
            const pool = await db.pool;
            const result = await pool.request()
                .input('id', sql.Int, id)
                .query('DELETE FROM TBLCLIENTES WHERE IdCliente = @id');
            return result;
        } catch (error) {
            console.error('Error en delete:', error);
            throw error;
        }
    }
}

module.exports = Cliente;