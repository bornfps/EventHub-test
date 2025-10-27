// =================================================================
// State Management
// =================================================================
const state = {
  isLoggedIn: false,
  currentUser: null,
  events: [],
  filteredEvents: [],
  currentView: 'grid',
  currentFilter: 'Todos',
  currentSort: 'date',
  searchQuery: '',
  editingEventId: null,
  deletingEventId: null,
  carouselIndex: 0,
  carouselInterval: null
};

const fakeUsers = [
  { id: 1, email: 'user1@teste.com', senha: '1234' },
  { id: 2, email: 'user2@teste.com', senha: '12345' },
];

// Sample Events Data
const sampleEvents = [
  {
    id: 1,
    name: 'Festival de Música Eletrônica 2025',
    description: 'A maior festa eletrônica do ano com os melhores DJs internacionais. Venha curtir uma noite inesquecível com música de qualidade, efeitos visuais impressionantes e muito mais.',
    date: '2025-11-15',
    time: '20:00',
    location: 'Arena Central, São Paulo',
    price: 150.00,
    category: 'Música',
    capacity: 500,
    sold: 320,
    tags: ['Eletrônica', 'Festival', 'Outdoor'],
    featured: true
  },
  {
    id: 2,
    name: 'Conferência Tech Brasil',
    description: 'Palestras sobre as últimas tendências em tecnologia e inovação. Networking com profissionais da área e oportunidade de aprender com os melhores.',
    date: '2025-11-28',
    time: '09:00',
    location: 'Centro de Convenções, Rio de Janeiro',
    price: 280.00,
    category: 'Conferência',
    capacity: 300,
    sold: 150,
    tags: ['Tecnologia', 'Networking', 'Profissional'],
    featured: true
  },
  {
    id: 3,
    name: 'Peça de Teatro - O Fantasma',
    description: 'Espetáculo teatral clássico com elenco renomado. Uma produção deslumbrante que vai emocionar e encantar toda a família.',
    date: '2025-12-05',
    time: '19:30',
    location: 'Teatro Municipal, Brasília',
    price: 85.00,
    category: 'Teatro',
    capacity: 200,
    sold: 180,
    tags: ['Teatro', 'Drama', 'Cultural'],
    featured: false
  },
  {
    id: 4,
    name: 'Final do Campeonato Estadual',
    description: 'Grande final entre os dois maiores times do estado. Não perca esse espetáculo esportivo com muita emoção e rivalidade.',
    date: '2025-11-20',
    time: '16:00',
    location: 'Estádio Nacional, Belo Horizonte',
    price: 120.00,
    category: 'Esportes',
    capacity: 1000,
    sold: 950,
    tags: ['Futebol', 'Esportes', 'Final'],
    featured: true
  },
  {
    id: 5,
    name: 'Stand-up Comedy Night',
    description: 'Noite de comédia com os melhores comediantes do Brasil. Prepare-se para rir muito e se divertir com histórias hilárias.',
    date: '2025-11-10',
    time: '21:00',
    location: 'Comedy Club, Porto Alegre',
    price: 60.00,
    category: 'Entretenimento',
    capacity: 150,
    sold: 45,
    tags: ['Comédia', 'Humor', 'Noturno'],
    featured: false
  },
  {
    id: 6,
    name: 'Workshop de Fotografia',
    description: 'Aprenda técnicas profissionais de fotografia digital. Aulas práticas com fotógrafos experientes e certificado ao final.',
    date: '2025-12-12',
    time: '10:00',
    location: 'Estúdio Criativo, Curitiba',
    price: 200.00,
    category: 'Workshop',
    capacity: 30,
    sold: 28,
    tags: ['Fotografia', 'Aprendizado', 'Criatividade'],
    featured: false
  }
];

// =================================================================
// Utility Functions
// =================================================================
function formatCurrency(value) {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  }).format(value);
}

function formatDate(dateString) {
  const date = new Date(dateString + 'T00:00:00');
  return date.toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric'
  });
}

