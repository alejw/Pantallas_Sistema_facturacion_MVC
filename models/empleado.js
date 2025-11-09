const db = require('../config/database');
const sql = require('mssql');

class Empleado {
    constructor(empleado) {
        this.idEmpleado = empleado.idEmpleado;
        this.strNombre = empleado.strNombre;
        this.numDocumento = empleado.numDocumento;
        this.strDireccion = empleado.strDireccion;
        this.strTelefono = empleado.strTelefono;
        this.strEmail = empleado.strEmail;
        this.idRolEmpleado = empleado.idRolEmpleado;
        this.dtmIngreso = empleado.dtmIngreso;
        this.dtmRetiro = empleado.dtmRetiro;
        this.strDatosAdicionales = empleado.strDatosAdicionales;
        this.dtmFechaModifica = empleado.dtmFechaModifica;
        this.strUsuarioModifico = empleado.strUsuarioModifico;
    }

    static async getAll() {
        try {
            const pool = await db.pool;
            const result = await pool.request().query('SELECT * FROM TBLEMPLEADO');
            return result.recordset;
        } catch (error) {
            console.error('Error en getAll empleados:', error);
            throw error;
        }
    }

    static async getById(id) {
        try {
            const pool = await db.pool;
            const result = await pool.request()
                .input('id', sql.Int, id)
                .query('SELECT * FROM TBLEMPLEADO WHERE IdEmpleado = @id');
            return result.recordset[0];
        } catch (error) {
            console.error('Error en getById empleado:', error);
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
                .input('rolEmpleado', sql.Int, this.idRolEmpleado)
                .input('ingreso', sql.DateTime, this.dtmIngreso)
                .input('retiro', sql.DateTime, this.dtmRetiro)
                .input('datosAdicionales', sql.VarChar, this.strDatosAdicionales)
                .input('usuario', sql.VarChar, this.strUsuarioModifico)
                .query(`
                    INSERT INTO TBLEMPLEADO 
                    (strNombre, NumDocumento, StrDireccion, StrTelefono, 
                    StrEmail, IdRolEmpleado, DtmIngreso, DtmRetiro, 
                    strDatosAdicionales, DtmFechaModifica, StrUsuarioModifico) 
                    VALUES 
                    (@nombre, @documento, @direccion, @telefono,
                    @email, @rolEmpleado, @ingreso, @retiro,
                    @datosAdicionales, GETDATE(), @usuario)
                `);
            return result;
        } catch (error) {
            console.error('Error en save empleado:', error);
            throw error;
        }
    }

    async update() {
        try {
            const pool = await db.pool;
            const result = await pool.request()
                .input('id', sql.Int, this.idEmpleado)
                .input('nombre', sql.VarChar, this.strNombre)
                .input('documento', sql.VarChar, this.numDocumento)
                .input('direccion', sql.VarChar, this.strDireccion)
                .input('telefono', sql.VarChar, this.strTelefono)
                .input('email', sql.VarChar, this.strEmail)
                .input('rolEmpleado', sql.Int, this.idRolEmpleado)
                .input('ingreso', sql.DateTime, this.dtmIngreso)
                .input('retiro', sql.DateTime, this.dtmRetiro)
                .input('datosAdicionales', sql.VarChar, this.strDatosAdicionales)
                .input('usuario', sql.VarChar, this.strUsuarioModifico)
                .query(`
                    UPDATE TBLEMPLEADO 
                    SET strNombre = @nombre,
                        NumDocumento = @documento,
                        StrDireccion = @direccion,
                        StrTelefono = @telefono,
                        StrEmail = @email,
                        IdRolEmpleado = @rolEmpleado,
                        DtmIngreso = @ingreso,
                        DtmRetiro = @retiro,
                        strDatosAdicionales = @datosAdicionales,
                        DtmFechaModifica = GETDATE(),
                        StrUsuarioModifico = @usuario
                    WHERE IdEmpleado = @id
                `);
            return result;
        } catch (error) {
            console.error('Error en update empleado:', error);
            throw error;
        }
    }

    static async delete(id) {
        try {
            const pool = await db.pool;
            const result = await pool.request()
                .input('id', sql.Int, id)
                .query('DELETE FROM TBLEMPLEADO WHERE IdEmpleado = @id');
            return result;
        } catch (error) {
            console.error('Error en delete empleado:', error);
            throw error;
        }
    }
}

module.exports = Empleado;