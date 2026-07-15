// js/mis_datos.js
// HU-05: Visualizar Perfil, IMC y Rutina

document.addEventListener('DOMContentLoaded', () => {
    const sessionData = JSON.parse(localStorage.getItem('xfly_active_session'));
    if (!sessionData) {
        window.location.href = 'login.html';
        return;
    }

    const db = JSON.parse(localStorage.getItem('xfly_users_db')) || [];
    const usuario = db.find(u => u.id === sessionData.id);

    if (usuario) {
        renderizarPerfil(usuario);
        renderizarIMC(usuario);
        renderizarPlanNutricional(usuario);
        renderizarRutina(usuario);
    }
});

function renderizarPerfil(usuario) {
    const contenedor = document.getElementById('perfil-info');
    
    // Estado de membresía en color
    const estadoColor = usuario.membresia.estado === 'Activo' ? 'text-neon' : 'text-red-500';

    contenedor.innerHTML = `
        <div>
            <p class="text-[10px] text-gray-500 uppercase font-bold">Nombres</p>
            <p class="text-white font-semibold">${usuario.nombre}</p>
        </div>
        <div>
            <p class="text-[10px] text-gray-500 uppercase font-bold">Documento / ID</p>
            <p class="text-white font-semibold">${usuario.dni} / ${usuario.id}</p>
        </div>
        <div>
            <p class="text-[10px] text-gray-500 uppercase font-bold">Plan Actual</p>
            <p class="text-white font-semibold">${usuario.membresia.plan}</p>
        </div>
        <div>
            <p class="text-[10px] text-gray-500 uppercase font-bold">Estado</p>
            <p class="${estadoColor} font-bold uppercase tracking-wider text-sm">${usuario.membresia.estado}</p>
        </div>
    `;
}

function renderizarIMC(usuario) {
    const contenedor = document.getElementById('imc-info');
    
    if (!usuario.evaluacion) {
        contenedor.innerHTML = `
            <div class="flex flex-col items-center justify-center py-6 text-center">
                <i class="fa-solid fa-file-medical text-3xl mb-3 text-gray-600"></i>
                <p class="text-xs text-gray-500 font-semibold uppercase">Sin evaluación registrada</p>
                <p class="text-[10px] mt-1">Visita al nutricionista para tu pase.</p>
            </div>
        `;
        return;
    }

    const { imc, peso, talla, categoria } = usuario.evaluacion;
    
    contenedor.innerHTML = `
        <div class="flex justify-between items-end mb-4">
            <div>
                <p class="text-[40px] font-heading leading-none text-white">${imc}</p>
                <p class="text-neon font-bold text-xs uppercase tracking-widest mt-1">${categoria}</p>
            </div>
            <i class="fa-solid fa-weight-scale text-3xl text-gray-700"></i>
        </div>
        <div class="grid grid-cols-2 gap-4 border-t border-white/5 pt-4 mt-2">
            <div>
                <p class="text-[10px] text-gray-500 uppercase font-bold">Peso (kg)</p>
                <p class="text-white font-semibold">${peso}</p>
            </div>
            <div>
                <p class="text-[10px] text-gray-500 uppercase font-bold">Talla (m)</p>
                <p class="text-white font-semibold">${talla}</p>
            </div>
        </div>
    `;
}

function renderizarPlanNutricional(usuario) {
    // Renderizar Plan Nutricional si existe
    if (usuario.evaluacion && usuario.evaluacion.calorias_diarias) {
        const ev = usuario.evaluacion;
        document.getElementById('nutri-objetivo').innerText = ev.objetivo;
        document.getElementById('nutri-kcal').innerText = ev.calorias_diarias;
        document.getElementById('nutri-pro').innerText = ev.macros.proteina + 'g';
        document.getElementById('nutri-carb').innerText = ev.macros.carbohidratos + 'g';
        document.getElementById('nutri-gras').innerText = ev.macros.grasas + 'g';
        
        const panel = document.getElementById('panel-nutricional');
        if(panel) panel.classList.remove('hidden');
    }
}

function renderizarRutina(usuario) {
    const contenedor = document.getElementById('rutina-container');
    
    if (!usuario.plan_entrenamiento || !usuario.plan_entrenamiento.rutina) {
        contenedor.innerHTML = `
            <div class="flex flex-col items-center justify-center py-12 text-center border-2 border-dashed border-white/10 rounded-xl">
                <i class="fa-solid fa-calendar-xmark text-4xl mb-4 text-gray-600"></i>
                <p class="text-sm text-gray-500 font-semibold uppercase">No tienes rutinas asignadas</p>
                <p class="text-xs mt-2 text-gray-600 max-w-xs">El head coach debe configurar tu bloque de entrenamiento tras tu evaluación.</p>
            </div>
        `;
        return;
    }

    const rutinaSemanal = usuario.plan_entrenamiento.rutina;
    const dias = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
    
    let hasExercises = false;
    let htmlContent = '<div class="space-y-6">';

    dias.forEach(dia => {
        const ejerciciosDia = rutinaSemanal[dia];
        if (ejerciciosDia && ejerciciosDia.length > 0) {
            hasExercises = true;
            
            const listaEjercicios = ejerciciosDia.map((ej, idx) => `
                <div class="flex items-center gap-4 bg-xdark border border-white/5 p-3 rounded-xl hover:border-neon/30 transition-colors group mb-2">
                    <div class="w-6 h-6 rounded-full bg-neon/10 text-neon flex items-center justify-center font-heading text-[10px]">
                        ${idx + 1}
                    </div>
                    <div class="flex-grow">
                        <p class="text-white font-semibold text-xs group-hover:text-neon transition-colors">${ej}</p>
                    </div>
                    <div>
                        <span class="text-[10px] text-gray-500"><i class="fa-solid fa-fire text-orange-500"></i></span>
                    </div>
                </div>
            `).join('');

            htmlContent += `
                <div>
                    <h4 class="text-neon text-[10px] uppercase font-extrabold tracking-widest mb-3 flex items-center border-b border-white/10 pb-2">
                        <i class="fa-regular fa-calendar-check mr-2"></i> ${dia}
                    </h4>
                    ${listaEjercicios}
                </div>
            `;
        }
    });
    
    htmlContent += '</div>';

    if (!hasExercises) {
        contenedor.innerHTML = `
            <div class="flex flex-col items-center justify-center py-12 text-center border-2 border-dashed border-white/10 rounded-xl">
                <i class="fa-solid fa-calendar-xmark text-4xl mb-4 text-gray-600"></i>
                <p class="text-sm text-gray-500 font-semibold uppercase">Rutina vacía</p>
                <p class="text-xs mt-2 text-gray-600 max-w-xs">Tu entrenador ha creado una rutina pero no ha añadido ejercicios aún.</p>
            </div>
        `;
        return;
    }

    // Agregar fecha de revisión
    const fechaRevision = usuario.plan_entrenamiento.revision_fisica;
    const revisionHTML = fechaRevision ? `
        <div class="mt-8 p-4 bg-neon/10 border border-neon/30 rounded-xl flex items-center gap-4">
            <i class="fa-solid fa-calendar-day text-neon text-2xl"></i>
            <div>
                <p class="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Próxima Revisión Física</p>
                <p class="text-white font-bold text-sm">${fechaRevision}</p>
            </div>
        </div>
    ` : '';

    contenedor.innerHTML = htmlContent + revisionHTML;
}
