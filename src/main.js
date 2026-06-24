import './style.css';

const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const dropletsPerDay = 8;

// Helper to get Monday date string (YYYY-MM-DD) from a Date
function toMondayStr(date) {
  const d = new Date(date);
  const diff = d.getDay() === 0 ? 6 : d.getDay() - 1;
  d.setDate(d.getDate() - diff);
  return d.toISOString().slice(0, 10);
}

// Returns Date object for Monday of the week containing given date
function getMonday(date) {
  const d = new Date(date);
  const diff = d.getDay() === 0 ? 6 : d.getDay() - 1;
  d.setDate(d.getDate() - diff);
  d.setHours(0,0,0,0);
  return d;
}

// Load counts from localStorage for given mondayStr, default zeros
function loadCounts(mondayStr) {
  const key = `droplets-${mondayStr}`;
  const saved = localStorage.getItem(key);
  return saved ? JSON.parse(saved) : [0, 0, 0, 0, 0, 0, 0];
}

// Save counts for given mondayStr
function saveCounts(mondayStr, counts) {
  const key = `droplets-${mondayStr}`;
  localStorage.setItem(key, JSON.stringify(counts));
}

// Initialize current week Monday string (today's week)
let currentMondayStr = toMondayStr(new Date());
let counts = loadCounts(currentMondayStr);

// Build DOM
const app = document.getElementById('app');
app.innerHTML = '';

// Immediately insert achievement rate element to avoid render errors
app.insertAdjacentHTML('beforeend', '<div id="achievement-rate" class="achievement-rate">Water consumed: 0/8 cups</div>');
const achievementEl = document.getElementById('achievement-rate');

// Navigation area
const nav = document.createElement('div');
nav.className = 'week-nav';

const prevBtn = document.createElement('button');
prevBtn.textContent = '← Prev week';
prevBtn.className = 'nav-btn';
prevBtn.id = 'prev-week';

const nextBtn = document.createElement('button');
nextBtn.textContent = 'Next week →';
nextBtn.className = 'nav-btn';
nextBtn.id = 'next-week';

const weekTitle = document.createElement('span');
weekTitle.className = 'week-title';

nav.appendChild(prevBtn);
nav.appendChild(weekTitle);
nav.appendChild(nextBtn);

// Print button
const printBtn = document.createElement('button');
printBtn.textContent = '🖨️ Print';
printBtn.className = 'print-btn nav-btn';
printBtn.id = 'print-button';
nav.appendChild(printBtn);

app.appendChild(nav);

// Container for droplets grid
const container = document.createElement('div');
container.className = 'week-grid';
days.forEach((day, dayIndex) => {
  const column = document.createElement('div');
  column.className = 'day-column';
  column.dataset.dayIndex = dayIndex;

  const label = document.createElement('div');
  label.className = 'day-header';
  label.textContent = day;
  column.appendChild(label);

  for (let i = 0; i < dropletsPerDay; i++) {
    const droplet = document.createElement('div');
    droplet.className = 'droplet';
    droplet.dataset.index = i;
    column.appendChild(droplet);
  }

  container.appendChild(column);
});
app.appendChild(container);

// Function to update the week display: title, droplets, and achievement rate
function renderWeek() {
  // Update title
  const mondayDate = getMonday(new Date(currentMondayStr + 'T00:00:00'));
  const sundayDate = new Date(mondayDate);
  sundayDate.setDate(sundayDate.getDate() + 6);
  
  const mondayMonth = mondayDate.getMonth();
  const sundayMonth = sundayDate.getMonth();
  let title;
  if (mondayMonth === sundayMonth) {
    title = `${mondayDate.getDate()} - ${sundayDate.getDate()} ${mondayDate.toLocaleDateString('en-US', { month: 'short' })}, ${mondayDate.getFullYear()}`;
  } else {
    title = `${mondayDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - ${sundayDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`;
  }
  weekTitle.textContent = title;

  // Render droplets according to counts array
  const columns = document.querySelectorAll('.day-column');
  columns.forEach((column, dayIndex) => {
    const count = counts[dayIndex] || 0;
    const droplets = column.querySelectorAll('.droplet');
    droplets.forEach((droplet, i) => {
      droplet.className = 'droplet';
      if (i < count) {
        droplet.classList.add('filled');
        if (i === count - 1) droplet.classList.add('last-filled');
      } else if (i === count && count < dropletsPerDay) {
        droplet.classList.add('active');
      }
    });
  });

  // Update achievement rate (average cups per day out of dropletsPerDay)
  const totalCups = counts.reduce((sum, c) => sum + c, 0);
  const avgCups = Math.round(totalCups / days.length);
  achievementEl.textContent = `Water consumed: ${avgCups}/${dropletsPerDay} cups`;
}

// Switch to a new week
function switchToWeek(mondayStr) {
  saveCounts(currentMondayStr, counts);
  currentMondayStr = mondayStr;
  counts = loadCounts(mondayStr);
  renderWeek();
}

// Event listeners for navigation buttons
prevBtn.addEventListener('click', () => {
  const currentMonday = new Date(currentMondayStr + 'T00:00:00');
  currentMonday.setDate(currentMonday.getDate() - 7);
  switchToWeek(toMondayStr(currentMonday));
});

nextBtn.addEventListener('click', () => {
  const currentMonday = new Date(currentMondayStr + 'T00:00:00');
  currentMonday.setDate(currentMonday.getDate() + 7);
  switchToWeek(toMondayStr(currentMonday));
});

printBtn.addEventListener('click', () => {
  window.print();
});

// Click handler on droplets
app.addEventListener('click', (e) => {
  const droplet = e.target.closest('.droplet');
  if (!droplet) return;
  const column = droplet.closest('.day-column');
  const dayIndex = parseInt(column.dataset.dayIndex, 10);
  const dropletIndex = parseInt(droplet.dataset.index, 10);
  const count = counts[dayIndex];

  if (droplet.classList.contains('active')) {
    counts[dayIndex] = Math.min(count + 1, dropletsPerDay);
  } else if (droplet.classList.contains('filled') && dropletIndex === count - 1) {
    counts[dayIndex] = count - 1;
  } else {
    return;
  }
  saveCounts(currentMondayStr, counts);
  renderWeek();
});

// Initial render
renderWeek();
