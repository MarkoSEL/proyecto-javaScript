// HU-04: Entrenador - Asignar Rutina (Sprint 1)
// HU-10, HU-11, HU-12: Control de Asistencia y Penalidades (Sprint 3)
// Nuevos Requerimientos: Dashboard, Control de Atletas, Carrito de Rutinas, 3 Strikes

let rutinaTemporal = {
    Lunes: [],
    Martes: [],
    Miércoles: [],
    Jueves: [],
    Viernes: [],
    Sábado: [],
    Domingo: []
};

document.addEventListener('DOMContentLoaded', () => {
    verificarSesion();
    cargarDashboardClases();
    cargarAtletas(); // Carga selects y también el estado de atletas
    cargarTablaAsistencia();

    // Event listener para mostrar la rutina actual cuando cambia la selección del usuario
    document.getElementById('atleta-select').addEventListener('change', (e) => {
        const userId = e.target.value;
        const db = JSON.parse(localStorage.getItem('xfly_users_db')) || [];
        const usuario = db.find(u => u.id === userId);

        // Verificar si el atleta ya pasó por el nutricionista
        if (!usuario || !usuario.evaluacion || !usuario.evaluacion.imc) {
            mostrarMensaje('El atleta debe pasar por el nutricionista primero.', 'error');
            
            // Asegurarnos de que los controles se queden bloqueados
            document.getElementById('musculo-select').disabled = true;
            document.getElementById('ejercicios-select').disabled = true;
            document.getElementById('btn-add-lista').disabled = true;
            document.querySelectorAll('input[name="dias"]').forEach(cb => cb.disabled = true);
            
            // Limpiar UI y carrito
            rutinaTemporal = {
                Lunes: [], Martes: [], Miércoles: [], Jueves: [], Viernes: [], Sábado: [], Domingo: []
            };
            document.querySelectorAll('input[name="dias"]').forEach(cb => cb.checked = false);
            document.getElementById('calendario-container').innerHTML = `<div class="text-center text-gray-500 text-xs italic py-8">El atleta no tiene evaluación nutricional.</div>`;
            document.getElementById('btn-guardar-rutina').disabled = true;
            document.getElementById('btn-guardar-rutina').classList.add('opacity-50', 'cursor-not-allowed');
            return;
        }

        cargarRutinaEnCarrito(userId);
        
        // Habilitar controles
        document.getElementById('musculo-select').disabled = false;
        document.getElementById('ejercicios-select').disabled = false;
        document.getElementById('btn-add-lista').disabled = false;
        document.querySelectorAll('input[name="dias"]').forEach(cb => cb.disabled = false);
    });

    // Event listener para el select de Grupo Muscular (API)
    document.getElementById('musculo-select').addEventListener('change', (e) => {
        cargarEjerciciosDeAPI(e.target.value);
    });
});

// --- NAVEGACIÓN DE PESTAÑAS ---
function switchTab(tabId) {
    // Ocultar todos los tabs
    document.getElementById('tab-dashboard').classList.add('hidden');
    document.getElementById('tab-rutinas').classList.add('hidden');
    document.getElementById('tab-atletas').classList.add('hidden');
    document.getElementById('tab-asistencia').classList.add('hidden');

    // Resetear estilos de botones
    const btns = ['dashboard', 'rutinas', 'atletas', 'asistencia'];
    btns.forEach(id => {
        const btn = document.getElementById(`tab-btn-${id}`);
        btn.classList.remove('text-white', 'border-neon');
        btn.classList.add('text-gray-500', 'border-transparent');
    });

    // Mostrar el tab activo y estilizar su botón
    document.getElementById(`tab-${tabId}`).classList.remove('hidden');
    const activeBtn = document.getElementById(`tab-btn-${tabId}`);
    activeBtn.classList.remove('text-gray-500', 'border-transparent');
    activeBtn.classList.add('text-white', 'border-neon');
}

