// main.js - orquestra aplicações e ligações de eventos
(function(){
  // seed sample data
  Events.seedSample();

  const todo = [];

  function init(){
    // função inicial UI baseada na autenticação
  // OBS: Ponto de integração com backend / autenticação
  // Aqui você poderia validar um token de autenticação armazenado em cookies/localStorage
  // chamando GET /api/auth/me ou similar para atualizar a sessão e informações do usuário.
    const user = Auth.currentUser();
    if(user){
      UI.showDashboard();
      refreshList();
    }else{
      UI.showLogin();
    }

    bindLogin();
    bindGlobal();
    bindFormEvent();
    bindListActions();
    bindSearch();
  }

  function refreshList(query){
    let events = Events.list();
    if(query){
      const q = query.toLowerCase();
      events = events.filter(e=> (e.name||'').toLowerCase().includes(q) || (e.location||'').toLowerCase().includes(q) || (e.description||'').toLowerCase().includes(q));
    }
    UI.renderEvents(events);
  }

  function bindLogin(){
    const form = UI.selectors.formLogin;
    form.addEventListener('submit', (ev)=>{
      ev.preventDefault();
      if(!form.checkValidity()){
        form.classList.add('was-validated');
        return;
      }
      const email = document.getElementById('login-email').value.trim();
      const pass = document.getElementById('login-password').value;
      const r = Auth.login(email, pass);
      if(r.ok){
        UI.showToast('Login bem-sucedido', 'success');
        UI.showDashboard();
        refreshList();
      }else{
        UI.showToast(r.message, 'danger');
      }
    });

    document.getElementById('btn-logout').addEventListener('click', ()=>{
      Auth.logout();
      UI.showToast('Logout realizado', 'secondary');
      UI.showLogin();
    });
  }

  function bindGlobal(){
    document.getElementById('btn-add-event').addEventListener('click', ()=>{
      UI.openEventForm('new');
    });

    // delegate details/edit/delete
    UI.selectors.eventsList.addEventListener('click', (ev)=>{
      const btn = ev.target.closest('button');
      if(!btn) return;
      const id = btn.getAttribute('data-id');
      if(btn.classList.contains('btn-details')){
        const evt = Events.get(id);
        if(evt) UI.openDetails(evt);
      }else if(btn.classList.contains('btn-edit')){
        const evt = Events.get(id);
        if(evt) UI.openEventForm('edit', evt);
      }else if(btn.classList.contains('btn-delete')){
        UI.confirmDelete(id);
      }
    });

    // confirm delete
    document.getElementById('btn-confirm-delete').addEventListener('click', ()=>{
      const id = document.getElementById('modal-delete').getAttribute('data-id');
  // OBS: Ponto de integração com backend / BD - DELETE /api/events/:id
  // Exemplo: await fetch(`/api/events/${id}`, {method:'DELETE', headers:{Authorization: 'Bearer ...'}})
      Events.remove(id);
      UI.showToast('Evento excluído', 'success');
      bootstrap.Modal.getInstance(document.getElementById('modal-delete')).hide();
      refreshList();
    });
  }

  function bindFormEvent(){
    const form = document.getElementById('form-event');
    form.addEventListener('submit', (ev)=>{
      ev.preventDefault();
      form.classList.add('was-validated');

      // Custom validation: date must be greater than today
      const dateInput = document.getElementById('event-date');
      // clear previous custom validity
      dateInput.setCustomValidity('');
      const sel = dateInput.value;
      if(sel){
        const [y,m,d] = sel.split('-').map(Number);
        const selectedDate = new Date(y, m-1, d);
        const today = new Date();
        today.setHours(0,0,0,0);
        if(selectedDate.getTime() <= today.getTime()){
          dateInput.setCustomValidity('A data deve ser maior que hoje');
          UI.showToast('A data do evento deve ser maior que a data de hoje.', 'danger');
          const errDate = document.getElementById('error-event-date');
          if(errDate) errDate.textContent = 'A data deve ser maior que hoje.';
          // keep validation visual state and stop submission
          form.classList.add('was-validated');
          return;
        }
      }

      if(!form.checkValidity()) return;
      const id = document.getElementById('event-id').value;
      const data = {
        name: document.getElementById('event-name').value.trim(),
        description: document.getElementById('event-desc').value.trim(),
        date: document.getElementById('event-date').value,
        time: document.getElementById('event-time').value,
        location: document.getElementById('event-location').value.trim()
      };
      // Uniqueness checks (case-insensitive). When editing, exclude current id.
      const events = Events.list();
      const nameConflict = events.some(e => e.name && data.name && e.name.toLowerCase() === data.name.toLowerCase() && e.id !== id);
      const locationConflict = events.some(e => e.location && data.location && e.location.toLowerCase() === data.location.toLowerCase() && e.id !== id);
  // clear previous custom validity for these fields
  const nameInput = document.getElementById('event-name');
  const locInput = document.getElementById('event-location');
  nameInput.setCustomValidity('');
  locInput.setCustomValidity('');
      if(nameConflict){
  nameInput.setCustomValidity('Já existe um evento com este nome');
        UI.showToast('Já existe um evento com este nome. Escolha outro nome.', 'danger');
        const err = document.getElementById('error-event-name');
        if(err) err.textContent = 'Já existe um evento com este nome.';
        form.classList.add('was-validated');
        return;
      }
      if(locationConflict){
  locInput.setCustomValidity('Já existe um evento neste local');
        UI.showToast('Já existe um evento cadastrado neste local. Escolha outro local.', 'danger');
        const errL = document.getElementById('error-event-location');
        if(errL) errL.textContent = 'Já existe um evento cadastrado neste local.';
        form.classList.add('was-validated');
        return;
      }

      if(id){
  // OBS: Ponto de integração com backend / BD - PUT /api/events/:id
        Events.update(id, data);
        UI.showToast('Evento atualizado com sucesso', 'success');
      }else{
  // OBS: Ponto de integração com backend / BD - POST /api/events
        Events.create(data);
        UI.showToast('Evento criado com sucesso', 'success');
      }
      // clear inline errors on success
      const errName = document.getElementById('error-event-name'); if(errName) errName.textContent = 'Nome é obrigatório.';
      const errLoc = document.getElementById('error-event-location'); if(errLoc) errLoc.textContent = 'Local é obrigatório.';
      const errDateClear = document.getElementById('error-event-date'); if(errDateClear) errDateClear.textContent = 'Data é obrigatória.';
      bootstrap.Modal.getInstance(document.getElementById('modal-event')).hide();
      refreshList();
    });
  }

  function bindListActions(){
    // nothing extra for now
  }

  function bindSearch(){
    const input = UI.selectors.searchInput;
    let t;
    input.addEventListener('input', ()=>{
      clearTimeout(t);
      t = setTimeout(()=>refreshList(input.value), 200);
    });
  }

  // auto init
  document.addEventListener('DOMContentLoaded', init);
})();