function getMonthAbbr(dateString) {
  const date = new Date(dateString + 'T00:00:00');
  return date.toLocaleDateString('pt-BR', { month: 'short' }).toUpperCase();
}

function getDay(dateString) {
  const date = new Date(dateString + 'T00:00:00');
  return date.getDate();
}

function getCategoryColor(category) {
  const colors = {
    'Música': '#8B5CF6',
    'Esportes': '#10B981',
    'Teatro': '#F59E0B',
    'Conferência': '#3B82F6',
    'Entretenimento': '#EC4899',
    'Workshop': '#06B6D4'
  };
  return colors[category] || '#6B7280';
}

function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

// =================================================================
// Data Management
// =================================================================
function initializeData() {
  // Since we can't use localStorage, initialize with sample data
  state.events = [...sampleEvents];
  state.filteredEvents = [...sampleEvents];
}

function addEvent(eventData) {
  const newEvent = {
    ...eventData,
    id: Date.now(),
    sold: 0,
    featured: false,
    tags: [eventData.category]
  };
  state.events.push(newEvent);
  applyFilters();
  return newEvent;
}

function updateEvent(id, eventData) {
  const index = state.events.findIndex(e => e.id === id);
  if (index !== -1) {
    state.events[index] = { ...state.events[index], ...eventData };
    applyFilters();
    return state.events[index];
  }
  return null;
}

function deleteEvent(id) {
  state.events = state.events.filter(e => e.id !== id);
  applyFilters();
}

function getEventById(id) {
  return state.events.find(e => e.id === id);
}

// =================================================================
// Filter & Search
// =================================================================
function applyFilters() {
  let filtered = [...state.events];
  
  // Search filter
  if (state.searchQuery) {
    const query = state.searchQuery.toLowerCase();
    filtered = filtered.filter(event => 
      event.name.toLowerCase().includes(query) ||
      event.description.toLowerCase().includes(query) ||
      event.location.toLowerCase().includes(query) ||
      event.category.toLowerCase().includes(query)
    );
  }
  
  // Category filter
  if (state.currentFilter !== 'Todos') {
    filtered = filtered.filter(event => event.category === state.currentFilter);
  }
  
  // Sort
  switch (state.currentSort) {
    case 'date':
      filtered.sort((a, b) => new Date(a.date) - new Date(b.date));
      break;
    case 'price-asc':
      filtered.sort((a, b) => a.price - b.price);
      break;
    case 'price-desc':
      filtered.sort((a, b) => b.price - a.price);
      break;
    case 'popularity':
      filtered.sort((a, b) => (b.sold / b.capacity) - (a.sold / a.capacity));
      break;
  }
  
  state.filteredEvents = filtered;
  renderEvents();
}

// =================================================================
// Statistics
// =================================================================
// Em app.js, substitua sua função inteira por esta:

function updateStatistics() {
  const totalEvents = state.events.length;
  const ticketsSold = state.events.reduce((sum, event) => sum + event.sold, 0);
  const upcomingEvents = state.events.filter(event => new Date(event.date) >= new Date()).length;

  // --- NOSSAS NOVAS LINHAS ---
  // 1. Calcula a capacidade total
  const totalCapacity = state.events.reduce((sum, event) => sum + event.capacity, 0);
  // 2. Calcula os ingressos disponíveis
  const availableTickets = totalCapacity - ticketsSold;

  
  // Atualiza os cards existentes
  document.getElementById('stat-total-events').textContent = totalEvents;
  document.getElementById('stat-tickets-sold').textContent = ticketsSold.toLocaleString('pt-BR');
  document.getElementById('stat-upcoming').textContent = upcomingEvents;
  
  // --- ATUALIZA O NOVO CARD ---
  // (Note o novo ID 'stat-available-tickets')
  document.getElementById('stat-available-tickets').textContent = availableTickets.toLocaleString('pt-BR');
}