// --- DASHBOARD DE CLASES ---
function cargarDashboardClases() {
    // Mock data para las clases (ya que no existe DB de clases aún)
    const grupales = [
        { nombre: 'CrossFit WOD', hora: '18:00', participantes: 12 },
        { nombre: 'Spinning Intense', hora: '19:30', participantes: 8 }
    ];
    
    const privadas = [
        { cliente: 'Carlos Mendoza', hora: '16:00', enfoque: 'Pecho y Tríceps' },
        { cliente: 'Ana Rojas', hora: '17:00', enfoque: 'Pierna Completa' }
    ];

    const listGrupales = document.getElementById('clases-grupales-list');
    listGrupales.innerHTML = grupales.map(c => `
        <div class="flex justify-between items-center bg-xdark p-3 rounded border border-white/5">
            <div>
                <p class="text-sm font-bold text-white">${c.nombre}</p>
                <p class="text-[10px] text-gray-400 uppercase tracking-widest">${c.participantes} inscritos</p>
            </div>
            <span class="bg-neon/20 text-neon px-2 py-1 rounded text-xs font-bold">${c.hora}</span>
        </div>
    `).join('');

    const listPrivadas = document.getElementById('clases-privadas-list');
    listPrivadas.innerHTML = privadas.map(c => `
        <div class="flex justify-between items-center bg-xdark p-3 rounded border border-white/5">
            <div>
                <p class="text-sm font-bold text-white">${c.cliente}</p>
                <p class="text-[10px] text-gray-400 uppercase tracking-widest">${c.enfoque}</p>
            </div>
            <span class="bg-white/10 text-white px-2 py-1 rounded text-xs font-bold">${c.hora}</span>
        </div>
    `).join('');
}

// --- ESTADO DE ATLETAS ---
function cargarEstadoAtletas() {
    const db = JSON.parse(localStorage.getItem('xfly_users_db')) || [];
    const atletas = db.filter(u => u.rol === 'Atleta');

    const listaConRutina = document.getElementById('lista-con-rutina');
    const listaSinRutina = document.getElementById('lista-sin-rutina');
    
    listaConRutina.innerHTML = '';
    listaSinRutina.innerHTML = '';

    let conCount = 0;
    let sinCount = 0;

    atletas.forEach(atleta => {
        const hasRoutine = atleta.plan_entrenamiento && atleta.plan_entrenamiento.ejercicios && atleta.plan_entrenamiento.ejercicios.length > 0;
        
        const li = document.createElement('li');
        li.className = "flex justify-between items-center bg-xdark p-3 rounded border border-white/5";
        li.innerHTML = `
            <div>
                <p class="text-sm font-bold text-white">${atleta.nombre}</p>
                <p class="text-[10px] text-gray-400 uppercase tracking-widest">DNI: ${atleta.dni}</p>
            </div>
        `;

        if (hasRoutine) {
            li.innerHTML += `<button onclick="switchTab('rutinas'); document.getElementById('atleta-select').value='${atleta.id}'; document.getElementById('atleta-select').dispatchEvent(new Event('change'));" class="text-neon hover:text-white text-xs underline">Ver / Editar Rutina</button>`;
            listaConRutina.appendChild(li);
            conCount++;
        } else {
            li.innerHTML += `<button onclick="switchTab('rutinas'); document.getElementById('atleta-select').value='${atleta.id}'; document.getElementById('atleta-select').dispatchEvent(new Event('change'));" class="text-red-400 hover:text-white text-xs underline">Asignar Ahora</button>`;
            listaSinRutina.appendChild(li);
            sinCount++;
        }
    });

    if (conCount === 0) listaConRutina.innerHTML = '<li class="text-xs text-gray-500 italic">Ningún atleta tiene rutina asignada.</li>';
    if (sinCount === 0) listaSinRutina.innerHTML = '<li class="text-xs text-gray-500 italic">Todos los atletas tienen su rutina.</li>';
}

function cargarAtletas() {
    const select = document.getElementById('atleta-select');
    const db = JSON.parse(localStorage.getItem('xfly_users_db')) || [];
    const atletas = db.filter(u => u.rol === 'Atleta');
    
    select.innerHTML = '<option value="" disabled selected>Selecciona un atleta...</option>';
    
    if (atletas.length === 0) {
        select.innerHTML += '<option disabled>No hay atletas registrados</option>';
    } else {
        atletas.forEach(atleta => {
            select.innerHTML += `<option value="${atleta.id}">${atleta.nombre} (DNI: ${atleta.dni})</option>`;
        });
    }

    cargarEstadoAtletas();
}

