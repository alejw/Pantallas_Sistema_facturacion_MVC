document.addEventListener('DOMContentLoaded', () => {
    loadClientes();
    setupEventListeners();
});

let editingId = null;

function setupEventListeners() {
    document.getElementById('saveCliente').addEventListener('click', saveCliente);
    document.getElementById('clienteModal').addEventListener('hidden.bs.modal', clearForm);
}

async function loadClientes() {
    try {
        console.log('Iniciando carga de clientes...');
        const response = await fetch('/api/clientes', {
            credentials: 'same-origin',
            headers: {
                'Accept': 'application/json'
            }
        });
        
        console.log('Estado de la respuesta:', response.status);
        
        if (response.status === 401) {
            console.log('Sesión no autenticada, redirigiendo a login');
            window.location.href = '/login';
            return;
        }
        
        if (!response.ok) {
            const errorData = await response.json();
            console.error('Error en la respuesta:', errorData);
            throw new Error(errorData.message || 'Error al cargar los clientes');
        }
        
        const data = await response.json();
        console.log('Datos recibidos:', data);
        
        if (!data.success) {
            throw new Error(data.message || 'Error al obtener los datos');
        }
        
        const clientes = data.data;
        if (!Array.isArray(clientes)) {
            console.error('Los datos no son un array:', clientes);
            throw new Error('Formato de datos inválido');
        }
        
        const tbody = document.getElementById('clientesTableBody');
        tbody.innerHTML = '';
        
        if (clientes.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="7" class="text-center">No hay clientes registrados</td>
                </tr>
            `;
            return;
        }
        
        clientes.forEach(cliente => {
            tbody.innerHTML += `
                <tr>
                    <td>${cliente.IdCliente || ''}</td>
                    <td>${cliente.StrNombre || ''}</td>
                    <td>${cliente.NumDocumento || ''}</td>
                    <td>${cliente.StrTelefono || '-'}</td>
                    <td>${cliente.StrEmail || '-'}</td>
                    <td>${cliente.StrDireccion || '-'}</td>
                    <td>
                        <button class="btn btn-sm btn-primary" onclick="editCliente(${cliente.IdCliente})">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn btn-sm btn-danger" onclick="deleteCliente(${cliente.IdCliente})">
                            <i class="fas fa-trash"></i>
                        </button>
                    </td>
                </tr>
            `;
        });
        
        console.log(`Se cargaron ${clientes.length} clientes correctamente`);
    } catch (error) {
        console.error('Error en loadClientes:', error);
        showAlert(error.message || 'Error al cargar clientes', 'error');
    }
}

async function saveCliente() {
    const cliente = {
        strNombre: document.getElementById('strNombre').value,
        numDocumento: document.getElementById('numDocumento').value,
        strDireccion: document.getElementById('strDireccion').value,
        strTelefono: document.getElementById('strTelefono').value,
        strEmail: document.getElementById('strEmail').value,
        strUsuarioModifica: sessionStorage.getItem('usuario') || 'admin'
    };

    try {
        const url = editingId ? `/api/clientes/${editingId}` : '/api/clientes';
        const method = editingId ? 'PUT' : 'POST';
        
        const response = await fetch(url, {
            method,
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(cliente)
        });

        if (response.ok) {
            bootstrap.Modal.getInstance(document.getElementById('clienteModal')).hide();
            showAlert(editingId ? 'Cliente actualizado con éxito' : 'Cliente creado con éxito', 'success');
            loadClientes();
        } else {
            const error = await response.json();
            throw new Error(error.message);
        }
    } catch (error) {
        showAlert(error.message, 'error');
    }
}

async function editCliente(id) {
    try {
        const response = await fetch(`/api/clientes/${id}`);
        const cliente = await response.json();
        
        editingId = id;
        document.getElementById('modalTitle').textContent = 'Editar Cliente';
        document.getElementById('strNombre').value = cliente.StrNombre;
        document.getElementById('numDocumento').value = cliente.NumDocumento;
        document.getElementById('strDireccion').value = cliente.StrDireccion || '';
        document.getElementById('strTelefono').value = cliente.StrTelefono || '';
        document.getElementById('strEmail').value = cliente.StrEmail || '';
        
        new bootstrap.Modal(document.getElementById('clienteModal')).show();
    } catch (error) {
        showAlert('Error al cargar el cliente', 'error');
    }
}

async function deleteCliente(id) {
    if (!confirm('¿Está seguro de que desea eliminar este cliente?')) return;

    try {
        const response = await fetch(`/api/clientes/${id}`, {
            method: 'DELETE'
        });

        if (response.ok) {
            showAlert('Cliente eliminado con éxito', 'success');
            loadClientes();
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
    document.getElementById('modalTitle').textContent = 'Nuevo Cliente';
    document.getElementById('clienteForm').reset();
}

function showAlert(message, type = 'info') {
    const alertPlaceholder = document.getElementById('alertPlaceholder') || document.createElement('div');
    if (!document.getElementById('alertPlaceholder')) {
        alertPlaceholder.id = 'alertPlaceholder';
        alertPlaceholder.style.position = 'fixed';
        alertPlaceholder.style.top = '20px';
        alertPlaceholder.style.right = '20px';
        alertPlaceholder.style.zIndex = '1050';
        document.body.appendChild(alertPlaceholder);
    }

    const wrapper = document.createElement('div');
    wrapper.innerHTML = `
        <div class="alert alert-${type} alert-dismissible fade show" role="alert">
            ${message}
            <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
        </div>
    `;

    alertPlaceholder.appendChild(wrapper);

    // Auto-cerrar después de 5 segundos
    setTimeout(() => {
        const alert = wrapper.querySelector('.alert');
        if (alert) {
            const bsAlert = new bootstrap.Alert(alert);
            bsAlert.close();
        }
    }, 5000);

    // Remover el elemento después de que se cierre
    wrapper.addEventListener('closed.bs.alert', () => {
        wrapper.remove();
    });
}