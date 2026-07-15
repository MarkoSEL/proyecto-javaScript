// js/login.js
// HU-02: Inicio de Sesión (Login)

// Inicializador de base de datos mock para que existan las cuentas de prueba
function seedDatabase() {
    let db = JSON.parse(localStorage.getItem('xfly_users_db')) || [];
    
    // Lista de correos mock
    const mockEmails = ['cliente@xfly.com', 'entrenador@xfly.com', 'admin@xfly.com', 'nutricionista@xfly.com', 'recepcion@xfly.com'];
    
    // Filtrar para remover versiones anteriores o corruptas de estas cuentas
    db = db.filter(u => !mockEmails.includes(u.correo));
    
    const mockUsers = [
        { id: 'mock1', nombre: 'Atleta Prueba', correo: 'cliente@xfly.com', password: 'password123', rol: 'Atleta', dni: '11111111', membresia: { plan: 'Black Gold', estado: 'Activo' }, rutina: [], asistencia_reciente: false, reservas: [] },
        { id: 'mock2', nombre: 'Coach Max', correo: 'entrenador@xfly.com', password: 'password123', rol: 'Entrenador', dni: '22222222' },
        { id: 'mock3', nombre: 'Admin Master', correo: 'admin@xfly.com', password: 'password123', rol: 'Administrador', dni: '33333333' },
        { id: 'mock4', nombre: 'Nutri Fit', correo: 'nutricionista@xfly.com', password: 'password123', rol: 'Nutricionista', dni: '44444444' },
        { id: 'mock5', nombre: 'Recepción Desk', correo: 'recepcion@xfly.com', password: 'password123', rol: 'Recepcion', dni: '55555555' }
    ];
    
    // Agregar los mocks asegurados a la DB
    db = [...db, ...mockUsers];
    localStorage.setItem('xfly_users_db', JSON.stringify(db));
}
seedDatabase();

document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('loginForm');

    form.addEventListener('submit', (e) => {
        // Detener la recarga del formulario (Obligatorio)
        e.preventDefault();

        const correo = document.getElementById('login-correo').value.trim();
        const password = document.getElementById('login-password').value;
        const errorContainer = document.getElementById('login-error');

        // Limpiar errores previos
        errorContainer.classList.add('hidden');
        errorContainer.innerHTML = '';

        // 1. Obtener base de datos local
        const xfly_users_db = JSON.parse(localStorage.getItem('xfly_users_db')) || [];

        // 2. Buscar si el usuario existe y las credenciales coinciden
        const usuarioEncontrado = xfly_users_db.find(u => u.correo === correo && u.password === password);

        if (!usuarioEncontrado) {
            // Manejo de Errores en DOM: Mostrar error dinámicamente sin alert()
            errorContainer.innerHTML = `<i class="fa-solid fa-triangle-exclamation mr-2"></i>Usuario o contraseña incorrectos`;
            errorContainer.classList.remove('hidden');
            return;
        }

        // 3. Generar el token de sesión (xfly_active_session)
        const sesionActiva = {
            id: usuarioEncontrado.id,
            nombre: usuarioEncontrado.nombre,
            rol: usuarioEncontrado.rol
        };

        localStorage.setItem('xfly_active_session', JSON.stringify(sesionActiva));

        // 4. Redirigir según el rol o por defecto a dashboard.html
        // Aquí podríamos hacer redirecciones específicas según el rol
        if (usuarioEncontrado.rol === 'Entrenador') {
            window.location.href = 'panel_entrenador.html';
        } else if (usuarioEncontrado.rol === 'Nutricionista') {
            window.location.href = 'panel_nutricionista.html';
        } else if (usuarioEncontrado.rol === 'Administrador') {
            window.location.href = 'admin_dashboard.html';
        } else if (usuarioEncontrado.rol === 'Recepcion') {
            window.location.href = 'recepcion.html';
        } else {
            // Rol Atleta
            window.location.href = 'dashboard.html';
        }
    });
});