// --- CARRITO DE RUTINAS ---
async function cargarEjerciciosDeAPI(categoryId) {
    const select = document.getElementById('ejercicios-select');
    select.innerHTML = '<option value="" disabled>Cargando ejercicios de la API...</option>';
    
    try {
        const response = await fetch(`https://wger.de/api/v2/exerciseinfo/?language=4&category=${categoryId}&limit=100`);
        if (!response.ok) throw new Error('Error en API');
        const data = await response.json();
        
        select.innerHTML = '';
        if (data.results && data.results.length > 0) {
            let validExercises = [];

            data.results.forEach(ex => {
                let name = ex.name;
                if (!name && ex.translations && ex.translations.length > 0) {
                    const esTranslation = ex.translations.find(t => t.language === 4);
                    if (esTranslation) name = esTranslation.name;
                    else {
                        const enTranslation = ex.translations.find(t => t.language === 2);
                        name = enTranslation ? enTranslation.name : ex.translations[0].name;
                    }
                }
                if (!name) return;

                const lowerName = name.toLowerCase();
                const ignoredTerms = ['burpee', 'montañero', 'mountain climber', 'caminata del oso', 'bear crawl'];
                if (ignoredTerms.some(term => lowerName.includes(term))) return;

                validExercises.push(name);
            });

            validExercises.sort((a, b) => a.localeCompare(b));

            validExercises.forEach(name => {
                const opt = document.createElement('option');
                opt.value = name;
                opt.textContent = name;
                select.appendChild(opt);
            });
        } else {
            select.innerHTML = '<option value="" disabled>No se encontraron ejercicios.</option>';
        }
    } catch (error) {
        console.error('Error fetching API:', error);
        select.innerHTML = '<option value="" disabled>Error de red al cargar la API.</option>';
    }
}

function agregarEjerciciosTemporal() {
    const selectEjercicios = document.getElementById('ejercicios-select');
    const ejerciciosSeleccionados = Array.from(selectEjercicios.selectedOptions).map(option => option.value);
    const diasSeleccionados = Array.from(document.querySelectorAll('input[name="dias"]:checked')).map(cb => cb.value);

    if (ejerciciosSeleccionados.length === 0) {
        mostrarMensaje('Selecciona al menos un ejercicio de la lista.', 'error');
        return;
    }
    if (diasSeleccionados.length === 0) {
        mostrarMensaje('Selecciona al menos un día de entrenamiento.', 'error');
        return;
    }

    diasSeleccionados.forEach(dia => {
        ejerciciosSeleccionados.forEach(ej => {
            if (!rutinaTemporal[dia].includes(ej)) {
                rutinaTemporal[dia].push(ej);
            }
        });
    });

    renderizarCarrito();
    
    // Limpiar selección para que puedan elegir otro músculo u otros días
    selectEjercicios.selectedIndex = -1;
    document.getElementById('musculo-select').selectedIndex = 0;
    document.querySelectorAll('input[name="dias"]').forEach(cb => cb.checked = false);
    
    selectEjercicios.innerHTML = '<option value="" disabled>Esperando selección de grupo muscular...</option>';
    
    mostrarMensaje('Ejercicios añadidos al calendario.', 'success');
}

function renderizarCarrito() {
    const container = document.getElementById('calendario-container');
    const btnGuardar = document.getElementById('btn-guardar-rutina');

    container.innerHTML = '';
    let hasExercises = false;
    
    const orderDias = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
    
    orderDias.forEach(dia => {
        const ejerciciosDia = rutinaTemporal[dia];
        if (ejerciciosDia && ejerciciosDia.length > 0) {
            hasExercises = true;
            
            const diaDiv = document.createElement('div');
            diaDiv.className = 'bg-xdark border border-white/5 rounded-lg p-4';
            
            let ejerciciosHTML = ejerciciosDia.map((ej, index) => `
                <li class="flex justify-between items-center text-sm mb-2 border-b border-white/5 pb-2 last:border-0 last:mb-0 last:pb-0">
                    <span class="text-gray-300">${ej}</span>
                    <button onclick="eliminarDelCarrito('${dia}', ${index})" class="text-gray-500 hover:text-red-500 transition-colors ml-4" title="Quitar"><i class="fa-solid fa-xmark"></i></button>
                </li>
            `).join('');
            
            diaDiv.innerHTML = `
                <h3 class="text-neon text-[10px] uppercase font-extrabold tracking-widest mb-3 flex items-center"><i class="fa-regular fa-calendar-check mr-2"></i> ${dia}</h3>
                <ul>${ejerciciosHTML}</ul>
            `;
            container.appendChild(diaDiv);
        }
    });

    if (!hasExercises) {
        container.innerHTML = `<div class="text-center text-gray-500 text-xs italic py-8">No has añadido ejercicios al calendario aún.</div>`;
        btnGuardar.disabled = true;
        btnGuardar.classList.add('opacity-50', 'cursor-not-allowed');
        return;
    }

    btnGuardar.disabled = false;
    btnGuardar.classList.remove('opacity-50', 'cursor-not-allowed');
}

