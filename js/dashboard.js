// js/dashboard.js
// HU-06: Visualizar Horarios
// HU-07: Reservar Cupo

document.addEventListener('DOMContentLoaded', () => {
    verificarSesion();
    inicializarClases();
});

let sessionData = null;

function verificarSesion() {
    sessionData = JSON.parse(localStorage.getItem('xfly_active_session'));
    if (!sessionData) {
        window.location.href = 'login.html';
    } else {
        document.getElementById('user-greeting').innerText = `Hola, ${sessionData.nombre}`;
        
        // HU-12: Verificar Penalidad
        const db = JSON.parse(localStorage.getItem('xfly_users_db')) || [];
        const usuarioCompleto = db.find(u => u.id === sessionData.id);
        if (usuarioCompleto && usuarioCompleto.membresia && usuarioCompleto.membresia.estado === 'Inactivo') {
            const banner = document.getElementById('penalty-banner');
            if(banner) banner.classList.remove('hidden');
        }

        // Inicialización del Date Input
        const dateInput = document.getElementById('cp-dia');
        if (dateInput) {
            const today = new Date().toISOString().split('T')[0];
            dateInput.min = today;
            renderizarClasesPersonales();
        }
    }
}

// HU-06: Cargar JSON externo (simulado como BD inicial) y renderizar
async function inicializarClases() {
    let clasesDB = JSON.parse(localStorage.getItem('xfly_classes_db'));

    // Si no existe la DB local de clases, la inicializamos haciendo Fetch al JSON
    if (!clasesDB || clasesDB.length === 0) {
        try {
            const respuesta = await fetch('data/clases.json');
            if (!respuesta.ok) throw new Error('Error al cargar archivo JSON');
            
            clasesDB = await respuesta.json();
            
            // Guardamos en LocalStorage para poder modificar aforos luego
            localStorage.setItem('xfly_classes_db', JSON.stringify(clasesDB));
        } catch (error) {
            console.error("Error obteniendo clases.json:", error);
            document.getElementById('clases-grid').innerHTML = `
                <div class="col-span-1 md:col-span-2 lg:col-span-3 bg-red-900/20 border border-red-500/50 p-6 rounded-xl text-center">
                    <p class="text-red-400 font-semibold text-sm">No se pudieron cargar los horarios en este momento.</p>
                </div>
            `;
            return;
        }
    }

    renderizarClases(clasesDB);
}

function renderizarClases(clasesArray) {
    const contenedor = document.getElementById('clases-grid');
    contenedor.innerHTML = ''; // Limpiar loading state

    if (clasesArray.length === 0) {
        contenedor.innerHTML = '<p class="text-gray-500">No hay clases disponibles.</p>';
        return;
    }

    const db = JSON.parse(localStorage.getItem('xfly_users_db')) || [];
    const usuarioCompleto = db.find(u => u.id === sessionData.id);
    const reservasAtleta = usuarioCompleto && usuarioCompleto.reservas ? usuarioCompleto.reservas : [];

    // HU-06: Iterar usando .forEach() para pintar
    clasesArray.forEach(clase => {
        // Calcular estado de aforo
        const cuposRestantes = clase.aforo_max - clase.cupos_ocupados;
        const estaLleno = cuposRestantes <= 0;
        const yaReservado = reservasAtleta.includes(clase.id);
        
        let badgeHTML = '';
        if (yaReservado) {
            badgeHTML = `<span class="bg-green-500/20 text-green-400 border border-green-500/30 px-2 py-1 rounded text-[10px] uppercase font-bold tracking-widest">Inscrito</span>`;
        } else if (estaLleno) {
            badgeHTML = `<span class="bg-red-500/20 text-red-500 border border-red-500/30 px-2 py-1 rounded text-[10px] uppercase font-bold tracking-widest">SOLD OUT</span>`;
        } else if (cuposRestantes <= 5) {
            badgeHTML = `<span class="bg-orange-500/20 text-orange-400 border border-orange-500/30 px-2 py-1 rounded text-[10px] uppercase font-bold tracking-widest">Pocos Cupos (${cuposRestantes})</span>`;
        } else {
            badgeHTML = `<span class="bg-neon/10 text-neon border border-neon/30 px-2 py-1 rounded text-[10px] uppercase font-bold tracking-widest">Disponible (${cuposRestantes})</span>`;
        }

        let btnClass = 'bg-neon text-xdark hover:bg-white transform hover:scale-[1.02]';
        let btnText = 'Reservar Cupo';
        let fnReservar = `onclick="reservarClase('${clase.id}')"`;

        if (yaReservado) {
            btnClass = 'opacity-100 cursor-not-allowed bg-green-600 text-white';
            btnText = 'Cupo Reservado <i class="fa-solid fa-check ml-1"></i>';
            fnReservar = 'disabled';
        } else if (estaLleno) {
            btnClass = 'opacity-50 cursor-not-allowed bg-gray-600 text-white';
            btnText = 'Clase Llena';
            fnReservar = 'disabled';
        }

        const tarjeta = `
            <div class="bg-xgray border border-white/10 p-6 rounded-2xl relative transition-all duration-300 hover:border-white/30 flex flex-col justify-between h-full group ${yaReservado ? 'border-green-500/30 shadow-[0_0_15px_rgba(22,163,74,0.1)]' : ''}">
                <div>
                    <div class="flex justify-between items-start mb-4">
                        ${badgeHTML}
                        <span class="text-white/50 text-xs font-bold"><i class="fa-regular fa-clock mr-1"></i>${clase.dia} | ${clase.hora}</span>
                    </div>
                    
                    <h3 class="font-heading text-xl uppercase mb-1 group-hover:text-neon transition-colors">${clase.disciplina}</h3>
                    <p class="text-gray-400 text-xs font-bold uppercase tracking-wider mb-6"><i class="fa-solid fa-location-dot mr-2"></i>Coach ${clase.entrenador}</p>
                </div>

                <div class="pt-4 border-t border-white/5">
                    <button ${fnReservar} class="w-full ${btnClass} font-extrabold uppercase text-xs tracking-widest py-3 rounded transition-all duration-300">
                        ${btnText}
                    </button>
                </div>
            </div>
        `;

        contenedor.innerHTML += tarjeta;
    });
}