// =================================================================
// Rendering Functions
// =================================================================
function renderEvents() {
  const container = document.getElementById('events-list');
  const emptyState = document.getElementById('empty-state');
  
  if (state.filteredEvents.length === 0) {
    container.innerHTML = '';
    emptyState.style.display = 'block';
    return;
  }
  
  emptyState.style.display = 'none';
  
  container.innerHTML = state.filteredEvents.map((event, index) => {
    const soldPercentage = (event.sold / event.capacity * 100).toFixed(0);
    const isSoldOut = event.sold >= event.capacity;
    const categoryColor = getCategoryColor(event.category);
    
    return `
      <div class="event-card" style="animation-delay: ${index * 0.1}s;">
        <div class="event-image-wrapper">
          <div class="event-image" style="background: linear-gradient(135deg, ${categoryColor} 0%, ${categoryColor}99 100%);"></div>
          <div class="event-image-overlay"></div>
          ${isSoldOut ? '<div class="event-sold-out">ESGOTADO</div>' : ''}
          <button class="event-favorite" title="Adicionar aos favoritos">
            <i class="bi bi-heart"></i>
          </button>
          <div class="event-category-badge">${event.category}</div>
          <div class="event-date-badge">
            <div class="event-date-month">${getMonthAbbr(event.date)}</div>
            <div class="event-date-day">${getDay(event.date)}</div>
          </div>
        </div>
        
        <div class="event-body">
          <h3 class="event-title">${event.name}</h3>
          
          <div class="event-meta">
            <div class="event-meta-item">
              <i class="bi bi-geo-alt-fill"></i>
              <span>${event.location}</span>
            </div>
            <div class="event-meta-item">
              <i class="bi bi-clock-fill"></i>
              <span>${formatDate(event.date)} às ${event.time}</span>
            </div>
          </div>
          
          <div class="event-price">${formatCurrency(event.price)}</div>
          
          <div class="event-capacity">
            <div class="capacity-label">
              <span>Ingressos</span>
              <span>${event.sold}/${event.capacity}</span>
            </div>
            <div class="capacity-bar">
              <div class="capacity-fill" style="width: ${soldPercentage}%"></div>
            </div>
          </div>
          
          ${event.tags ? `
            <div class="event-tags">
              ${event.tags.map(tag => `<span class="event-tag">${tag}</span>`).join('')}
            </div>
          ` : ''}
          
          <div class="event-footer">
            <button class="btn btn-primary btn-sm" onclick="showEventDetails(${event.id})" data-testid="btn-details">
              <i class="bi bi-eye"></i> Ver Detalhes
            </button>
            <div class="event-actions">
              <button class="action-btn" onclick="editEvent(${event.id})" title="Editar" data-testid="btn-edit">
                <i class="bi bi-pencil"></i>
              </button>
              <button class="action-btn delete" onclick="confirmDeleteEvent(${event.id})" title="Excluir" data-testid="btn-delete">
                <i class="bi bi-trash"></i>
              </button>
            </div>
          </div>
        </div>
      </div>
    `;
  }).join('');
  
}

