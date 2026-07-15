// js/reservas.js
// HU-08: Visualizar y Cancelar Reservas

let sessionData = null;

document.addEventListener('DOMContentLoaded', () => {
    sessionData = JSON.parse(localStorage.getItem('xfly_active_session'));
    if (!sessionData) {
        window.location.href = 'login.html';
        return;
    }
    renderizarReservas();
});

function renderizarReservas() {
    const contenedorGrupales = document.getElementById('reservas-grid');
    const contenedorPersonales = document.getElementById('reservas-personales-grid');
    contenedorGrupales.innerHTML = '';
    contenedorPersonales.innerHTML = '';

    const db = JSON.parse(localStorage.getItem('xfly_users_db')) || [];
    const clasesDB = JSON.parse(localStorage.getItem('xfly_classes_db')) || [];
    const usuario = db.find(u => u.id === sessionData.id);

    if (!usuario) return;

    // --- RENDERIZAR GRUPALES ---
    if (!usuario.reservas || usuario.reservas.length === 0) {
        contenedorGrupales.innerHTML = `
            <div class="flex flex-col items-center justify-center py-8 text-center border border-dashed border-white/10 rounded-xl">
                <i class="fa-regular fa-calendar-xmark text-2xl mb-2 text-gray-600"></i>
                <p class="text-[10px] text-gray-500 font-semibold uppercase">No hay reservas grupales</p>
            </div>
        `;
    } else {
        const misClases = clasesDB.filter(clase => usuario.reservas.includes(clase.id));
        misClases.forEach(clase => {
            const tarjeta = `
                <div class="bg-xdark border border-white/10 p-5 rounded-2xl relative flex justify-between items-center group hover:border-white/30 transition-colors">
                    <div>
                        <span class="bg-neon/10 text-neon border border-neon/30 px-2 py-1 rounded text-[9px] uppercase font-bold tracking-widest mb-2 inline-block">Cupo Confirmado</span>
                        <h3 class="font-heading text-lg uppercase">${clase.disciplina}</h3>
                        <p class="text-gray-400 text-[10px] font-bold uppercase mt-1"><i class="fa-regular fa-clock mr-1 text-neon"></i>${clase.hora} | ${clase.sede}</p>
                    </div>
                    <button onclick="cancelarReserva('${clase.id}')" class="bg-red-900/20 text-red-500 border border-red-500/50 hover:bg-red-500 hover:text-white rounded-full w-10 h-10 flex items-center justify-center transition-all">
                        <i class="fa-solid fa-xmark"></i>
                    </button>
                </div>
            `;
            contenedorGrupales.innerHTML += tarjeta;
        });
    }

    // --- RENDERIZAR PERSONALES ---
    const clasesPersonales = usuario.clases_personales || [];
    if (clasesPersonales.length === 0) {
        contenedorPersonales.innerHTML = `
            <div class="flex flex-col items-center justify-center py-8 text-center border border-dashed border-white/10 rounded-xl">
                <i class="fa-regular fa-calendar-xmark text-2xl mb-2 text-gray-600"></i>
                <p class="text-[10px] text-gray-500 font-semibold uppercase">No hay sesiones privadas</p>
            </div>
        `;
    } else {
        clasesPersonales.sort((a, b) => new Date(`${a.dia}T${a.hora}`) - new Date(`${b.dia}T${b.hora}`));
        
        clasesPersonales.forEach(cp => {
            const hInt = parseInt(cp.hora.split(':')[0]);
            const hFin = `${String(hInt + 2).padStart(2, '0')}:00`;

            const tarjeta = `
                <div class="bg-xdark border border-white/10 p-5 rounded-2xl relative flex justify-between items-center group hover:border-white/30 transition-colors">
                    <div class="flex items-center gap-3">
                        <div class="bg-white/5 p-3 rounded-full text-neon">
                            <i class="fa-solid fa-user-ninja"></i>
                        </div>
                        <div>
                            <h3 class="font-heading text-sm uppercase">${cp.entrenador}</h3>
                            <p class="text-gray-400 text-[10px] font-bold uppercase mt-1">
                                <i class="fa-regular fa-calendar mr-1"></i>${cp.dia} <br>
                                <i class="fa-regular fa-clock mr-1 text-neon"></i>${cp.hora} - ${hFin}
                            </p>
                        </div>
                    </div>
                    <button onclick="cancelarReservaPersonal('${cp.id}')" class="bg-red-900/20 text-red-500 border border-red-500/50 hover:bg-red-500 hover:text-white rounded-full w-10 h-10 flex items-center justify-center transition-all">
                        <i class="fa-solid fa-xmark"></i>
                    </button>
                </div>
            `;
            contenedorPersonales.innerHTML += tarjeta;
        });
    }
}

function cancelarReserva(claseId) {
    let db = JSON.parse(localStorage.getItem('xfly_users_db')) || [];
    let clasesDB = JSON.parse(localStorage.getItem('xfly_classes_db')) || [];
    
    const userIndex = db.findIndex(u => u.id === sessionData.id);
    if (userIndex === -1) return;
    const usuario = db[userIndex];

    const claseIndex = clasesDB.findIndex(c => c.id === claseId);
    if (claseIndex === -1) return;

    usuario.reservas = usuario.reservas.filter(id => id !== claseId);

    if (clasesDB[claseIndex].cupos_ocupados > 0) {
        clasesDB[claseIndex].cupos_ocupados -= 1;
    }

    localStorage.setItem('xfly_users_db', JSON.stringify(db));
    localStorage.setItem('xfly_classes_db', JSON.stringify(clasesDB));

    mostrarMensaje('Reserva grupal cancelada. Cupo liberado.', 'success');
    renderizarReservas();
}

function cancelarReservaPersonal(cpId) {
    let db = JSON.parse(localStorage.getItem('xfly_users_db')) || [];
    const userIndex = db.findIndex(u => u.id === sessionData.id);
    if (userIndex === -1) return;
    
    const usuario = db[userIndex];
    if (!usuario.clases_personales) return;

    usuario.clases_personales = usuario.clases_personales.filter(cp => cp.id !== cpId);
    localStorage.setItem('xfly_users_db', JSON.stringify(db));

    mostrarMensaje('Sesión privada cancelada exitosamente.', 'success');
    renderizarReservas();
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
    
    window.scrollTo({ top: 0, behavior: 'smooth' });
}
