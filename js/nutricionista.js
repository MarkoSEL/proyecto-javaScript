// js/nutricionista.js
// HU-03: Nutricionista - Calcular IMC

document.addEventListener('DOMContentLoaded', () => {
    verificarSesion();
    cargarAtletas();

    const form = document.getElementById('imc-form');
    form.addEventListener('submit', (e) => {
        e.preventDefault(); // Evita recarga del formulario

        const userId = document.getElementById('atleta-select').value;
        const peso = parseFloat(document.getElementById('atleta-peso').value);
        const talla = parseFloat(document.getElementById('atleta-talla').value);
        const edad = parseInt(document.getElementById('atleta-edad').value);
        const sexo = document.getElementById('atleta-sexo').value;
        const factorActividad = parseFloat(document.getElementById('atleta-actividad').value);
        const objetivo = document.getElementById('atleta-objetivo').value;

        calcularEvaluacionIntegral(userId, peso, talla, edad, sexo, factorActividad, objetivo);
    });
});

function verificarSesion() {
    const session = JSON.parse(localStorage.getItem('xfly_active_session'));
    if (!session || (session.rol !== 'Nutricionista' && session.rol !== 'Administrador')) {
        // Redirigir a login si no tiene permisos
        window.location.href = 'login.html';
    } else {
        document.getElementById('user-greeting').innerText = `Hola, ${session.nombre}`;
    }
}

function cargarAtletas() {
    const select = document.getElementById('atleta-select');
    const db = JSON.parse(localStorage.getItem('xfly_users_db')) || [];
    
    // Filtramos solo a los atletas
    const atletas = db.filter(u => u.rol === 'Atleta');
    
    select.innerHTML = '<option value="" disabled selected>Selecciona un atleta...</option>';
    
    if (atletas.length === 0) {
        select.innerHTML += '<option disabled>No hay atletas registrados</option>';
    } else {
        atletas.forEach(atleta => {
            select.innerHTML += `<option value="${atleta.id}">${atleta.nombre} (DNI: ${atleta.dni})</option>`;
        });
    }
}

function calcularEvaluacionIntegral(userId, peso, talla, edad, sexo, factorActividad, objetivo) {
    const msgContainer = document.getElementById('msg-container');
    let db = JSON.parse(localStorage.getItem('xfly_users_db')) || [];
    
    // Buscar el usuario por ID
    const usuarioIndex = db.findIndex(u => u.id === userId);
    
    if (usuarioIndex === -1) {
        mostrarMensaje('Error: Usuario no encontrado en la base de datos.', 'error');
        return;
    }

    // 1. Calcular IMC
    const imcRaw = peso / (talla * talla);
    const imc = parseFloat(imcRaw.toFixed(2));
    
    let categoria = "";
    if (imc < 18.5) categoria = "Bajo peso";
    else if (imc >= 18.5 && imc <= 24.9) categoria = "Peso normal";
    else if (imc >= 25 && imc <= 29.9) categoria = "Sobrepeso";
    else categoria = "Obesidad";

    // 2. Calcular Tasa Metabólica Basal (Mifflin-St Jeor)
    // Hombres: (10 × peso en kg) + (6.25 × altura en cm) - (5 × edad en años) + 5
    // Mujeres: (10 × peso en kg) + (6.25 × altura en cm) - (5 × edad en años) - 161
    const tallaCm = talla * 100;
    let tmb = 0;
    if (sexo === 'H') {
        tmb = (10 * peso) + (6.25 * tallaCm) - (5 * edad) + 5;
    } else {
        tmb = (10 * peso) + (6.25 * tallaCm) - (5 * edad) - 161;
    }

    // 3. Gasto Energético Total (TDEE)
    let caloriasMantenimiento = tmb * factorActividad;

    // 4. Ajustar por Objetivo
    let caloriasFinales = caloriasMantenimiento;
    if (objetivo === 'volumen') {
        caloriasFinales += 500;
    } else if (objetivo === 'definicion') {
        caloriasFinales -= 500;
    }
    caloriasFinales = Math.round(caloriasFinales);

    // 5. Distribución de Macronutrientes
    // Proteína: 2.2g x kg
    // Grasa: 0.8g x kg
    // Carbos: Resto
    const gramosProteina = Math.round(peso * 2.2);
    const gramosGrasa = Math.round(peso * 0.8);
    
    const caloriasProteina = gramosProteina * 4;
    const caloriasGrasa = gramosGrasa * 9;
    
    const caloriasRestantes = caloriasFinales - (caloriasProteina + caloriasGrasa);
    const gramosCarbos = caloriasRestantes > 0 ? Math.round(caloriasRestantes / 4) : 0;

    // Guardar en el objeto del usuario
    db[usuarioIndex].evaluacion = {
        peso: peso,
        talla: talla,
        edad: edad,
        sexo: sexo,
        factor_actividad: factorActividad,
        objetivo: objetivo,
        imc: imc,
        categoria: categoria,
        calorias_diarias: caloriasFinales,
        macros: {
            proteina: gramosProteina,
            grasas: gramosGrasa,
            carbohidratos: gramosCarbos
        },
        fecha: new Date().toISOString()
    };

    // Actualizar localStorage
    localStorage.setItem('xfly_users_db', JSON.stringify(db));

    // Renderizar Resultados en la UI
    document.getElementById('res-kcal').innerHTML = `${caloriasFinales} <span class="text-xl text-gray-400 font-sans tracking-normal">Kcal</span>`;
    document.getElementById('res-imc').innerText = `IMC: ${imc} (${categoria}) | Meta: ${objetivo.toUpperCase()}`;
    
    document.getElementById('res-pro').innerText = `${gramosProteina}g`;
    document.getElementById('res-gras').innerText = `${gramosGrasa}g`;
    document.getElementById('res-carb').innerText = `${gramosCarbos}g`;
    
    document.getElementById('resultados-panel').classList.remove('hidden');

    mostrarMensaje(`Evaluación Integral guardada exitosamente.`, 'success');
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
