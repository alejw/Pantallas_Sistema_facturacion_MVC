const db = require('../config/database');
const bcrypt = require('bcryptjs');
const sql = require('mssql');

class Seguridad {
    constructor(seguridad) {
        this.idSeguridad = seguridad.idSeguridad;
        this.idEmpleado = seguridad.idEmpleado;
        this.strUsuario = seguridad.strUsuario;
        this.strClave = seguridad.strClave;
        this.dtmFechaModifica = seguridad.dtmFechaModifica;
        this.strUsuarioModifico = seguridad.strUsuarioModifico;
    }

    static async validarUsuario(usuario, clave) {
        try {
            console.log('Intentando validar usuario:', usuario);
            
            const pool = await db.pool;
            const request = pool.request();
            
            // Limpiamos y normalizamos el usuario
            const usuarioLimpio = usuario.trim().toLowerCase();
            request.input('usuario', sql.VarChar(50), usuarioLimpio);
            
            const query = `
                SELECT TOP 1 s.IdSeguridad, s.IdEmpleado, s.StrUsuario, s.StrClave, 
                       s.DtmFechaModifica, s.StrUsuarioModifico, e.strNombre 
                FROM dbo.TBLSEGURIDAD s 
                INNER JOIN dbo.TBLEMPLEADO e ON s.IdEmpleado = e.IdEmpleado 
                WHERE LOWER(s.StrUsuario) = LOWER(@usuario)
            `;
            
            console.log('Ejecutando query:', query);
            const result = await request.query(query);
            
            console.log('Resultado de la consulta:', {
                tieneRecordset: !!result.recordset,
                numeroRegistros: result.recordset ? result.recordset.length : 0
            });
            
            if (!result.recordset || result.recordset.length === 0) {
                console.log('No se encontró el usuario:', usuario);
                return null;
            }
            
            const usuarioEncontrado = result.recordset[0];
            console.log('Usuario encontrado en BD:', {
                usuarioEncontrado: usuarioEncontrado.StrUsuario,
                tieneIdSeguridad: !!usuarioEncontrado.IdSeguridad,
                tieneIdEmpleado: !!usuarioEncontrado.IdEmpleado
            });
            
            // Comparamos la clave sin espacios extras
            if (clave.trim() === usuarioEncontrado.StrClave.trim()) {
                console.log('Autenticación exitosa para:', usuarioEncontrado.StrUsuario);
                return {
                    IdSeguridad: usuarioEncontrado.IdSeguridad,
                    IdEmpleado: usuarioEncontrado.IdEmpleado,
                    StrUsuario: usuarioEncontrado.StrUsuario,
                    strNombre: usuarioEncontrado.strNombre
                };
            }
            
            console.log('Contraseña incorrecta para el usuario:', usuario);
            return null;
        } catch (error) {
            console.error('Error en validación de usuario:', error);
            throw error;
        }
    }

    async save() {
        try {
            const hashedPassword = await bcrypt.hash(this.strClave, 10);
            const result = await db.query(
                'INSERT INTO TBLSEGURIDAD (IdEmpleado, StrUsuario, StrClave, DtmFechaModifica, StrUsuarioModifico) VALUES (@idEmpleado, @strUsuario, @strClave, GETDATE(), @strUsuarioModifico)',
                {
                    idEmpleado: this.idEmpleado,
                    strUsuario: this.strUsuario,
                    strClave: hashedPassword,
                    strUsuarioModifico: this.strUsuarioModifico
                }
            );
            return result;
        } catch (error) {
            throw error;
        }
    }

    async update() {
        try {
            let query = 'UPDATE TBLSEGURIDAD SET IdEmpleado = ?, StrUsuario = ?, DtmFechaModifica = NOW(), StrUsuarioModifico = ?';
            let params = [this.idEmpleado, this.strUsuario, this.strUsuarioModifico];

            if (this.strClave) {
                const hashedPassword = await bcrypt.hash(this.strClave, 10);
                query += ', StrClave = ?';
                params.push(hashedPassword);
            }

            query += ' WHERE IdSeguridad = ?';
            params.push(this.idSeguridad);

            const [result] = await db.query(query, params);
            return result;
        } catch (error) {
            throw error;
        }
    }
}

module.exports = Seguridad;