// HU-07: Lógica de Reserva
function reservarClase(claseId) {
    let clasesDB = JSON.parse(localStorage.getItem('xfly_classes_db')) || [];
    let usersDB = JSON.parse(localStorage.getItem('xfly_users_db')) || [];
    
    // Encontrar la clase
    const claseIndex = clasesDB.findIndex(c => c.id === claseId);
    if (claseIndex === -1) return;
    const claseSeleccionada = clasesDB[claseIndex];

    // Encontrar al usuario activo
    const userIndex = usersDB.findIndex(u => u.id === sessionData.id);
    if (userIndex === -1) return;
    const usuario = usersDB[userIndex];

    // Inicializar arreglo reservas si no existe
    if (!usuario.reservas) {
        usuario.reservas = [];
    }

    // Validación HU-12: Cuenta inactiva (Multado)
    if (usuario.membresia && usuario.membresia.estado === 'Inactivo') {
        mostrarMensaje('Error: Tu cuenta está suspendida por inasistencia. Regulariza tu multa.', 'error');
        return;
    }

    // Validación 1: Verificar duplicidad (El atleta no puede reservar la misma clase dos veces)
    // HU-07 requiere usar .includes(), validaremos buscando si claseId está en el arreglo de strings
    if (usuario.reservas.includes(claseId)) {
        mostrarMensaje('Error: Ya tienes una reserva activa para esta clase.', 'error');
        return;
    }

    // Validación 2: Verificar Aforo
    if (claseSeleccionada.cupos_ocupados >= claseSeleccionada.aforo_max) {
        mostrarMensaje('Error: La clase ya alcanzó su aforo máximo (Sold Out).', 'error');
        // Opcional: Re-renderizar para actualizar vista si quedó desfasada
        renderizarClases(clasesDB);
        return;
    }

    // Procesar Reserva:
    // 1. Añadir al usuario
    usuario.reservas.push(claseId);
    
    // 2. Incrementar ocupación de la clase
    clasesDB[claseIndex].cupos_ocupados += 1;

    // 3. Guardar cambios en localStorage
    localStorage.setItem('xfly_users_db', JSON.stringify(usersDB));
    localStorage.setItem('xfly_classes_db', JSON.stringify(clasesDB));

    // 4. Feedback en el DOM
    mostrarMensaje(`¡Reserva confirmada con éxito para ${claseSeleccionada.disciplina}!`, 'success');

    // 5. Actualizar la vista (Tarjetas)
    renderizarClases(clasesDB);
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

// ==========================================
// CLASES PERSONALES (CALENDARIO Y HORARIOS)
// ==========================================

let fechaActual = new Date();
let mesMostrado = fechaActual.getMonth();
let anioMostrado = fechaActual.getFullYear();
let diaSeleccionado = null;

function onEntrenadorChange() {
    const entrenador = document.getElementById('cp-entrenador').value;
    if (entrenador) {
        document.getElementById('cp-calendario-container').classList.remove('hidden');
        renderizarCalendario();
    } else {
        document.getElementById('cp-calendario-container').classList.add('hidden');
        document.getElementById('cp-horas-container').classList.add('hidden');
        document.getElementById('form-clase-personal').classList.add('hidden');
    }
}

function cambiarMes(delta) {
    mesMostrado += delta;
    if (mesMostrado > 11) {
        mesMostrado = 0;
        anioMostrado++;
    } else if (mesMostrado < 0) {
        mesMostrado = 11;
        anioMostrado--;
    }
    renderizarCalendario();
}

function renderizarCalendario() {
    const grid = document.getElementById('calendario-grid');
    const labelMesAnio = document.getElementById('calendario-mes-anio');
    grid.innerHTML = '';
    
    const meses = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
    labelMesAnio.innerText = `${meses[mesMostrado]} ${anioMostrado}`;

    const primerDia = new Date(anioMostrado, mesMostrado, 1).getDay();
    const diasEnMes = new Date(anioMostrado, mesMostrado + 1, 0).getDate();
    
    const hoy = new Date();
    hoy.setHours(0,0,0,0);

    // Celdas vacías antes del día 1
    for (let i = 0; i < primerDia; i++) {
        grid.innerHTML += `<div class="p-2"></div>`;
    }

    for (let i = 1; i <= diasEnMes; i++) {
        const fechaCelda = new Date(anioMostrado, mesMostrado, i);
        fechaCelda.setHours(0,0,0,0);
        
        const fechaStr = `${anioMostrado}-${String(mesMostrado + 1).padStart(2, '0')}-${String(i).padStart(2, '0')}`;
        
        const esPasado = fechaCelda < hoy;
        const esHoy = fechaCelda.getTime() === hoy.getTime();
        const esSeleccionado = diaSeleccionado === fechaStr;

        let clasesBtn = "w-full aspect-square flex items-center justify-center rounded-full text-sm transition-all ";
        
        if (esPasado) {
            clasesBtn += "text-gray-600 cursor-not-allowed opacity-50";
            grid.innerHTML += `<div class="p-1"><button type="button" class="${clasesBtn}" disabled>${i}</button></div>`;
        } else {
            if (esSeleccionado) {
                clasesBtn += "bg-neon text-xdark font-bold shadow-[0_0_10px_rgba(204,255,0,0.5)]";
            } else if (esHoy) {
                clasesBtn += "border border-neon text-neon hover:bg-neon/20 font-bold";
            } else {
                clasesBtn += "text-gray-300 hover:bg-white/10 hover:text-white";
            }
            grid.innerHTML += `<div class="p-1"><button type="button" onclick="seleccionarDia('${fechaStr}')" class="${clasesBtn}">${i}</button></div>`;
        }
    }
}

function seleccionarDia(fechaStr) {
    diaSeleccionado = fechaStr;
    document.getElementById('cp-dia').value = fechaStr;
    renderizarCalendario(); // repintar para marcar seleccionado
    
    document.getElementById('cp-horas-container').classList.remove('hidden');
    document.getElementById('form-clase-personal').classList.add('hidden'); // Ocultar submit hasta elegir hora
    renderizarHoras();
}

function renderizarHoras() {
    const grid = document.getElementById('horas-grid');
    grid.innerHTML = '';
    
    const entrenador = document.getElementById('cp-entrenador').value;
    if (!entrenador || !diaSeleccionado) return;

    // Obtener todas las reservas del sistema para cruzar datos
    const usersDB = JSON.parse(localStorage.getItem('xfly_users_db')) || [];
    let todasLasClasesPersonales = [];
    usersDB.forEach(u => {
        if (u.clases_personales) {
            // Añadir ID del atleta para saber si es MIO
            u.clases_personales.forEach(cp => {
                todasLasClasesPersonales.push({...cp, atletaId: u.id});
            });
        }
    });

    const horasDisponibles = [];
    // Desde 06:00 hasta 20:00 (última reserva posible porque dura 2H hasta las 22:00)
    for (let h = 6; h <= 20; h++) {
        horasDisponibles.push(`${String(h).padStart(2, '0')}:00`);
    }

    const clasesGrupales = JSON.parse(localStorage.getItem('xfly_classes_db')) || [];
    
    // Convertir 'diaSeleccionado' (ej. 2026-07-15) al día de la semana
    const fechaObj = new Date(diaSeleccionado + "T00:00:00");
    const diasSemana = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
    const nombreDia = diasSemana[fechaObj.getDay()];

    horasDisponibles.forEach(horaStr => {
        const horaInt = parseInt(horaStr.split(':')[0]);

        // Verificar Bloqueos
        let bloqueado = false;
        let razon = "";
        let ocupadoPorMi = false;

        // 1. Validar cruces con Clases Grupales reales
        if (!bloqueado) {
            clasesGrupales.forEach(cg => {
                if (cg.entrenador === entrenador && cg.dia === nombreDia) {
                    const hCg = parseInt(cg.hora.split(':')[0]);
                    // Si el entrenador ya tiene una clase grupal a esa hora, o en la hora siguiente (ya que la clase personal dura 2h y chocaria)
                    if (horaInt === hCg || horaInt + 1 === hCg) {
                        bloqueado = true;
                        razon = "Clase Grupal";
                    }
                }
            });
        }

        // 2. Clases Personales (Duran 2 horas, así que la hora elegida y la siguiente están ocupadas)
        if (!bloqueado) {
            todasLasClasesPersonales.forEach(cp => {
                if (cp.entrenador === entrenador && cp.dia === diaSeleccionado) {
                    const hCP = parseInt(cp.hora.split(':')[0]);
                    // Choque si la hora a renderizar es la misma de la reserva, o es la reserva+1
                    if (horaInt === hCP || horaInt === hCP + 1) {
                        bloqueado = true;
                        if (cp.atletaId === sessionData.id) {
                            ocupadoPorMi = true;
                            razon = "Mi Reserva";
                        } else {
                            razon = "Ocupado";
                        }
                    }
                    // También choca si la hora a renderizar + 1 es igual a la reserva (se traslapan)
                    if (horaInt + 1 === hCP) {
                        bloqueado = true;
                        razon = "Traslape";
                    }
                }
            });
        }

        // 3. Mis propias clases con OTROS entrenadores
        if (!bloqueado) {
            todasLasClasesPersonales.forEach(cp => {
                if (cp.atletaId === sessionData.id && cp.dia === diaSeleccionado) {
                    const hCP = parseInt(cp.hora.split(':')[0]);
                    if (horaInt === hCP || horaInt === hCP + 1 || horaInt + 1 === hCP) {
                        bloqueado = true;
                        ocupadoPorMi = true;
                        razon = "Otra Reserva";
                    }
                }
            });
        }

        if (bloqueado) {
            let badgeColor = ocupadoPorMi ? 'bg-neon/10 text-neon border-neon/30' : 'bg-red-900/20 text-red-500 border-red-500/30';
            grid.innerHTML += `
                <button type="button" disabled class="w-full py-2 rounded text-xs font-bold uppercase tracking-wider border ${badgeColor} opacity-60 cursor-not-allowed">
                    ${horaStr} <br><span class="text-[9px] font-normal lowercase">${razon}</span>
                </button>
            `;
        } else {
            grid.innerHTML += `
                <button type="button" onclick="seleccionarHora('${horaStr}')" class="w-full py-2 rounded text-xs font-bold uppercase tracking-wider border border-white/20 bg-xdark text-white hover:border-neon hover:text-neon transition-colors">
                    ${horaStr}
                </button>
            `;
        }
    });
}

function seleccionarHora(horaStr) {
    document.getElementById('cp-hora').value = horaStr;
    const form = document.getElementById('form-clase-personal');
    form.classList.remove('hidden');

    const entrenador = document.getElementById('cp-entrenador').value;
    document.getElementById('res-coach-txt').innerText = entrenador;
    
    // Calcular hora de fin
    const hInt = parseInt(horaStr.split(':')[0]);
    const horaFin = `${String(hInt + 2).padStart(2, '0')}:00`;
    document.getElementById('res-fecha-txt').innerText = `${diaSeleccionado} | ${horaStr} a ${horaFin}`;
    
    // Feedback visual en la cuadrícula (resaltar el botón seleccionado)
    // Para simplificar, repintamos y aplicamos estilo
    const botones = document.getElementById('horas-grid').querySelectorAll('button:not([disabled])');
    botones.forEach(btn => {
        if (btn.innerText.includes(horaStr)) {
            btn.className = "w-full py-2 rounded text-xs font-bold uppercase tracking-wider border border-neon bg-neon/10 text-neon transition-colors";
        } else {
            btn.className = "w-full py-2 rounded text-xs font-bold uppercase tracking-wider border border-white/20 bg-xdark text-white hover:border-neon hover:text-neon transition-colors";
        }
    });
}

function reservarClasePersonal(event) {
    event.preventDefault();
    
    let usersDB = JSON.parse(localStorage.getItem('xfly_users_db')) || [];
    const userIndex = usersDB.findIndex(u => u.id === sessionData.id);
    if (userIndex === -1) return;
    const usuario = usersDB[userIndex];

    if (usuario.membresia && usuario.membresia.estado === 'Inactivo') {
        mostrarMensaje('Error: Tu cuenta está suspendida por inasistencia. Regulariza tu multa.', 'error');
        return;
    }

    const entrenador = document.getElementById('cp-entrenador').value;
    const dia = document.getElementById('cp-dia').value;
    const hora = document.getElementById('cp-hora').value;

    if (!entrenador || !dia || !hora) {
        mostrarMensaje('Por favor, completa todos los campos de la reserva.', 'error');
        return;
    }

    // Proceder con la reserva (las validaciones estrictas ya se hicieron al renderizar la UI de horas)
    if (!usuario.clases_personales) usuario.clases_personales = [];
    
    usuario.clases_personales.push({
        id: 'CP-' + Date.now(),
        entrenador: entrenador,
        dia: dia,
        hora: hora
    });

    localStorage.setItem('xfly_users_db', JSON.stringify(usersDB));
    mostrarMensaje('¡Sesión privada agendada con éxito!', 'success');
    
    // Resetear form y actualizar vista
    document.getElementById('cp-entrenador').value = "";
    onEntrenadorChange();
    renderizarClasesPersonales();
}

function renderizarClasesPersonales() {
    const listContainer = document.getElementById('clases-personales-list');
    if(!listContainer) return;

    const db = JSON.parse(localStorage.getItem('xfly_users_db')) || [];
    const usuario = db.find(u => u.id === sessionData.id);
    const clasesPersonales = usuario && usuario.clases_personales ? usuario.clases_personales : [];

    if (clasesPersonales.length === 0) {
        listContainer.innerHTML = '<p class="text-gray-500 text-sm italic">No tienes sesiones privadas programadas.</p>';
        return;
    }

    // Ordenar por fecha y hora
    clasesPersonales.sort((a, b) => {
        const dateA = new Date(`${a.dia}T${a.hora}`);
        const dateB = new Date(`${b.dia}T${b.hora}`);
        return dateA - dateB;
    });

    listContainer.innerHTML = clasesPersonales.map(cp => {
        const hInt = parseInt(cp.hora.split(':')[0]);
        const hFin = `${String(hInt + 2).padStart(2, '0')}:00`;
        return `
            <div class="bg-xdark border border-white/10 rounded-lg p-4 flex justify-between items-center group hover:border-white/30 transition-colors">
                <div class="flex items-center gap-4">
                    <div class="bg-white/5 p-3 rounded-full text-neon group-hover:scale-110 transition-transform">
                        <i class="fa-solid fa-user-ninja"></i>
                    </div>
                    <div>
                        <h4 class="text-white font-bold text-sm tracking-wide">${cp.entrenador}</h4>
                        <p class="text-xs text-gray-400 uppercase tracking-widest mt-1"><i class="fa-regular fa-calendar mr-1"></i> ${cp.dia}</p>
                    </div>
                </div>
                <div class="text-right">
                    <span class="bg-white/10 text-white px-2 py-1 rounded text-xs font-bold block"><i class="fa-regular fa-clock mr-1"></i> ${cp.hora} - ${hFin}</span>
                </div>
            </div>
        `;
    }).join('');
}
