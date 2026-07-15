// js/register.js
// HU-01: Registro y Pago Integrado

document.addEventListener('DOMContentLoaded', () => {
    // 0. Auto-seleccionar plan desde los parámetros de la URL (HU-16/Index)
    const urlParams = new URLSearchParams(window.location.search);
    const planDesdeUrl = urlParams.get('plan');
    if (planDesdeUrl) {
        const planSelect = document.getElementById('reg-plan');
        if (planDesdeUrl === 'Pase Individual') {
            planSelect.value = 'Xfly Basic';
        } else if (planDesdeUrl === 'Acceso Total') {
            planSelect.value = 'Xfly Pro';
        } else if (planDesdeUrl === 'VIP Elite') {
            planSelect.value = 'Xfly Max';
        }
    }

    const form = document.getElementById('registroForm');
    
    form.addEventListener('submit', (e) => {
        // Detener la recarga del formulario (Obligatorio)
        e.preventDefault();

        // 1. Obtener valores
        const nombre = document.getElementById('reg-nombre').value.trim();
        const correo = document.getElementById('reg-correo').value.trim();
        const password = document.getElementById('reg-password').value;
        const dni = document.getElementById('reg-dni').value.trim();
        const plan = document.getElementById('reg-plan').value;
        const tarjeta = document.getElementById('reg-tarjeta').value.trim().replace(/\s/g, ''); // Quitar espacios
        const expiracion = document.getElementById('reg-expiracion').value.trim();
        const cvv = document.getElementById('reg-cvv').value.trim();

        // Contenedor de errores DOM
        const errorContainer = document.getElementById('error-container');
        errorContainer.classList.add('hidden');
        errorContainer.innerHTML = '';

        // 2. Validaciones RegEx (Obligatorias)
        const regexNombre = /^[A-Za-zÁÉÍÓÚáéíóúÑñ\s]+$/;
        const regexCorreo = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        const regexDni = /^\d{8}$/; // Adicionado por contexto (DNI usualmente de 8 digitos numéricos)
        const regexTarjeta = /^\d{16}$/;
        const regexExpiracion = /^(0[1-9]|1[0-2])\/\d{2}$/;
        const regexCvv = /^\d{3}$/;

        // Validar nombre
        if (!regexNombre.test(nombre)) {
            mostrarError("El nombre solo debe contener letras y espacios.");
            return;
        }

        // Validar correo
        if (!regexCorreo.test(correo)) {
            mostrarError("Formato de correo electrónico inválido.");
            return;
        }

        // Validar contraseña
        if (password.length < 6) {
            mostrarError("La contraseña debe tener al menos 6 caracteres.");
            return;
        }

        // Validar DNI
        if (!regexDni.test(dni)) {
            mostrarError("El DNI debe tener exactamente 8 dígitos numéricos.");
            return;
        }

        // Validar plan
        if (!plan) {
            mostrarError("Debes seleccionar un plan de membresía.");
            return;
        }

        // Validar Tarjeta
        if (!regexTarjeta.test(tarjeta)) {
            mostrarError("El número de tarjeta debe tener exactamente 16 dígitos numéricos.");
            return;
        }

        // Validar Expiración
        if (!regexExpiracion.test(expiracion)) {
            mostrarError("La fecha de expiración debe tener el formato MM/AA.");
            return;
        }

        // Validar CVV
        if (!regexCvv.test(cvv)) {
            mostrarError("El CVV debe tener exactamente 3 dígitos numéricos.");
            return;
        }

        // 3. Procesar datos en LocalStorage (Persistencia)
        let xfly_users_db = JSON.parse(localStorage.getItem('xfly_users_db')) || [];

        // Verificar si el correo o DNI ya existe
        const existeUsuario = xfly_users_db.some(u => u.correo === correo || u.dni === dni);
        if (existeUsuario) {
            mostrarError("Ya existe una cuenta con ese correo electrónico o DNI.");
            return;
        }

        // Generar un ID único (sencillo basado en Date)
        const newUserId = 'U' + Date.now();

        // Crear objeto usuario
        const nuevoUsuario = {
            id: newUserId,
            nombre: nombre,
            correo: correo,
            password: password, // NOTA: en un entorno real la contraseña debería ir hasheada.
            dni: dni,
            rol: "Atleta", // Asignamos rol por defecto
            membresia: {
                plan: plan,
                estado: "Activo",
                fecha_inicio: new Date().toISOString()
            },
            reservas: [], // HU-07
            asistencia: false, // HU-11
            asistencia_reciente: true // HU-12
            // evaluacion / rutina se agregan luego por el nutricionista y entrenador (HU-03, HU-04)
        };

        // Guardar en la "Base de Datos" (Array en LocalStorage)
        xfly_users_db.push(nuevoUsuario);
        localStorage.setItem('xfly_users_db', JSON.stringify(xfly_users_db));

        // 4. Marcar Sesión Activa (xfly_active_session)
        // Guardamos un objeto simple con datos de sesión
        const sesionActiva = {
            id: nuevoUsuario.id,
            nombre: nuevoUsuario.nombre,
            rol: nuevoUsuario.rol
        };
        localStorage.setItem('xfly_active_session', JSON.stringify(sesionActiva));

        // 5. Redirigir al dashboard (Éxito)
        window.location.href = 'dashboard.html';
    });

    // Función auxiliar para inyectar errores en el DOM sin usar alert()
    function mostrarError(mensaje) {
        const errorContainer = document.getElementById('error-container');
        errorContainer.innerHTML = `<i class="fa-solid fa-circle-exclamation mr-2"></i>${mensaje}`;
        errorContainer.classList.remove('hidden');
        
        // Scroll hacia arriba para que el usuario vea el error
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
});
