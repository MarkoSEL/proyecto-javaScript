// js/common.js
function logout() {
    localStorage.removeItem('xfly_active_session');
    window.location.href = 'login.html';
}

// Inicializador de base de datos mock
function seedDatabase() {
    let db = JSON.parse(localStorage.getItem('xfly_users_db'));
    if (!db || db.length === 0) {
        db = [
            { id: '1', nombre: 'Atleta Prueba', correo: 'cliente@xfly.com', password: 'password123', rol: 'Atleta', dni: '11111111', membresia: { plan: 'Black Gold', estado: 'Activo' }, rutina: [], asistencia_reciente: false },
            { id: '2', nombre: 'Coach Max', correo: 'entrenador@xfly.com', password: 'password123', rol: 'Entrenador', dni: '22222222' },
            { id: '3', nombre: 'Admin Master', correo: 'admin@xfly.com', password: 'password123', rol: 'Administrador', dni: '33333333' },
            { id: '4', nombre: 'Nutri Fit', correo: 'nutricionista@xfly.com', password: 'password123', rol: 'Nutricionista', dni: '44444444' },
            { id: '5', nombre: 'Recepción Desk', correo: 'recepcion@xfly.com', password: 'password123', rol: 'Recepcion', dni: '55555555' }
        ];
        localStorage.setItem('xfly_users_db', JSON.stringify(db));
    }
}
seedDatabase();

// Seed Clases DB para evitar problemas con fetch en file://
function seedClassesDatabase() {
    let db = JSON.parse(localStorage.getItem('xfly_classes_db'));
    if (!db || db.length === 0 || (db.length > 0 && !db[0].dia)) {
        db = [
            { id: 'C001', disciplina: 'Circuito Funcional', entrenador: 'Coach Marko', dia: 'Lunes', hora: '07:00', aforo_max: 20, cupos_ocupados: 15 },
            { id: 'C002', disciplina: 'Circuito HIIT', entrenador: 'Coach Luis', dia: 'Martes', hora: '08:30', aforo_max: 15, cupos_ocupados: 15 },
            { id: 'C003', disciplina: 'X-Spinning DJ Live', entrenador: 'Coach Marko', dia: 'Miércoles', hora: '18:00', aforo_max: 25, cupos_ocupados: 10 },
            { id: 'C004', disciplina: 'Combat Box', entrenador: 'Coach Luis', dia: 'Jueves', hora: '19:00', aforo_max: 12, cupos_ocupados: 5 },
            { id: 'C005', disciplina: 'Power Lifting Elite', entrenador: 'Coach Marko', dia: 'Viernes', hora: '20:00', aforo_max: 10, cupos_ocupados: 2 },
            { id: 'C006', disciplina: 'Yoga Alto Rendimiento', entrenador: 'Coach Luis', dia: 'Sábado', hora: '10:00', aforo_max: 15, cupos_ocupados: 0 }
        ];
        localStorage.setItem('xfly_classes_db', JSON.stringify(db));
    }
}
seedClassesDatabase();
