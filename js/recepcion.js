// js/recepcion.js
// HU-09: Simular Recepción (Validar Acceso)

document.addEventListener('DOMContentLoaded', () => {
    verificarSesion();

    const form = document.getElementById('acceso-form');
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const dni = document.getElementById('acceso-dni').value.trim();
        verificarAcceso(dni);
    });
});

function verificarSesion() {
    const session = JSON.parse(localStorage.getItem('xfly_active_session'));
    if (!session || (session.rol !== 'Recepcion' && session.rol !== 'Administrador')) {
        // Redirigir a login si no tiene permisos
        window.location.href = 'login.html';
    }
}

function verificarAcceso(dni) {
    const db = JSON.parse(localStorage.getItem('xfly_users_db')) || [];
    const statusContainer = document.getElementById('acceso-status');
    const statusIcon = document.getElementById('status-icon');
    const statusTitle = document.getElementById('status-title');
    const statusMsg = document.getElementById('status-msg');

    statusContainer.classList.remove('hidden', 'bg-green-900/20', 'border-green-500/50', 'text-green-400', 'bg-red-900/20', 'border-red-500/50', 'text-red-400', 'bg-orange-900/20', 'border-orange-500/50', 'text-orange-400');

    // Buscar al atleta por DNI
    const atleta = db.find(u => u.dni === dni && u.rol === 'Atleta');

    if (!atleta) {
        mostrarEstado(statusContainer, statusIcon, statusTitle, statusMsg, 'error', 'fa-solid fa-circle-xmark', 'ACCESO DENEGADO', 'Atleta no encontrado en el sistema.');
        return;
    }

    // Validar estado (Multado / Inactivo)
    if (atleta.membresia && atleta.membresia.estado === "Inactivo") {
        mostrarEstado(statusContainer, statusIcon, statusTitle, statusMsg, 'error', 'fa-solid fa-triangle-exclamation', 'ACCESO DENEGADO', `El atleta ${atleta.nombre} tiene una penalidad por inasistencia. Debe renovar o pagar su multa.`);
        return;
    }

    // Validar suscripción activa (simplificado para este contexto)
    if (!atleta.membresia || atleta.membresia.plan === "") {
        mostrarEstado(statusContainer, statusIcon, statusTitle, statusMsg, 'warning', 'fa-solid fa-credit-card', 'REVISAR CUENTA', `El atleta ${atleta.nombre} no tiene un plan activo.`);
        return;
    }

    // Acceso Concedido
    mostrarEstado(statusContainer, statusIcon, statusTitle, statusMsg, 'success', 'fa-solid fa-check-circle', 'ACCESO CONCEDIDO', `Bienvenido, ${atleta.nombre}. Membresía: ${atleta.membresia.plan}`);
    
    // Limpiar input
    document.getElementById('acceso-dni').value = '';
    
    // Auto-ocultar el mensaje después de 5 segundos
    setTimeout(() => {
        statusContainer.classList.add('hidden');
    }, 5000);
}

function mostrarEstado(container, iconEl, titleEl, msgEl, tipo, iconClass, titulo, mensaje) {
    iconEl.className = `${iconClass} mb-4`;
    titleEl.innerText = titulo;
    msgEl.innerText = mensaje;

    if (tipo === 'success') {
        container.classList.add('bg-green-900/20', 'border-green-500/50', 'text-green-400');
    } else if (tipo === 'error') {
        container.classList.add('bg-red-900/20', 'border-red-500/50', 'text-red-400');
    } else {
        container.classList.add('bg-orange-900/20', 'border-orange-500/50', 'text-orange-400');
    }
    
    container.classList.remove('hidden');
}
