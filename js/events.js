// events.js - gerencia lógica dos eventos (camada de dados)
const Events = (function(){
  function generateId(){
    return 'evt_' + Math.random().toString(36).slice(2,9);
  }

  function list(){
  // OBS: Ponto de integração com backend / BD - GET /api/events
  // Em uma aplicação de produção isto chamaria a API e retornaria resultados ordenados
  // pelo servidor ou uma ordenação client-side após buscar os eventos.
    return Storage.loadEvents().sort((a,b)=> new Date(a.date) - new Date(b.date));
  }

  function create(data){
    const evt = {
      id: generateId(),
      name: data.name,
      description: data.description||'',
      date: data.date,
      time: data.time,
      location: data.location,
      participants: data.participants||[]
    };
  // OBS: Ponto de integração com backend / BD - POST /api/events
  // Você faria POST com `data` para o servidor e o servidor criaria/retornaria o evento criado
  // com um ID canônico atribuído pelo banco de dados.
    Storage.addEvent(evt);
    return evt;
  }

  function update(id, data){
  // OBS: Ponto de integração com backend / BD - PUT /api/events/:id
  // Enviar `data` para atualizar o evento no servidor.
    return Storage.updateEvent(id, data);
  }

  function remove(id){
  // OBS: Ponto de integração com backend / BD - DELETE /api/events/:id
    Storage.deleteEvent(id);
  }

  function get(id){
  // OBS: Ponto de integração com backend / BD - GET /api/events/:id
    return Storage.getEvent(id);
  }

  function seedSample(){
    if(Storage.loadEvents().length===0){
      const sample = [
        {id:generateId(), name:'Conferência de QA', description:'Um encontro sobre boas práticas em testes', date: new Date(Date.now()+86400000).toISOString().slice(0,10), time:'09:00', location:'Auditório A', participants:[]},
        {id:generateId(), name:'Workshop React', description:'Hands-on com React 18', date: new Date(Date.now()+3*86400000).toISOString().slice(0,10), time:'14:00', location:'Lab 2', participants:[]},
      ];
      Storage.saveEvents(sample);
    }
  }

  return {list, create, update, remove, get, seedSample};
})();
