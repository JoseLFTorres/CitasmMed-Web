const ICONS = {
    paciente: '<svg class="patient-icon" viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="2"><circle cx="14" cy="14" r="11"/><circle cx="14" cy="11" r="4"/><path d="M6 22c1-5 5-7 8-7s7 2 8 7"/></svg>'
};

function aviso(mensaje) {
    const toast = document.getElementById('toast');
    if (!toast) return;
    toast.textContent = mensaje;
    toast.hidden = false;
    clearTimeout(window.avisoTimeout);
    window.avisoTimeout = setTimeout(() => { toast.hidden = true; }, 3000);
}

document.querySelectorAll('[data-pendiente]').forEach(elemento => {
    elemento.addEventListener('click', evento => {
        evento.preventDefault();
        aviso('Este apartado está en desarrollo.');
    });
});

const pacientesEjemplo = [
    { id: 1, nombre: 'Ana López', telefono: '771 350 1991' },
    { id: 2, nombre: 'Roberto Díaz', telefono: '771 248 7630' },
    { id: 3, nombre: 'María Hernández', telefono: '771 419 2856' }
];
const clave = 'citasmed_demo_pacientes_web_v1';
let pacientes = [];
try {
    const guardados = JSON.parse(localStorage.getItem(clave));
    pacientes = Array.isArray(guardados) ? guardados : pacientesEjemplo.map(p => ({ ...p }));
} catch {
    pacientes = pacientesEjemplo.map(p => ({ ...p }));
}

function guardar() {
    try { localStorage.setItem(clave, JSON.stringify(pacientes)); } catch {}
}

const lista = document.getElementById('lista-pacientes');
const buscador = document.getElementById('buscar-paciente');
const modal = document.getElementById('modal-paciente');
const formulario = document.getElementById('form-paciente');
let editarId = null;

function textoSeguro(valor) {
    return String(valor).replace(/[&<>"']/g, letra => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[letra]));
}

function dibujarPacientes() {
    if (!lista) return;
    const busqueda = (buscador?.value || '').toLocaleLowerCase('es').trim();
    const encontrados = pacientes.filter(p =>
        p.nombre.toLocaleLowerCase('es').includes(busqueda) || p.telefono.includes(busqueda)
    );
    if (!encontrados.length) {
        lista.innerHTML = '<p class="empty">No se encontraron pacientes.</p>';
        return;
    }
    lista.innerHTML = encontrados.map(p => `
        <div class="patient-item">
            ${ICONS.paciente}
            <div class="patient-info"><strong>${textoSeguro(p.nombre)}</strong><small>Tel. ${textoSeguro(p.telefono)}</small></div>
            <button class="btn-outline" type="button" data-editar="${p.id}">Actualizar</button>
        </div>
    `).join('');
    lista.querySelectorAll('[data-editar]').forEach(boton => {
        boton.addEventListener('click', () => abrirModal(Number(boton.dataset.editar)));
    });
}

function abrirModal(id = null) {
    if (!modal || !formulario) return;
    editarId = id;
    const paciente = pacientes.find(p => p.id === id);
    document.getElementById('titulo-modal').textContent = paciente ? 'Actualizar paciente' : 'Registrar paciente';
    document.getElementById('nombre-paciente').value = paciente?.nombre || '';
    document.getElementById('telefono-paciente').value = paciente?.telefono || '';
    modal.hidden = false;
    document.getElementById('nombre-paciente').focus();
}

function cerrarModal() {
    if (modal) modal.hidden = true;
}

buscador?.addEventListener('input', dibujarPacientes);
document.getElementById('registrar-paciente')?.addEventListener('click', () => abrirModal());
document.getElementById('cancelar-modal')?.addEventListener('click', cerrarModal);
modal?.addEventListener('click', evento => { if (evento.target === modal) cerrarModal(); });
document.addEventListener('keydown', evento => { if (evento.key === 'Escape') cerrarModal(); });
formulario?.addEventListener('submit', evento => {
    evento.preventDefault();
    const nombre = document.getElementById('nombre-paciente').value.trim();
    const telefono = document.getElementById('telefono-paciente').value.trim();
    if (!nombre || !telefono) return;
    if (editarId !== null) {
        const paciente = pacientes.find(p => p.id === editarId);
        if (paciente) Object.assign(paciente, { nombre, telefono });
    } else {
        pacientes.push({ id: Date.now(), nombre, telefono });
    }
    guardar();
    cerrarModal();
    dibujarPacientes();
    aviso(editarId === null ? 'Paciente agregado a la demostración.' : 'Paciente actualizado en la demostración.');
});

dibujarPacientes();
