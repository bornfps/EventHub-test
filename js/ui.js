// ui.js - renderização e interações com DOM
const UI = (function(){
  const selectors = {
    viewLogin: document.getElementById('view-login'),
    viewDashboard: document.getElementById('view-dashboard'),
    formLogin: document.getElementById('form-login'),
    btnLogout: document.getElementById('btn-logout'),
    btnAddEvent: document.getElementById('btn-add-event'),
    eventsList: document.getElementById('events-list'),
    modalEvent: document.getElementById('modal-event'),
    modalDetails: document.getElementById('modal-details'),
    modalDelete: document.getElementById('modal-delete'),
    toastContainer: document.getElementById('toast-container'),
    searchInput: document.getElementById('search-input')
  };

  const bsModalEvent = new bootstrap.Modal(selectors.modalEvent);
  const bsModalDetails = new bootstrap.Modal(selectors.modalDetails);
  const bsModalDelete = new bootstrap.Modal(selectors.modalDelete);

  // Attach input listeners once to clear validation state when user types
  function attachInputClearers(){
    const nameInput = document.getElementById('event-name');
    const locInput = document.getElementById('event-location');
    const dateInput = document.getElementById('event-date');
    if(nameInput){
      nameInput.addEventListener('input', ()=>{
        nameInput.setCustomValidity('');
        const err = document.getElementById('error-event-name'); if(err) err.textContent = 'Nome é obrigatório.';
      });
    }
    if(locInput){
      locInput.addEventListener('input', ()=>{
        locInput.setCustomValidity('');
        const err = document.getElementById('error-event-location'); if(err) err.textContent = 'Local é obrigatório.';
      });
    }
    if(dateInput){
      dateInput.addEventListener('input', ()=>{
        dateInput.setCustomValidity('');
        const err = document.getElementById('error-event-date'); if(err) err.textContent = 'Data é obrigatória.';
      });
    }
  }
  // call once
  document.addEventListener('DOMContentLoaded', attachInputClearers);

  function showLogin(){
    selectors.viewLogin.classList.remove('d-none');
    selectors.viewDashboard.classList.add('d-none');
  }

  function showDashboard(){
    selectors.viewLogin.classList.add('d-none');
    selectors.viewDashboard.classList.remove('d-none');
  }

  function renderEvents(events){
    selectors.eventsList.innerHTML = '';
    if(events.length===0){
      selectors.eventsList.innerHTML = '<div class="col-12"><div class="alert alert-info">Nenhum evento encontrado. Clique em "Adicionar Novo Evento" para criar um.</div></div>';
      return;
    }
    events.forEach(evt=>{
      const col = document.createElement('div'); col.className='col-sm-6 col-lg-4';
      const card = document.createElement('div'); card.className='card p-3 event-card';
      card.innerHTML = `
        <div class="d-flex justify-content-between align-items-start">
          <div>
            <h5 class="card-title" data-testid="event-name-${evt.id}">${escapeHtml(evt.name)}</h5>
            <div class="text-muted small">${escapeHtml(evt.date)} • ${escapeHtml(evt.time)}</div>
          </div>
          <div class="text-end">
            <button class="btn btn-sm btn-outline-primary mb-1 btn-details" data-id="${evt.id}" data-testid="btn-details-${evt.id}">Detalhes</button>
            <button class="btn btn-sm btn-outline-secondary mb-1 btn-edit" data-id="${evt.id}" data-testid="btn-edit-${evt.id}">Editar</button>
            <button class="btn btn-sm btn-outline-danger mb-1 btn-delete" data-id="${evt.id}" data-testid="btn-delete-${evt.id}">Excluir</button>
          </div>
        </div>
        <p class="mt-3 mb-0">${escapeHtml(evt.location)}</p>
        <p class="text-muted small mt-2">${escapeHtml(evt.description || '')}</p>
      `;
      col.appendChild(card);
      selectors.eventsList.appendChild(col);
    });
  }

  function escapeHtml(str){
    if(!str) return '';
    return String(str).replace(/[&<>"']/g, function(m){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":"&#39;"}[m];});
  }

  function openEventForm(mode, evt){
    const title = document.getElementById('modal-event-title');
    document.getElementById('form-event').reset();
    // clear validation classes
    document.getElementById('form-event').classList.remove('was-validated');
    // ensure date input custom validity is cleared and min is set to tomorrow
    const dateInput = document.getElementById('event-date');
    if(dateInput){
      dateInput.setCustomValidity('');
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const yyyy = tomorrow.getFullYear();
      const mm = String(tomorrow.getMonth() + 1).padStart(2, '0');
      const dd = String(tomorrow.getDate()).padStart(2, '0');
      dateInput.setAttribute('min', `${yyyy}-${mm}-${dd}`);
    }
    // clear name/location custom validity as well
    const nameInput = document.getElementById('event-name');
    const locInput = document.getElementById('event-location');
    if(nameInput) nameInput.setCustomValidity('');
    if(locInput) locInput.setCustomValidity('');
    if(mode==='edit' && evt){
      title.textContent = 'Editar Evento';
      document.getElementById('event-id').value = evt.id;
      document.getElementById('event-name').value = evt.name;
      document.getElementById('event-desc').value = evt.description || '';
      document.getElementById('event-date').value = evt.date;
      document.getElementById('event-time').value = evt.time;
      document.getElementById('event-location').value = evt.location;
    }else{
      title.textContent = 'Novo Evento';
      document.getElementById('event-id').value = '';
    }
    bsModalEvent.show();
  }

  function closeEventForm(){ bsModalEvent.hide(); }

  function openDetails(evt){
  // OBS: Ponto de integração com backend / BD: aqui você pode buscar detalhes adicionais no servidor
  // ex.: GET /api/events/:id para obter informações atualizadas, participantes, anexos, etc.
    document.getElementById('details-title').textContent = evt.name;
    const body = document.getElementById('details-body');
    body.innerHTML = `
      <p><strong>Data:</strong> ${escapeHtml(evt.date)} ${escapeHtml(evt.time)}</p>
      <p><strong>Local:</strong> ${escapeHtml(evt.location)}</p>
      <p><strong>Descrição:</strong><br/>${escapeHtml(evt.description)}</p>
    `;
    bsModalDetails.show();
  }

  function confirmDelete(id){
    selectors.modalDelete.setAttribute('data-id', id);
    bsModalDelete.show();
  }

  function showToast(message, type='success'){
    const id = 't_'+Date.now();
    const div = document.createElement('div');
    div.className = `toast align-items-center text-bg-${type} border-0`;
    div.setAttribute('role','alert');
    div.setAttribute('aria-live','assertive');
    div.setAttribute('aria-atomic','true');
    div.id = id;
    div.innerHTML = `
      <div class="d-flex">
        <div class="toast-body">${escapeHtml(message)}</div>
        <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Close"></button>
      </div>
    `;
    selectors.toastContainer.appendChild(div);
    const bsToast = new bootstrap.Toast(div, {delay:3000});
    bsToast.show();
    // remove after hidden
    div.addEventListener('hidden.bs.toast', ()=>div.remove());
  }

  return {selectors, showLogin, showDashboard, renderEvents, openEventForm, closeEventForm, openDetails, confirmDelete, showToast};
})();
