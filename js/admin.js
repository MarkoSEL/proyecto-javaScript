// js/admin.js
// HU-13: Eliminar Cuentas
// HU-14: Configurar Aforo

document.addEventListener('DOMContentLoaded', () => {
    verificarSesion();
    renderizarUsuarios();
    renderizarClases();
});

function verificarSesion() {
    const sessionData = JSON.parse(localStorage.getItem('xfly_active_session'));
    if (!sessionData || sessionData.rol !== 'Administrador') {
        window.location.href = 'login.html';
        return;
    }
    document.getElementById('user-greeting').innerText = `Admin: ${sessionData.nombre}`;
}

// ----------------------------------------------------
// HU-13: GESTIÓN DE USUARIOS
// ----------------------------------------------------
function renderizarUsuarios() {
    const db = JSON.parse(localStorage.getItem('xfly_users_db')) || [];
    const tbody = document.getElementById('usuarios-table-body');
    
    const atletas = db.filter(u => u.rol === 'Atleta');

    tbody.innerHTML = '';

    if (atletas.length === 0) {
        tbody.innerHTML = `<tr><td colspan="3" class="px-4 py-8 text-center text-gray-500 text-xs italic">No hay atletas registrados.</td></tr>`;
        return;
    }

    atletas.forEach(atleta => {
        const estadoHTML = atleta.membresia.estado === 'Inactivo' 
            ? `<span class="bg-red-500/20 text-red-500 border border-red-500/30 px-2 py-1 rounded text-[9px] uppercase font-bold tracking-widest">Inactivo</span>`
            : `<span class="bg-neon/10 text-neon border border-neon/20 px-2 py-1 rounded text-[9px] uppercase font-bold tracking-widest">Activo</span>`;

        const tr = document.createElement('tr');
        tr.className = "hover:bg-white/5 transition-colors";
        tr.innerHTML = `
            <td class="px-4 py-3">
                <p class="text-white font-semibold">${atleta.nombre}</p>
                <p class="text-gray-500 text-[10px] uppercase">${atleta.id}</p>
            </td>
            <td class="px-4 py-3 text-center">${estadoHTML}</td>
            <td class="px-4 py-3 text-right">
                <button onclick="eliminarUsuario('${atleta.id}')" class="bg-red-900/40 hover:bg-red-600 text-red-500 hover:text-white px-3 py-2 rounded transition-colors" title="Eliminar (Expulsar del Escuadrón)">
                    <i class="fa-solid fa-trash"></i>
                </button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

function eliminarUsuario(userId) {
    let db = JSON.parse(localStorage.getItem('xfly_users_db')) || [];
    
    // HU-13: Eliminar usuario usando .filter()
    const nuevaDb = db.filter(u => u.id !== userId);
    
    if (nuevaDb.length < db.length) {
        localStorage.setItem('xfly_users_db', JSON.stringify(nuevaDb));
        mostrarMensaje('Atleta eliminado del sistema correctamente.', 'success');
        renderizarUsuarios();
    }
}

// ----------------------------------------------------
// HU-14: CONFIGURACIÓN DE AFOROS
// ----------------------------------------------------
function renderizarClases() {
    const clasesDB = JSON.parse(localStorage.getItem('xfly_classes_db')) || [];
    const tbody = document.getElementById('clases-table-body');
    
    tbody.innerHTML = '';

    if (clasesDB.length === 0) {
        tbody.innerHTML = `<tr><td colspan="4" class="px-4 py-8 text-center text-gray-500 text-xs italic">No hay clases configuradas en el sistema.</td></tr>`;
        return;
    }

    clasesDB.forEach(clase => {
        const tr = document.createElement('tr');
        tr.className = "hover:bg-white/5 transition-colors";
        
        tr.innerHTML = `
            <td class="px-4 py-3">
                <p class="text-white font-semibold uppercase">${clase.disciplina}</p>
                <p class="text-gray-500 text-[10px] uppercase"><i class="fa-solid fa-user-ninja mr-1"></i>${clase.entrenador}</p>
            </td>
            <td class="px-4 py-3 text-center">
                <p class="text-white text-xs">${clase.dia}</p>
                <p class="text-neon font-bold text-[10px] tracking-widest">${clase.hora}</p>
            </td>
            <td class="px-4 py-3 text-center text-xs font-bold">
                <span class="${clase.cupos_ocupados >= clase.aforo_max ? 'text-red-500' : 'text-white'}">${clase.cupos_ocupados}</span> / <span class="text-gray-400">${clase.aforo_max}</span>
            </td>
            <td class="px-4 py-3 text-right">
                <div class="flex items-center justify-end gap-2">
                    <button onclick="verInscritos('${clase.id}')" class="bg-blue-900/40 hover:bg-blue-600 text-blue-500 hover:text-white px-2 py-1 rounded transition-colors" title="Ver Inscritos">
                        <i class="fa-solid fa-users"></i>
                    </button>
                    <button onclick="abrirModalClase('${clase.id}')" class="bg-yellow-900/40 hover:bg-yellow-600 text-yellow-500 hover:text-white px-2 py-1 rounded transition-colors" title="Editar Clase">
                        <i class="fa-solid fa-pen-to-square"></i>
                    </button>
                    <button onclick="eliminarClase('${clase.id}')" class="bg-red-900/40 hover:bg-red-600 text-red-500 hover:text-white px-2 py-1 rounded transition-colors" title="Eliminar Clase">
                        <i class="fa-solid fa-trash"></i>
                    </button>
                </div>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

function abrirModalClase(claseId = null) {
    const modal = document.getElementById('modal-clase');
    const titulo = document.getElementById('modal-clase-titulo');
    
    // Formulario
    const idInput = document.getElementById('clase-id');
    const disciplinaInput = document.getElementById('clase-disciplina');
    const entrenadorInput = document.getElementById('clase-entrenador');
    const diaInput = document.getElementById('clase-dia');
    const horaInput = document.getElementById('clase-hora');
    const aforoInput = document.getElementById('clase-aforo');
    
    if (claseId) {
        // Modo Edición
        titulo.innerHTML = 'EDITAR <span class="text-neon">CLASE</span>';
        const clasesDB = JSON.parse(localStorage.getItem('xfly_classes_db')) || [];
        const clase = clasesDB.find(c => c.id === claseId);
        
        if(clase) {
            idInput.value = clase.id;
            disciplinaInput.value = clase.disciplina;
            entrenadorInput.value = clase.entrenador;
            diaInput.value = clase.dia;
            horaInput.value = clase.hora;
            aforoInput.value = clase.aforo_max;
            aforoInput.min = clase.cupos_ocupados; // No se puede poner menos aforo que los inscritos actuales
        }
    } else {
        // Modo Creación
        titulo.innerHTML = 'NUEVA <span class="text-neon">CLASE</span>';
        document.getElementById('form-clase').reset();
        idInput.value = '';
        aforoInput.min = 1;
    }
    
    modal.classList.remove('hidden');
    setTimeout(() => {
        modal.classList.remove('opacity-0');
        modal.firstElementChild.classList.remove('scale-95');
    }, 10);
}

function cerrarModalClase() {
    const modal = document.getElementById('modal-clase');
    modal.classList.add('opacity-0');
    modal.firstElementChild.classList.add('scale-95');
    setTimeout(() => {
        modal.classList.add('hidden');
    }, 300);
}

function guardarClase(event) {
    event.preventDefault();
    
    const id = document.getElementById('clase-id').value;
    const disciplina = document.getElementById('clase-disciplina').value;
    const entrenador = document.getElementById('clase-entrenador').value;
    const dia = document.getElementById('clase-dia').value;
    const hora = document.getElementById('clase-hora').value;
    const aforo = parseInt(document.getElementById('clase-aforo').value);
    
    let clasesDB = JSON.parse(localStorage.getItem('xfly_classes_db')) || [];
    
    // Algoritmo anti-choques
    const choque = clasesDB.some(c => c.entrenador.toLowerCase() === entrenador.toLowerCase() && c.dia === dia && c.hora === hora && c.id !== id);
    if (choque) {
        mostrarMensaje(`Error: El entrenador ${entrenador} ya tiene una clase asignada los ${dia} a las ${hora}.`, 'error');
        return;
    }
    
    if (id) {
        // Actualizar
        const index = clasesDB.findIndex(c => c.id === id);
        if (index !== -1) {
            clasesDB[index].disciplina = disciplina;
            clasesDB[index].entrenador = entrenador;
            clasesDB[index].dia = dia;
            clasesDB[index].hora = hora;
            clasesDB[index].aforo_max = aforo;
            mostrarMensaje('Clase actualizada con éxito.', 'success');
        }
    } else {
        // Crear
        const nuevaClase = {
            id: 'c' + Date.now(),
            disciplina: disciplina,
            entrenador: entrenador,
            dia: dia,
            hora: hora,
            aforo_max: aforo,
            cupos_ocupados: 0
        };
        clasesDB.push(nuevaClase);
        mostrarMensaje('Nueva clase creada exitosamente.', 'success');
    }
    
    localStorage.setItem('xfly_classes_db', JSON.stringify(clasesDB));
    cerrarModalClase();
    renderizarClases();
}

function eliminarClase(claseId) {
    if (!confirm('¿Estás seguro de que deseas eliminar esta clase? Esto borrará la reserva de todos los atletas inscritos en ella.')) {
        return;
    }
    
    // 1. Eliminar clase de la DB de clases
    let clasesDB = JSON.parse(localStorage.getItem('xfly_classes_db')) || [];
    clasesDB = clasesDB.filter(c => c.id !== claseId);
    localStorage.setItem('xfly_classes_db', JSON.stringify(clasesDB));
    
    // 2. Eliminar la reserva de todos los atletas (Consistencia de Datos)
    let usersDB = JSON.parse(localStorage.getItem('xfly_users_db')) || [];
    let modificados = false;
    
    usersDB.forEach(user => {
        if (user.rol === 'Atleta' && user.reservas && user.reservas.includes(claseId)) {
            user.reservas = user.reservas.filter(rId => rId !== claseId);
            modificados = true;
        }
    });
    
    if (modificados) {
        localStorage.setItem('xfly_users_db', JSON.stringify(usersDB));
    }
    
    mostrarMensaje('Clase eliminada del sistema. Las reservas han sido limpiadas.', 'success');
    renderizarClases();
}

function verInscritos(claseId) {
    const clasesDB = JSON.parse(localStorage.getItem('xfly_classes_db')) || [];
    const clase = clasesDB.find(c => c.id === claseId);
    
    if (!clase) return;
    
    const usersDB = JSON.parse(localStorage.getItem('xfly_users_db')) || [];
    const atletasInscritos = usersDB.filter(user => user.rol === 'Atleta' && user.reservas && user.reservas.includes(claseId));
    
    const modal = document.getElementById('modal-inscritos');
    const infoHeader = document.getElementById('inscritos-clase-info');
    const listaUl = document.getElementById('lista-inscritos');
    
    infoHeader.innerHTML = `<span class="text-white">${clase.disciplina}</span> | ${clase.dia} ${clase.hora} | Coach: ${clase.entrenador}`;
    
    listaUl.innerHTML = '';
    
    if (atletasInscritos.length === 0) {
        listaUl.innerHTML = '<li class="text-center text-gray-500 text-xs italic py-4">No hay atletas inscritos en esta clase.</li>';
    } else {
        atletasInscritos.forEach(atleta => {
            const li = document.createElement('li');
            li.className = 'flex justify-between items-center bg-xgray border border-white/5 p-3 rounded-lg';
            li.innerHTML = `
                <div>
                    <p class="text-white text-sm font-semibold">${atleta.nombre}</p>
                    <p class="text-[10px] text-gray-500">DNI: ${atleta.dni}</p>
                </div>
                <div class="bg-neon/10 text-neon text-[9px] uppercase font-bold tracking-widest px-2 py-1 rounded">
                    Confirmado
                </div>
            `;
            listaUl.appendChild(li);
        });
    }
    
    modal.classList.remove('hidden');
    setTimeout(() => {
        modal.classList.remove('opacity-0');
        modal.firstElementChild.classList.remove('scale-95');
    }, 10);
}

function cerrarModalInscritos() {
    const modal = document.getElementById('modal-inscritos');
    modal.classList.add('opacity-0');
    modal.firstElementChild.classList.add('scale-95');
    setTimeout(() => {
        modal.classList.add('hidden');
    }, 300);
}

// Utilidad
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