function eliminarDelCarrito(dia, index) {
    rutinaTemporal[dia].splice(index, 1);
    renderizarCarrito();
}

function mostrarModalGuardar() {
    const userId = document.getElementById('atleta-select').value;
    
    if (!userId) {
        mostrarMensaje('Debes seleccionar un Atleta antes de guardar.', 'error');
        return;
    }

    const modal = document.getElementById('modal-guardar');
    modal.classList.remove('hidden');
    // Pequeño delay para la transición de opacidad
    setTimeout(() => {
        modal.classList.remove('opacity-0');
        modal.firstElementChild.classList.remove('scale-95');
    }, 10);
}

function cerrarModalGuardar() {
    const modal = document.getElementById('modal-guardar');
    modal.classList.add('opacity-0');
    modal.firstElementChild.classList.add('scale-95');
    setTimeout(() => {
        modal.classList.add('hidden');
    }, 300);
}

function confirmarGuardarRutina() {
    const userId = document.getElementById('atleta-select').value;
    const revisionDate = document.getElementById('revision-date-modal').value;

    if (!revisionDate) {
        alert('Por favor selecciona una fecha de revisión.');
        return;
    }

    const rutinaCopy = JSON.parse(JSON.stringify(rutinaTemporal));

    const planAsignado = {
        rutina: rutinaCopy,
        revision_fisica: revisionDate
    };

    let db = JSON.parse(localStorage.getItem('xfly_users_db')) || [];
    const usuarioIndex = db.findIndex(u => u.id === userId);
    const usuario = db[usuarioIndex];

    if (!usuario.evaluacion || !usuario.evaluacion.imc) {
        cerrarModalGuardar();
        mostrarMensaje('El atleta debe pasar por el nutricionista primero.', 'error');
        return;
    }

    // Siempre sobrescribimos la rutina completa porque el calendario es la única fuente de verdad ahora
    usuario.plan_entrenamiento = planAsignado;

    localStorage.setItem('xfly_users_db', JSON.stringify(db));

    cerrarModalGuardar();
    mostrarMensaje('Rutina guardada y asignada con éxito al dashboard del atleta.', 'success');
    
    document.getElementById('revision-date-modal').value = '';
    
    // Recargar el estado por si pasó de Sin Rutina a Con Rutina
    cargarEstadoAtletas();
    // Volver a cargar en UI para visualizar
    cargarRutinaEnCarrito(userId);
}

function cargarRutinaEnCarrito(userId) {
    const db = JSON.parse(localStorage.getItem('xfly_users_db')) || [];
    const usuario = db.find(u => u.id === userId);
    
    // Limpiar UI por defecto
    rutinaTemporal = {
        Lunes: [],
        Martes: [],
        Miércoles: [],
        Jueves: [],
        Viernes: [],
        Sábado: [],
        Domingo: []
    };
    document.querySelectorAll('input[name="dias"]').forEach(cb => cb.checked = false);

    if (usuario && usuario.plan_entrenamiento) {
        if (usuario.plan_entrenamiento.rutina) {
            // Cargar nueva estructura
            Object.keys(usuario.plan_entrenamiento.rutina).forEach(dia => {
                if (rutinaTemporal[dia] !== undefined) {
                    rutinaTemporal[dia] = [...usuario.plan_entrenamiento.rutina[dia]];
                }
            });
        } else if (usuario.plan_entrenamiento.ejercicios && usuario.plan_entrenamiento.dias) {
            // Migración automática del formato viejo al nuevo
            usuario.plan_entrenamiento.dias.forEach(dia => {
                if (rutinaTemporal[dia] !== undefined) {
                    rutinaTemporal[dia] = [...usuario.plan_entrenamiento.ejercicios];
                }
            });
        }
    }
    
    renderizarCarrito();
}