function renderFeaturedCarousel() {
  const featured = state.events.filter(event => event.featured);
  const container = document.getElementById('featured-carousel');
  const dotsContainer = document.getElementById('carousel-dots');
  
  if (featured.length === 0) {
    container.closest('.featured-section').style.display = 'none';
    return;
  }
  
  container.innerHTML = featured.map(event => {
    const soldPercentage = (event.sold / event.capacity * 100).toFixed(0);
    const categoryColor = getCategoryColor(event.category);
    
    return `
      <div class="event-card featured-card">
        <div class="event-image-wrapper">
          <div class="event-image" style="background: linear-gradient(135deg, ${categoryColor} 0%, ${categoryColor}99 100%);"></div>
          <div class="event-image-overlay"></div>
          <div class="event-category-badge">${event.category}</div>
          <div class="event-date-badge">
            <div class="event-date-month">${getMonthAbbr(event.date)}</div>
            <div class="event-date-day">${getDay(event.date)}</div>
          </div>
        </div>
        <div class="event-body">
          <h3 class="event-title">${event.name}</h3>
          <div class="event-meta">
            <div class="event-meta-item">
              <i class="bi bi-geo-alt-fill"></i>
              <span>${event.location}</span>
            </div>
          </div>
          <div class="event-price">${formatCurrency(event.price)}</div>
          <div class="event-capacity">
            <div class="capacity-label">
              <span>Ingressos</span>
              <span>${event.sold}/${event.capacity}</span>
            </div>
            <div class="capacity-bar">
              <div class="capacity-fill" style="width: ${soldPercentage}%"></div>
            </div>
          </div>
          <button class="btn btn-primary btn-block" onclick="showEventDetails(${event.id})">
            <i class="bi bi-eye"></i> Ver Detalhes
          </button>
        </div>
      </div>
    `;
  }).join('');
  
  // Dots
  dotsContainer.innerHTML = featured.map((_, index) => 
    `<div class="carousel-dot ${index === 0 ? 'active' : ''}" data-index="${index}"></div>`
  ).join('');
  
  // Add click handlers to dots
  dotsContainer.querySelectorAll('.carousel-dot').forEach(dot => {
    dot.addEventListener('click', () => {
      const index = parseInt(dot.dataset.index);
      scrollCarousel(index);
    });
  });
  
  startCarouselAutoplay();
}

function scrollCarousel(index) {
  const container = document.getElementById('featured-carousel');
  const cards = container.querySelectorAll('.featured-card');
  if (cards[index]) {
    cards[index].scrollIntoView({ behavior: 'smooth', inline: 'start', block: 'nearest' });
    
    // Update dots
    document.querySelectorAll('.carousel-dot').forEach((dot, i) => {
      dot.classList.toggle('active', i === index);
    });
    
    state.carouselIndex = index;
  }
}

function startCarouselAutoplay() {
  if (state.carouselInterval) {
    clearInterval(state.carouselInterval);
  }
  
  state.carouselInterval = setInterval(() => {
    const featured = state.events.filter(event => event.featured);
    if (featured.length > 0) {
      state.carouselIndex = (state.carouselIndex + 1) % featured.length;
      scrollCarousel(state.carouselIndex);
    }
  }, 5000);
}

