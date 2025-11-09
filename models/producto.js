const db = require('../config/database');
const sql = require('mssql');

class Producto {
    constructor(producto) {
        this.idProducto = producto.idProducto;
        this.strNombre = producto.strNombre;
        this.strCodigo = producto.strCodigo;
        this.numPrecioCompra = producto.numPrecioCompra;
        this.numPrecioVenta = producto.numPrecioVenta;
        this.idCategoria = producto.idCategoria;
        this.strDetalle = producto.strDetalle;
        this.strFoto = producto.strFoto;
        this.numStock = producto.numStock;
        this.dtmFechaModifica = producto.dtmFechaModifica;
        this.strUsuarioModifica = producto.strUsuarioModifica;
    }

    static async getAll() {
        try {
            const pool = await db.pool;
            const result = await pool.request().query('SELECT * FROM TBLPRODUCTO');
            return result.recordset;
        } catch (error) {
            console.error('Error en getAll productos:', error);
            throw error;
        }
    }

    static async getById(id) {
        try {
            const pool = await db.pool;
            const result = await pool.request()
                .input('id', sql.Int, id)
                .query('SELECT * FROM TBLPRODUCTO WHERE IdProducto = @id');
            return result.recordset[0];
        } catch (error) {
            console.error('Error en getById producto:', error);
            throw error;
        }
    }

    async save() {
        try {
            const pool = await db.pool;
            const result = await pool.request()
                .input('nombre', sql.VarChar, this.strNombre)
                .input('codigo', sql.VarChar, this.strCodigo)
                .input('precioCompra', sql.Decimal(18,2), this.numPrecioCompra)
                .input('precioVenta', sql.Decimal(18,2), this.numPrecioVenta)
                .input('categoria', sql.Int, this.idCategoria)
                .input('detalle', sql.VarChar, this.strDetalle)
                .input('foto', sql.VarChar, this.strFoto)
                .input('stock', sql.Int, this.numStock)
                .input('usuario', sql.VarChar, this.strUsuarioModifica)
                .query(`
                    INSERT INTO TBLPRODUCTO 
                    (StrNombre, StrCodigo, NumPrecioCompra, NumPrecioVenta, 
                    IdCategoria, StrDetalle, strFoto, NumStock, 
                    DtmFechaModifica, StrUsuarioModifica) 
                    VALUES 
                    (@nombre, @codigo, @precioCompra, @precioVenta,
                    @categoria, @detalle, @foto, @stock,
                    GETDATE(), @usuario)
                `);
            return result;
        } catch (error) {
            console.error('Error en save producto:', error);
            throw error;
        }
    }

    async update() {
        try {
            const pool = await db.pool;
            const result = await pool.request()
                .input('id', sql.Int, this.idProducto)
                .input('nombre', sql.VarChar, this.strNombre)
                .input('codigo', sql.VarChar, this.strCodigo)
                .input('precioCompra', sql.Decimal(18,2), this.numPrecioCompra)
                .input('precioVenta', sql.Decimal(18,2), this.numPrecioVenta)
                .input('categoria', sql.Int, this.idCategoria)
                .input('detalle', sql.VarChar, this.strDetalle)
                .input('foto', sql.VarChar, this.strFoto)
                .input('stock', sql.Int, this.numStock)
                .input('usuario', sql.VarChar, this.strUsuarioModifica)
                .query(`
                    UPDATE TBLPRODUCTO 
                    SET StrNombre = @nombre, 
                        StrCodigo = @codigo, 
                        NumPrecioCompra = @precioCompra, 
                        NumPrecioVenta = @precioVenta, 
                        IdCategoria = @categoria, 
                        StrDetalle = @detalle, 
                        strFoto = @foto, 
                        NumStock = @stock, 
                        DtmFechaModifica = GETDATE(), 
                        StrUsuarioModifica = @usuario 
                    WHERE IdProducto = @id
                `);
            return result;
        } catch (error) {
            console.error('Error en update producto:', error);
            throw error;
        }
    }

    static async delete(id) {
        try {
            const pool = await db.pool;
            const result = await pool.request()
                .input('id', sql.Int, id)
                .query('DELETE FROM TBLPRODUCTO WHERE IdProducto = @id');
            return result;
        } catch (error) {
            console.error('Error en delete producto:', error);
            throw error;
        }
    }
}

module.exports = Producto;