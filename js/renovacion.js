// js/renovacion.js
// HU-15 / HU-17: Renovar Membresía, Upgrade y Pago de Multas

let sessionData = null;

document.addEventListener('DOMContentLoaded', () => {
    sessionData = JSON.parse(localStorage.getItem('xfly_active_session'));
    if (!sessionData) {
        window.location.href = 'login.html';
        return;
    }
    
    renderizarEstado();

    // Toggle para mostrar u ocultar opciones de plan según acción
    document.getElementById('pago-accion').addEventListener('change', (e) => {
        const opcionesPlan = document.getElementById('opciones-plan');
        if (e.target.value === 'Multa') {
            opcionesPlan.classList.add('hidden');
        } else {
            opcionesPlan.classList.remove('hidden');
        }
    });

    const form = document.getElementById('pago-form');
    form.addEventListener('submit', procesarPago);
});

function renderizarEstado() {
    const db = JSON.parse(localStorage.getItem('xfly_users_db')) || [];
    const usuario = db.find(u => u.id === sessionData.id);
    const contenedor = document.getElementById('membresia-info');

    if (!usuario) return;

    const estadoColor = usuario.membresia.estado === 'Activo' ? 'text-neon' : 'text-red-500';
    const alertaMulta = usuario.membresia.estado === 'Inactivo' 
        ? `<div class="bg-red-500/20 border border-red-500/30 p-3 rounded text-red-400 text-xs font-bold mt-4"><i class="fa-solid fa-triangle-exclamation mr-2"></i>Cuenta Inactiva. Debes pagar tu multa o renovar.</div>`
        : '';

    // Uso intensivo de JSON.parse y JSON.stringify para manejar objetos profundos (Cumplimiento HU-17 transversal)
    
    contenedor.innerHTML = `
        <div>
            <p class="text-[10px] text-gray-500 uppercase font-bold">Plan Suscrito</p>
            <p class="text-white font-semibold text-lg">${usuario.membresia.plan}</p>
        </div>
        <div>
            <p class="text-[10px] text-gray-500 uppercase font-bold">Estado Operativo</p>
            <p class="${estadoColor} font-bold uppercase tracking-wider text-xl">${usuario.membresia.estado}</p>
        </div>
        ${alertaMulta}
    `;
}

function procesarPago(e) {
    e.preventDefault();
    const accion = document.getElementById('pago-accion').value;
    const nuevoPlan = document.getElementById('nuevo-plan').value;
    
    let db = JSON.parse(localStorage.getItem('xfly_users_db')) || [];
    const index = db.findIndex(u => u.id === sessionData.id);
    
    if (index === -1) return;

    if (accion === 'Multa') {
        if (db[index].membresia.estado === 'Activo') {
            mostrarMensaje('No tienes multas pendientes por inasistencia.', 'error');
            return;
        }
        // Pagar multa reactiva la cuenta
        db[index].membresia.estado = 'Activo';
        mostrarMensaje('Multa pagada con éxito. Tu cuenta ha sido reactivada.', 'success');
    } else if (accion === 'Renovar') {
        // Renovar o cambiar de plan también reactiva la cuenta
        db[index].membresia.plan = nuevoPlan;
        db[index].membresia.estado = 'Activo';
        mostrarMensaje(`Has renovado tu membresía al plan ${nuevoPlan}. Cuenta activa.`, 'success');
    }

    // Persistir usando JSON.stringify
    localStorage.setItem('xfly_users_db', JSON.stringify(db));
    
    renderizarEstado();
}

function mostrarMensaje(texto, tipo) {
    const msgContainer = document.getElementById('msg-container');
    msgContainer.classList.remove('hidden', 'bg-green-900/20', 'border-green-500/50', 'text-green-400', 'bg-red-900/20', 'border-red-500/50', 'text-red-400');
    
    if (tipo === 'success') {
        msgContainer.classList.add('bg-green-900/20', 'border-green-500/50', 'text-green-400');
        msgContainer.innerHTML = `<i class="fa-solid fa-circle-check mr-2"></i>${texto}`;
    } else {
        msgContainer.classList.add('bg-red-900/20', 'border-red-500/50', 'text-red-400');
        msgContainer.innerHTML = `<i class="fa-solid fa-circle-exclamation mr-2"></i>${texto}`;
    }
}