// =================================================================
// Modal Functions
// =================================================================
function openModal(modalId) {
  const modal = document.getElementById(modalId);
  modal.classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closeModal(modalId) {
  const modal = document.getElementById(modalId);
  modal.classList.remove('active');
  document.body.style.overflow = '';
}

function showEventDetails(eventId) {
  const event = getEventById(eventId);
  if (!event) return;
  
  const soldPercentage = (event.sold / event.capacity * 100).toFixed(0);
  const categoryColor = getCategoryColor(event.category);
  
  const header = document.getElementById('details-header');
  header.style.background = `linear-gradient(135deg, ${categoryColor} 0%, ${categoryColor}99 100%)`;
  header.innerHTML = `
    <div class="detail-hero">
      <h2>${event.name}</h2>
      <div class="event-meta" style="color: rgba(255, 255, 255, 0.9);">
        <div class="event-meta-item">
          <i class="bi bi-geo-alt-fill"></i>
          <span>${event.location}</span>
        </div>
        <div class="event-meta-item">
          <i class="bi bi-clock-fill"></i>
          <span>${formatDate(event.date)} às ${event.time}</span>
        </div>
      </div>
    </div>
    <button class="modal-close modal-close-white" data-modal="modal-details">
      <i class="bi bi-x-lg"></i>
    </button>
  `;
  
  const body = document.getElementById('details-body');
  body.innerHTML = `
    <div class="detail-section">
      <h3><i class="bi bi-info-circle"></i> Descrição</h3>
      <p>${event.description}</p>
    </div>
    
    <div class="detail-section">
      <h3><i class="bi bi-card-list"></i> Informações do Evento</h3>
      <div class="detail-info">
        <div class="detail-info-item">
          <i class="bi bi-tag"></i>
          <div class="detail-info-content">
            <strong>Categoria</strong>
            <span>${event.category}</span>
          </div>
        </div>
        <div class="detail-info-item">
          <i class="bi bi-cash"></i>
          <div class="detail-info-content">
            <strong>Preço</strong>
            <span>${formatCurrency(event.price)}</span>
          </div>
        </div>
        <div class="detail-info-item">
          <i class="bi bi-people"></i>
          <div class="detail-info-content">
            <strong>Capacidade</strong>
            <span>${event.capacity} pessoas</span>
          </div>
        </div>
        <div class="detail-info-item">
          <i class="bi bi-ticket-perforated"></i>
          <div class="detail-info-content">
            <strong>Ingressos Vendidos</strong>
            <span>${event.sold} (${soldPercentage}%)</span>
          </div>
        </div>
      </div>
    </div>
    
    ${event.tags && event.tags.length > 0 ? `
      <div class="detail-section">
        <h3><i class="bi bi-tags"></i> Tags</h3>
        <div class="event-tags">
          ${event.tags.map(tag => `<span class="event-tag">${tag}</span>`).join('')}
        </div>
      </div>
    ` : ''}
    
    <div class="detail-section">
      <h3><i class="bi bi-share"></i> Compartilhar Evento</h3>
      <div class="share-buttons">
        <button class="share-btn facebook" title="Compartilhar no Facebook">
          <i class="bi bi-facebook"></i>
        </button>
        <button class="share-btn twitter" title="Compartilhar no Twitter">
          <i class="bi bi-twitter"></i>
        </button>
        <button class="share-btn whatsapp" title="Compartilhar no WhatsApp">
          <i class="bi bi-whatsapp"></i>
        </button>
      </div>
    </div>
  `;
  
  openModal('modal-details');
}

function editEvent(eventId) {
  const event = getEventById(eventId);
  if (!event) return;
  
  state.editingEventId = eventId;
  
  document.getElementById('modal-event-title').innerHTML = '<i class="bi bi-pencil"></i> Editar Evento';
  document.getElementById('event-id').value = eventId;
  document.getElementById('event-name').value = event.name;
  document.getElementById('event-desc').value = event.description || '';
  document.getElementById('event-date').value = event.date;
  document.getElementById('event-time').value = event.time;
  document.getElementById('event-location').value = event.location;
  document.getElementById('event-category').value = event.category;
  document.getElementById('event-price').value = event.price;
  document.getElementById('event-capacity').value = event.capacity;
  
  openModal('modal-event');
}

function confirmDeleteEvent(eventId) {
  const event = getEventById(eventId);
  if (!event) return;
  
  state.deletingEventId = eventId;
  document.getElementById('delete-event-name').textContent = event.name;
  openModal('modal-delete');
}

// =================================================================
// Form Handling
// =================================================================
/**
 * Unidade de lógica pura para autenticação.
 * Retorna uma Promise que resolve com o usuário se for válido,
 * ou rejeita com um erro se for inválido.
 */
function authenticateUser(email, password) {
  return new Promise((resolve, reject) => {
    // Simula a latência de uma API (como na sua API de teste)
    setTimeout(() => {
      const user = fakeUsers.find(u => u.email === email);
      
      if (user && user.senha === password) {
        // Sucesso: Login com credenciais válidas
        resolve(user);
      } else {
        // Falha: Senha incorreta ou usuário não encontrado
        reject(new Error('Credenciais inválidas'));
      }
    }, 300); // 300ms de delay
  });
}

// SUBSTITUA A handleLogin PELA VERSÃO CORRIGIDA

async function handleLogin(e) {
  e.preventDefault();
  
  const emailInput = document.getElementById('login-email');
  const passwordInput = document.getElementById('login-password');
  const btn = document.getElementById('btn-login');
  
  // Limpa erros antigos
  emailInput.classList.remove('error');
  passwordInput.classList.remove('error');

  // --- VALIDAÇÃO DE FRONT-END CORRIGIDA ---
  let isValid = true;
  if (!emailInput.value) {
    emailInput.classList.add('error');
    isValid = false;
  }
  // Adicionada a verificação de 4 caracteres
  if (!passwordInput.value || passwordInput.value.length < 4) { 
    passwordInput.classList.add('error');
    isValid = false;
  }
  if (!isValid) return;
  // --- FIM DA VALIDAÇÃO ---
  
  // Inicia o loading
  btn.querySelector('.btn-text').style.display = 'none';
  btn.querySelector('.btn-loading').style.display = 'inline-flex';
  btn.disabled = true;

  try {
    // --- Esta é a chamada à LÓGICA TESTÁVEL ---
    const user = await authenticateUser(emailInput.value, passwordInput.value);
    
    // --- CENÁRIO DE SUCESSO ---
    state.isLoggedIn = true;
    state.currentUser = user.email;
    
    document.getElementById('view-login').style.display = 'none';
    document.getElementById('view-dashboard').style.display = 'block';
    document.getElementById('navbar').style.display = 'block';
    document.getElementById('user-info').textContent = `Bem-vindo, ${user.email.split('@')[0]}`;
    
    e.target.reset();
    showToast('success', 'Login realizado', 'Bem-vindo ao EventHub!');
    
    updateStatistics();
    renderFeaturedCarousel();
    renderEvents();
    
  } catch (error) {
    // --- CENÁRIO DE FALHA ---
    showToast('error', 'Falha no Login', 'E-mail ou senha incorretos.');
    passwordInput.classList.add('error'); 
    
  } finally {
    // Para o loading em qualquer cenário
    btn.querySelector('.btn-text').style.display = 'inline';
    btn.querySelector('.btn-loading').style.display = 'none';
    btn.disabled = false;
  }
}

function handleEventForm(e) {
  e.preventDefault();
  
  const name = document.getElementById('event-name').value.trim();
  const description = document.getElementById('event-desc').value.trim();
  const date = document.getElementById('event-date').value;
  const time = document.getElementById('event-time').value;
  const location = document.getElementById('event-location').value.trim();
  const category = document.getElementById('event-category').value;
  const price = parseFloat(document.getElementById('event-price').value);
  const capacity = parseInt(document.getElementById('event-capacity').value);
  
  // Validation
  let isValid = true;
  
  if (!name) {
    document.getElementById('event-name').classList.add('error');
    isValid = false;
  }
  
  if (!date) {
    document.getElementById('event-date').classList.add('error');
    isValid = false;
  }
  
  if (!time) {
    document.getElementById('event-time').classList.add('error');
    isValid = false;
  }
  
  if (!location) {
    document.getElementById('event-location').classList.add('error');
    isValid = false;
  }
  
  if (!category) {
    document.getElementById('event-category').classList.add('error');
    isValid = false;
  }
  
  if (!price || price < 0) {
    document.getElementById('event-price').classList.add('error');
    isValid = false;
  }
  
  if (!capacity || capacity < 1) {
    document.getElementById('event-capacity').classList.add('error');
    isValid = false;
  }
  
  if (!isValid) return;
  
  const eventData = {
    name,
    description,
    date,
    time,
    location,
    category,
    price,
    capacity
  };
  
  if (state.editingEventId) {
    // Update existing event
    updateEvent(state.editingEventId, eventData);
    showToast('success', 'Evento Atualizado', 'O evento foi atualizado com sucesso!');
    state.editingEventId = null;
  } else {
    // Create new event
    addEvent(eventData);
    showToast('success', 'Evento Criado', 'Novo evento criado com sucesso!');
    launchConfetti();
  }
  
  closeModal('modal-event');
  e.target.reset();
  renderFeaturedCarousel();
}

function handleDeleteConfirm() {
  if (state.deletingEventId) {
    const event = getEventById(state.deletingEventId);
    deleteEvent(state.deletingEventId);
    showToast('success', 'Evento Excluído', `${event.name} foi excluído com sucesso.`);
    state.deletingEventId = null;
    closeModal('modal-delete');
    renderFeaturedCarousel();
  }
}

function handleLogout() {
  state.isLoggedIn = false;
  state.currentUser = null;
  document.getElementById('view-dashboard').style.display = 'none';
  document.getElementById('view-login').style.display = 'flex';
  showToast('success', 'Logout', 'Você saiu do sistema.');
}

// =================================================================
// Toast Notifications
// =================================================================
function showToast(type, title, message) {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  
  const icons = {
    success: 'check-circle-fill',
    error: 'x-circle-fill',
    warning: 'exclamation-triangle-fill'
  };
  
  toast.innerHTML = `
    <div class="toast-icon">
      <i class="bi bi-${icons[type] || 'info-circle-fill'}"></i>
    </div>
    <div class="toast-content">
      <div class="toast-title">${title}</div>
      <div class="toast-message">${message}</div>
    </div>
  `;
  
  container.appendChild(toast);
  
  setTimeout(() => {
    toast.classList.add('removing');
    setTimeout(() => toast.remove(), 300);
  }, 4000);
}

// =================================================================
// Confetti Animation
// =================================================================
function launchConfetti() {
  const canvas = document.getElementById('confetti-canvas');
  const ctx = canvas.getContext('2d');
  
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  canvas.style.display = 'block';
  
  const particles = [];
  const colors = ['#FF6B00', '#FFB84D', '#FF4500', '#10B981', '#8B5CF6', '#F59E0B'];
  
  for (let i = 0; i < 100; i++) {
    particles.push({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height - canvas.height,
      size: Math.random() * 8 + 4,
      speedY: Math.random() * 3 + 2,
      speedX: Math.random() * 4 - 2,
      color: colors[Math.floor(Math.random() * colors.length)],
      rotation: Math.random() * 360,
      rotationSpeed: Math.random() * 10 - 5
    });
  }
  
  function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    particles.forEach((p, index) => {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation * Math.PI / 180);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
      ctx.restore();
      
      p.y += p.speedY;
      p.x += p.speedX;
      p.rotation += p.rotationSpeed;
      p.speedY += 0.1;
      
      if (p.y > canvas.height) {
        particles.splice(index, 1);
      }
    });
    
    if (particles.length > 0) {
      requestAnimationFrame(animate);
    } else {
      canvas.style.display = 'none';
    }
  }
  
  animate();
}

