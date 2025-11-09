document.addEventListener('DOMContentLoaded', () => {
    loadProductos();
    setupEventListeners();
    loadCategorias();
});

let editingId = null;

function setupEventListeners() {
    document.getElementById('saveProducto').addEventListener('click', saveProducto);
    document.getElementById('productoModal').addEventListener('hidden.bs.modal', clearForm);
}

async function loadProductos() {
    try {
        console.log('Iniciando carga de productos...');
        const response = await fetch('/api/productos', {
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
            throw new Error(errorData.message || 'Error al cargar los productos');
        }
        
        const data = await response.json();
        console.log('Datos recibidos:', data);
        
        if (!data.success) {
            throw new Error(data.message || 'Error al obtener los datos');
        }
        
        const productos = data.data;
        if (!Array.isArray(productos)) {
            console.error('Los datos no son un array:', productos);
            throw new Error('Formato de datos inválido');
        }
        
        const tbody = document.getElementById('productosTableBody');
        tbody.innerHTML = '';
        
        if (productos.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="8" class="text-center">No hay productos registrados</td>
                </tr>
            `;
            return;
        }
        
        productos.forEach(producto => {
            tbody.innerHTML += `
                <tr>
                    <td>${producto.IdProducto}</td>
                    <td>${producto.StrCodigo}</td>
                    <td>${producto.StrNombre}</td>
                    <td>${formatCurrency(producto.NumPrecioCompra)}</td>
                    <td>${formatCurrency(producto.NumPrecioVenta)}</td>
                    <td>${producto.NumStock}</td>
                    <td>${producto.IdCategoria}</td>
                    <td>
                        <button class="btn btn-sm btn-primary" onclick="editProducto(${producto.IdProducto})">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn btn-sm btn-danger" onclick="deleteProducto(${producto.IdProducto})">
                            <i class="fas fa-trash"></i>
                        </button>
                    </td>
                </tr>
            `;
        });
    } catch (error) {
        showAlert('Error al cargar productos', 'error');
    }
}

async function loadCategorias() {
    try {
        const response = await fetch('/api/categorias');
        const categorias = await response.json();
        const select = document.getElementById('idCategoria');
        select.innerHTML = '<option value="">Seleccione una categoría</option>';
        
        categorias.forEach(categoria => {
            select.innerHTML += `<option value="${categoria.IdCategoria}">${categoria.StrNombre}</option>`;
        });
    } catch (error) {
        console.error('Error al cargar categorías:', error);
    }
}

async function saveProducto() {
    const producto = {
        strNombre: document.getElementById('strNombre').value,
        strCodigo: document.getElementById('strCodigo').value,
        numPrecioCompra: document.getElementById('numPrecioCompra').value,
        numPrecioVenta: document.getElementById('numPrecioVenta').value,
        idCategoria: document.getElementById('idCategoria').value,
        strDetalle: document.getElementById('strDetalle').value,
        strFoto: document.getElementById('strFoto').value,
        numStock: document.getElementById('numStock').value,
        strUsuarioModifica: sessionStorage.getItem('currentUser') || 'admin'
    };

    try {
        const url = editingId ? `/api/productos/${editingId}` : '/api/productos';
        const method = editingId ? 'PUT' : 'POST';
        
        const response = await fetch(url, {
            method,
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(producto)
        });

        if (response.ok) {
            bootstrap.Modal.getInstance(document.getElementById('productoModal')).hide();
            showAlert(editingId ? 'Producto actualizado con éxito' : 'Producto creado con éxito', 'success');
            loadProductos();
        } else {
            const error = await response.json();
            throw new Error(error.message);
        }
    } catch (error) {
        showAlert(error.message, 'error');
    }
}

async function editProducto(id) {
    try {
        const response = await fetch(`/api/productos/${id}`);
        const producto = await response.json();
        
        editingId = id;
        document.getElementById('modalTitle').textContent = 'Editar Producto';
        document.getElementById('strNombre').value = producto.StrNombre;
        document.getElementById('strCodigo').value = producto.StrCodigo;
        document.getElementById('numPrecioCompra').value = producto.NumPrecioCompra;
        document.getElementById('numPrecioVenta').value = producto.NumPrecioVenta;
        document.getElementById('idCategoria').value = producto.IdCategoria;
        document.getElementById('strDetalle').value = producto.StrDetalle || '';
        document.getElementById('strFoto').value = producto.strFoto || '';
        document.getElementById('numStock').value = producto.NumStock;
        
        new bootstrap.Modal(document.getElementById('productoModal')).show();
    } catch (error) {
        showAlert('Error al cargar el producto', 'error');
    }
}

async function deleteProducto(id) {
    if (!confirm('¿Está seguro de que desea eliminar este producto?')) return;

    try {
        const response = await fetch(`/api/productos/${id}`, {
            method: 'DELETE'
        });

        if (response.ok) {
            showAlert('Producto eliminado con éxito', 'success');
            loadProductos();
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
    document.getElementById('modalTitle').textContent = 'Nuevo Producto';
    document.getElementById('productoForm').reset();
}

function formatCurrency(value) {
    return new Intl.NumberFormat('es-CO', {
        style: 'currency',
        currency: 'COP',
        minimumFractionDigits: 0
    }).format(value);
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