// --- ASISTENCIA (3 STRIKES) ---
function cargarTablaAsistencia() {
    const db = JSON.parse(localStorage.getItem('xfly_users_db')) || [];
    const containerGrupales = document.getElementById('grupales-container');
    const tbodyPrivadas = document.getElementById('asistencia-privadas-body');
    const atletas = db.filter(u => u.rol === 'Atleta');

    containerGrupales.innerHTML = '';
    tbodyPrivadas.innerHTML = '';

    if (atletas.length === 0) {
        containerGrupales.innerHTML = `<div class="text-center text-gray-500 text-xs italic py-4">No hay atletas registrados.</div>`;
        tbodyPrivadas.innerHTML = `<tr><td colspan="3" class="px-4 py-8 text-center text-gray-500 text-xs italic">No hay atletas registrados.</td></tr>`;
        return;
    }

    // Clasificar atletas de prueba
    const atletasFuncional = [];
    const atletasCrossfit = [];
    const atletasPrivadas = [];

    atletas.forEach((atleta, index) => {
        if (atleta.faltas_grupales === undefined) atleta.faltas_grupales = 0;
        
        // Simulación: índices pares a grupales, impares a privadas
        if (index % 2 === 0) {
            // Dividir los grupales entre Funcional y Crossfit
            if (index % 4 === 0) {
                atletasFuncional.push(atleta);
            } else {
                atletasCrossfit.push(atleta);
            }
        } else {
            atletasPrivadas.push(atleta);
        }
    });

    // Función auxiliar para renderizar una clase grupal
    const renderClassTable = (className, classAthletes) => {
        if (classAthletes.length === 0) return '';
        
        let rowsHTML = classAthletes.map(atleta => {
            let faltasHTML = `<span class="text-white font-bold">${atleta.faltas_grupales}</span> / 3`;
            if (atleta.faltas_grupales >= 3) {
                faltasHTML = `<span class="text-red-500 font-bold"><i class="fa-solid fa-triangle-exclamation mr-1"></i>${atleta.faltas_grupales}</span> / 3`;
            } else if (atleta.faltas_grupales > 0) {
                faltasHTML = `<span class="text-yellow-500 font-bold">${atleta.faltas_grupales}</span> / 3`;
            }

            const checkedStatus = atleta.asistencia_reciente ? 'checked' : '';
            const disabledStatus = atleta.membresia.estado === 'Inactivo' ? 'disabled' : '';

            return `
                <tr class="hover:bg-white/5 transition-colors">
                    <td class="px-4 py-3">
                        <p class="text-white font-semibold">${atleta.nombre}</p>
                        <p class="text-[10px] text-gray-400 uppercase tracking-widest">${atleta.membresia.estado === 'Inactivo' ? '<span class="text-red-500">Multado</span>' : 'Activo'}</p>
                    </td>
                    <td class="px-4 py-3 text-center tracking-widest text-xs">${faltasHTML}</td>
                    <td class="px-4 py-3 text-right">
                        <input type="checkbox" onchange="marcarAsistencia('${atleta.id}', this.checked)" ${checkedStatus} ${disabledStatus} class="w-5 h-5 accent-neon cursor-pointer bg-xdark border-white/20">
                    </td>
                </tr>
            `;
        }).join('');

        const classIdsJSON = JSON.stringify(classAthletes.map(a => a.id)).replace(/"/g, '&quot;');
        const hoy = new Date().toLocaleDateString();
        let historial = JSON.parse(localStorage.getItem('xfly_historial_asistencia')) || {};
        const yaCerrado = historial[`${className}_${hoy}`];
        
        const btnHtml = yaCerrado 
            ? `<button disabled class="bg-gray-600/50 text-gray-400 font-extrabold uppercase text-[9px] tracking-widest px-2 py-1.5 rounded cursor-not-allowed">Asistencia Cerrada <i class="fa-solid fa-check ml-1"></i></button>`
            : `<button onclick="aplicarPenalidadesPorClase('${className}', ${classIdsJSON})" class="bg-red-600/80 text-white font-extrabold uppercase text-[9px] tracking-widest px-2 py-1.5 rounded hover:bg-red-500 transition-colors">Cerrar Asistencia <i class="fa-solid fa-gavel ml-1"></i></button>`;

        return `
            <div class="mb-4 bg-xdark border border-white/5 rounded-lg overflow-hidden">
                <div class="bg-white/5 px-4 py-3 border-b border-white/5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                    <h3 class="text-neon text-xs font-bold uppercase tracking-widest"><i class="fa-solid fa-stopwatch mr-2"></i> ${className}</h3>
                    <div class="flex items-center gap-3">
                        <span class="text-[10px] bg-white/10 text-white px-2 py-1 rounded">${classAthletes.length} Atletas</span>
                        ${btnHtml}
                    </div>
                </div>
                <table class="w-full text-left text-sm">
                    <thead class="text-[9px] uppercase text-gray-500 bg-black/20">
                        <tr>
                            <th class="px-4 py-2">Atleta</th>
                            <th class="px-4 py-2 text-center">Faltas</th>
                            <th class="px-4 py-2 text-right">Asistencia</th>
                        </tr>
                    </thead>
                    <tbody class="divide-y divide-white/5">
                        ${rowsHTML}
                    </tbody>
                </table>
            </div>
        `;
    };

    let grupalesHTML = '';
    grupalesHTML += renderClassTable('Funcional - 08:00 AM', atletasFuncional);
    grupalesHTML += renderClassTable('Crossfit - 06:00 PM', atletasCrossfit);

    if (grupalesHTML === '') {
        grupalesHTML = `<div class="text-center text-gray-500 text-xs italic py-4">No hay atletas en clases grupales.</div>`;
    }

    containerGrupales.innerHTML = grupalesHTML;

    // Renderizar Privadas
    const btnPrivadas = document.getElementById('btn-cerrar-privadas');
    const hoyDate = new Date().toLocaleDateString();
    let hist = JSON.parse(localStorage.getItem('xfly_historial_asistencia')) || {};
    
    if (atletasPrivadas.length === 0) {
        tbodyPrivadas.innerHTML = `<tr><td colspan="3" class="px-4 py-8 text-center text-gray-500 text-xs italic">No hay atletas en clases privadas.</td></tr>`;
        btnPrivadas.style.display = 'none';
    } else {
        btnPrivadas.style.display = 'inline-block';
        if (hist[`Privadas_${hoyDate}`]) {
            btnPrivadas.disabled = true;
            btnPrivadas.className = "bg-gray-600/50 text-gray-400 font-extrabold uppercase text-[9px] tracking-widest px-3 py-1.5 rounded cursor-not-allowed";
            btnPrivadas.innerHTML = 'Asistencia Cerrada <i class="fa-solid fa-check ml-1"></i>';
            btnPrivadas.removeAttribute('onclick');
        } else {
            const idsPrivadasJSON = JSON.stringify(atletasPrivadas.map(a => a.id)).replace(/"/g, '&quot;');
            btnPrivadas.disabled = false;
            btnPrivadas.className = "bg-red-600/80 text-white font-extrabold uppercase text-[9px] tracking-widest px-3 py-1.5 rounded hover:bg-red-500 transition-colors";
            btnPrivadas.innerHTML = 'Cerrar Asistencia <i class="fa-solid fa-gavel ml-1"></i>';
            btnPrivadas.setAttribute('onclick', `aplicarPenalidadesPorClase('Privadas', ${idsPrivadasJSON})`);
        }

        atletasPrivadas.forEach(atleta => {
            let faltasHTML = `<span class="text-white font-bold">${atleta.faltas_grupales}</span> / 3`;
            if (atleta.faltas_grupales >= 3) {
                faltasHTML = `<span class="text-red-500 font-bold"><i class="fa-solid fa-triangle-exclamation mr-1"></i>${atleta.faltas_grupales}</span> / 3`;
            } else if (atleta.faltas_grupales > 0) {
                faltasHTML = `<span class="text-yellow-500 font-bold">${atleta.faltas_grupales}</span> / 3`;
            }

            const checkedStatus = atleta.asistencia_reciente ? 'checked' : '';
            const disabledStatus = atleta.membresia.estado === 'Inactivo' ? 'disabled' : '';

            const tr = document.createElement('tr');
            tr.className = "hover:bg-white/5 transition-colors";
            tr.innerHTML = `
                <td class="px-4 py-3">
                    <p class="text-white font-semibold">${atleta.nombre}</p>
                    <p class="text-[10px] text-gray-400 uppercase tracking-widest">${atleta.membresia.estado === 'Inactivo' ? '<span class="text-red-500">Multado</span>' : 'Activo'}</p>
                </td>
                <td class="px-4 py-3 text-center tracking-widest text-xs">${faltasHTML}</td>
                <td class="px-4 py-3 text-right">
                    <input type="checkbox" onchange="marcarAsistencia('${atleta.id}', this.checked)" ${checkedStatus} ${disabledStatus} class="w-5 h-5 accent-neon cursor-pointer bg-xdark border-white/20">
                </td>
            `;
            tbodyPrivadas.appendChild(tr);
        });
    }
}

function marcarAsistencia(userId, asistio) {
    let db = JSON.parse(localStorage.getItem('xfly_users_db')) || [];
    const usuarioIndex = db.findIndex(u => u.id === userId);
    if (usuarioIndex !== -1) {
        db[usuarioIndex].asistencia_reciente = asistio;
        localStorage.setItem('xfly_users_db', JSON.stringify(db));
    }
}

function aplicarPenalidadesPorClase(className, idsArray) {
    if (!idsArray || idsArray.length === 0) return;

    const hoy = new Date().toLocaleDateString();
    let historial = JSON.parse(localStorage.getItem('xfly_historial_asistencia')) || {};
    
    if (historial[`${className}_${hoy}`]) {
        mostrarMensaje(`La asistencia para ${className} ya fue cerrada el día de hoy.`, 'error');
        return;
    }

    if (!confirm(`¿Estás seguro de cerrar el control de asistencia para ${className}? Se penalizará con un strike a los ausentes.`)) return;

    let db = JSON.parse(localStorage.getItem('xfly_users_db')) || [];
    let penalizados = 0;
    let actualizados = 0;
    
    db = db.map(u => {
        if (u.rol === 'Atleta' && idsArray.includes(u.id) && u.membresia.estado !== 'Inactivo') {
            if (u.asistencia_reciente === false) {
                if (u.faltas_grupales === undefined) u.faltas_grupales = 0;
                
                u.faltas_grupales += 1;
                actualizados++;
                
                if (u.faltas_grupales >= 3) {
                    u.membresia.estado = 'Inactivo';
                    penalizados++;
                }
            }
            // Resetear la asistencia para la siguiente clase
            u.asistencia_reciente = false;
        }
        return u;
    });

    localStorage.setItem('xfly_users_db', JSON.stringify(db));
    
    // Guardar en historial que ya se cerró hoy
    historial[`${className}_${hoy}`] = true;
    localStorage.setItem('xfly_historial_asistencia', JSON.stringify(historial));
    
    if (penalizados > 0) {
        mostrarMensaje(`Se aplicaron multas a ${penalizados} atletas en ${className} por alcanzar 3 faltas.`, 'error');
    } else if (actualizados > 0) {
        mostrarMensaje(`Clase ${className} cerrada. Se aplicaron strikes a ${actualizados} ausentes.`, 'success');
    } else {
        mostrarMensaje(`Clase ${className} cerrada sin inasistencias. ¡Excelente!`, 'success');
    }
    
    // Refrescar UI
    cargarTablaAsistencia();
}

function verificarSesion() {
    const session = JSON.parse(localStorage.getItem('xfly_active_session'));
    if (!session || (session.rol !== 'Entrenador' && session.rol !== 'Administrador')) {
        window.location.href = 'login.html';
    } else {
        document.getElementById('user-greeting').innerText = `Hola, Coach ${session.nombre}`;
    }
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

    // Auto-hide after 5 seconds
    setTimeout(() => {
        msgContainer.classList.add('hidden');
    }, 5000);
}