// =================================================================
// Tab Management
// =================================================================
function switchTab(tabId) {
  // Hide all tabs
  document.querySelectorAll('.tab-content').forEach(tab => {
    tab.classList.remove('active');
  });
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.classList.remove('active');
  });
  
  // Show selected tab
  document.getElementById(tabId).classList.add('active');
  document.querySelector(`[data-tab="${tabId}"]`).classList.add('active');
}

// =================================================================
// Event Listeners
// =================================================================
function initializeEventListeners() {
  // Login form
  document.getElementById('form-login').addEventListener('submit', handleLogin);
  
  // Password toggle
  document.getElementById('password-toggle').addEventListener('click', function() {
    const input = document.getElementById('login-password');
    const icon = this.querySelector('i');
    if (input.type === 'password') {
      input.type = 'text';
      icon.className = 'bi bi-eye-slash';
    } else {
      input.type = 'password';
      icon.className = 'bi bi-eye';
    }
  });
  
  // Logout
  document.getElementById('btn-logout').addEventListener('click', handleLogout);
  
  // Event form
  document.getElementById('form-event').addEventListener('submit', handleEventForm);
  
  // Add event button
  document.getElementById('btn-add-event').addEventListener('click', () => {
    state.editingEventId = null;
    document.getElementById('modal-event-title').innerHTML = '<i class="bi bi-calendar-plus"></i> Novo Evento';
    document.getElementById('form-event').reset();
    openModal('modal-event');
  });
  
  // Create first event button
  document.getElementById('btn-create-first').addEventListener('click', () => {
    state.editingEventId = null;
    document.getElementById('modal-event-title').innerHTML = '<i class="bi bi-calendar-plus"></i> Novo Evento';
    document.getElementById('form-event').reset();
    openModal('modal-event');
  });
  
  // Delete confirmation
  document.getElementById('btn-confirm-delete').addEventListener('click', handleDeleteConfirm);
  
  // Modal close buttons
  document.querySelectorAll('.modal-close, [data-modal]').forEach(btn => {
    btn.addEventListener('click', () => {
      const modalId = btn.getAttribute('data-modal');
      if (modalId) {
        closeModal(modalId);
      } else {
        const modal = btn.closest('.modal');
        if (modal) {
          closeModal(modal.id);
        }
      }
    });
  });
  
  // Close modal on backdrop click
  document.querySelectorAll('.modal').forEach(modal => {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        closeModal(modal.id);
      }
    });
  });
  
  // Search
  const searchInput = document.getElementById('search-input');
  searchInput.addEventListener('input', debounce((e) => {
    state.searchQuery = e.target.value;
    applyFilters();
  }, 300));
  
  // Category filter
  document.getElementById('category-filter').addEventListener('change', (e) => {
    state.currentFilter = e.target.value;
    applyFilters();
  });
  
  // Sort filter
  document.getElementById('sort-filter').addEventListener('change', (e) => {
    state.currentSort = e.target.value;
    applyFilters();
  });
  
  // View toggle
  document.querySelectorAll('.view-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.view-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.currentView = btn.getAttribute('data-view');
      // View switching logic can be added here if needed
    });
  });
  
  // Tabs
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const tabId = btn.getAttribute('data-tab');
      switchTab(tabId);
    });
  });
  
  // Carousel navigation
  document.getElementById('carousel-prev').addEventListener('click', () => {
    const featured = state.events.filter(event => event.featured);
    state.carouselIndex = (state.carouselIndex - 1 + featured.length) % featured.length;
    scrollCarousel(state.carouselIndex);
  });
  
  document.getElementById('carousel-next').addEventListener('click', () => {
    const featured = state.events.filter(event => event.featured);
    state.carouselIndex = (state.carouselIndex + 1) % featured.length;
    scrollCarousel(state.carouselIndex);
  });
  
  // Image upload
  const imageUploadArea = document.getElementById('image-upload-area');
  const imageInput = document.getElementById('event-image');
  const imagePreview = document.getElementById('image-preview');
  const previewImg = document.getElementById('preview-img');
  
  imageUploadArea.addEventListener('click', () => {
    imageInput.click();
  });
  
  imageInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        previewImg.src = event.target.result;
        imageUploadArea.style.display = 'none';
        imagePreview.style.display = 'block';
      };
      reader.readAsDataURL(file);
    }
  });
  
  document.getElementById('remove-image').addEventListener('click', () => {
    imageInput.value = '';
    previewImg.src = '';
    imageUploadArea.style.display = 'block';
    imagePreview.style.display = 'none';
  });
  
  // Form validation on blur
  document.querySelectorAll('.form-control').forEach(input => {
    input.addEventListener('blur', () => {
      if (input.hasAttribute('required') && !input.value) {
        input.classList.add('error');
      } else {
        input.classList.remove('error');
      }
    });
    
    input.addEventListener('input', () => {
      input.classList.remove('error');
    });
  });
}

// =================================================================
// Initialization
// =================================================================
window.addEventListener('DOMContentLoaded', () => {
  initializeData();
  initializeEventListeners();
  
  // Show login view by default
  document.getElementById('view-login').style.display = 'flex';
  document.getElementById('view-dashboard').style.display = 'none';
});

// Make functions globally available
window.showEventDetails = showEventDetails;
window.editEvent = editEvent;
window.confirmDeleteEvent = confirmDeleteEvent;
export { authenticateUser, handleLogin };