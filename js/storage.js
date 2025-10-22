// storage.js - abstrai localStorage para eventos e auth
const Storage = (function(){
  const KEY_EVENTS = 'eventhub_events_v1';
  const KEY_AUTH = 'eventhub_auth_v1';

  function loadEvents(){
    try{
      const raw = localStorage.getItem(KEY_EVENTS);
      if(!raw) return [];
      return JSON.parse(raw);
    }catch(e){
      console.error('Falha ao carregar events', e);
      return [];
    }
  }

  // OBS: Ponto de integração com backend / BD
  // Em uma aplicação real, loadEvents faria uma chamada a um endpoint de API, por exemplo:
  // GET /api/events
  // O backend consultaria o banco de dados e retornaria os objetos de evento serializados.
  // Exemplo (pseudocódigo):
  // return fetch('/api/events').then(r => r.json());

  function saveEvents(events){
    localStorage.setItem(KEY_EVENTS, JSON.stringify(events));
  // OBS: Ponto de integração com backend / BD
  // Ao invés de salvar no localStorage, você faria um POST/PUT para a API:
  // POST /api/events (para substituir em massa ou enviar o estado completo) ou
  // enviar requisições de create/update individuais por evento.
  // Exemplo (pseudocódigo):
  // fetch('/api/events', {method: 'PUT', body: JSON.stringify(events)})
  }

  function addEvent(evt){
    const events = loadEvents();
    events.push(evt);
    saveEvents(events);
  // OBS: Ponto de integração com backend / BD
  // Aqui você chamaria POST /api/events para criar o evento no banco de dados.
  // Exemplo (pseudocódigo):
  // fetch('/api/events', {method: 'POST', body: JSON.stringify(evt)})
  }

  function updateEvent(id, updated){
    const events = loadEvents();
    const idx = events.findIndex(e=>e.id===id);
    if(idx===-1) return false;
    events[idx] = {...events[idx], ...updated};
    saveEvents(events);
  // OBS: Ponto de integração com backend / BD
  // Aqui você chamaria PUT /api/events/:id com os campos atualizados.
  // Exemplo (pseudocódigo):
  // fetch(`/api/events/${id}`, {method: 'PUT', body: JSON.stringify(updated)})
  return true;
  }

  function deleteEvent(id){
    const events = loadEvents();
    const next = events.filter(e=>e.id!==id);
    saveEvents(next);
  // OBS: Ponto de integração com backend / BD
  // Aqui você chamaria DELETE /api/events/:id para remover o evento do banco de dados.
  // Exemplo (pseudocódigo):
  // fetch(`/api/events/${id}`, {method: 'DELETE'})
  }

  function getEvent(id){
    const events = loadEvents();
    return events.find(e=>e.id===id) || null;
  }
  // OBS: Ponto de integração com backend / BD
  // Para buscar um único evento no backend: GET /api/events/:id
  // Exemplo (pseudocódigo):
  // return fetch(`/api/events/${id}`).then(r => r.json());

  function setAuth(user){
    localStorage.setItem(KEY_AUTH, JSON.stringify(user));
  }

  function getAuth(){
    try{const raw = localStorage.getItem(KEY_AUTH); return raw?JSON.parse(raw):null}catch(e){return null}
  }

  function clearAuth(){
    localStorage.removeItem(KEY_AUTH);
  }

  return {loadEvents, saveEvents, addEvent, updateEvent, deleteEvent, getEvent, setAuth, getAuth, clearAuth};
})();
