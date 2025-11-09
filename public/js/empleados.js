document.addEventListener('DOMContentLoaded', () => {
    loadEmpleados();
    setupEventListeners();
});

let editingId = null;

function setupEventListeners() {
    document.getElementById('saveEmpleado').addEventListener('click', saveEmpleado);
    document.getElementById('empleadoModal').addEventListener('hidden.bs.modal', clearForm);
}

async function loadEmpleados() {
    try {
        const response = await fetch('/api/empleados');
        const empleados = await response.json();
        const tbody = document.getElementById('empleadosTableBody');
        tbody.innerHTML = '';
        
        empleados.forEach(empleado => {
            tbody.innerHTML += `
                <tr>
                    <td>${empleado.IdEmpleado}</td>
                    <td>${empleado.strNombre}</td>
                    <td>${empleado.NumDocumento}</td>
                    <td>${empleado.StrTelefono || '-'}</td>
                    <td>${empleado.StrEmail || '-'}</td>
                    <td>${getRolName(empleado.IdRolEmpleado)}</td>
                    <td>
                        <button class="btn btn-sm btn-primary" onclick="editEmpleado(${empleado.IdEmpleado})">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn btn-sm btn-danger" onclick="deleteEmpleado(${empleado.IdEmpleado})">
                            <i class="fas fa-trash"></i>
                        </button>
                    </td>
                </tr>
            `;
        });
    } catch (error) {
        showAlert('Error al cargar empleados', 'error');
    }
}

function getRolName(idRol) {
    const roles = {
        1: 'Administrador',
        2: 'Vendedor',
        3: 'Bodeguero'
    };
    return roles[idRol] || 'Desconocido';
}

async function saveEmpleado() {
    const empleado = {
        strNombre: document.getElementById('strNombre').value,
        numDocumento: document.getElementById('numDocumento').value,
        strDireccion: document.getElementById('strDireccion').value,
        strTelefono: document.getElementById('strTelefono').value,
        strEmail: document.getElementById('strEmail').value,
        idRolEmpleado: document.getElementById('idRolEmpleado').value,
        dtmIngreso: document.getElementById('dtmIngreso').value,
        strDatosAdicionales: document.getElementById('strDatosAdicionales').value,
        strUsuarioModifico: sessionStorage.getItem('currentUser') || 'admin'
    };

    try {
        const url = editingId ? `/api/empleados/${editingId}` : '/api/empleados';
        const method = editingId ? 'PUT' : 'POST';
        
        const response = await fetch(url, {
            method,
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(empleado)
        });

        if (response.ok) {
            bootstrap.Modal.getInstance(document.getElementById('empleadoModal')).hide();
            showAlert(editingId ? 'Empleado actualizado con éxito' : 'Empleado creado con éxito', 'success');
            loadEmpleados();
        } else {
            const error = await response.json();
            throw new Error(error.message);
        }
    } catch (error) {
        showAlert(error.message, 'error');
    }
}

async function editEmpleado(id) {
    try {
        const response = await fetch(`/api/empleados/${id}`);
        const empleado = await response.json();
        
        editingId = id;
        document.getElementById('modalTitle').textContent = 'Editar Empleado';
        document.getElementById('strNombre').value = empleado.strNombre;
        document.getElementById('numDocumento').value = empleado.NumDocumento;
        document.getElementById('strDireccion').value = empleado.StrDireccion || '';
        document.getElementById('strTelefono').value = empleado.StrTelefono || '';
        document.getElementById('strEmail').value = empleado.StrEmail || '';
        document.getElementById('idRolEmpleado').value = empleado.IdRolEmpleado;
        document.getElementById('dtmIngreso').value = empleado.DtmIngreso ? empleado.DtmIngreso.split('T')[0] : '';
        document.getElementById('strDatosAdicionales').value = empleado.strDatosAdicionales || '';
        
        new bootstrap.Modal(document.getElementById('empleadoModal')).show();
    } catch (error) {
        showAlert('Error al cargar el empleado', 'error');
    }
}

async function deleteEmpleado(id) {
    if (!confirm('¿Está seguro de que desea eliminar este empleado?')) return;

    try {
        const response = await fetch(`/api/empleados/${id}`, {
            method: 'DELETE'
        });

        if (response.ok) {
            showAlert('Empleado eliminado con éxito', 'success');
            loadEmpleados();
        } else {
            const error = await response.json();
            throw new Error(error.message);
        }
    } catch (error) {
        showAlert(error.message, 'error');
    }
}

function clearForm() {
    editingId = null;
    document.getElementById('modalTitle').textContent = 'Nuevo Empleado';
    document.getElementById('empleadoForm').reset();
}

function showAlert(message, type = 'info') {
    // Implementar tu sistema de alertas preferido (SweetAlert2, Toastr, etc.)
    alert(message);
}