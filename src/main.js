import './style.css';

const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const dropletsPerDay = 8;

// Compute Monday of the current week for localStorage key
function getMondayDateString() {
  const now = new Date();
  const diff = now.getDay() === 0 ? 6 : now.getDay() - 1; // days back to Monday
  const monday = new Date(now);
  monday.setDate(now.getDate() - diff);
  return monday.toISOString().slice(0, 10); // YYYY-MM-DD
}

const storageKey = `droplets-${getMondayDateString()}`;

// Load persisted counts for this week, default to all zeros
let counts = (() => {
  const saved = localStorage.getItem(storageKey);
  return saved ? JSON.parse(saved) : [0, 0, 0, 0, 0, 0, 0];
})();

// Save current counts to localStorage
function saveCounts() {
  localStorage.setItem(storageKey, JSON.stringify(counts));
}

// Render all droplet states according to the counts array
function renderAll() {
  const columns = document.querySelectorAll('.day-column');
  columns.forEach((column, dayIndex) => {
    const count = counts[dayIndex] || 0;
    const droplets = column.querySelectorAll('.droplet');
    droplets.forEach((droplet, i) => {
      // reset classes, keep only 'droplet'
      droplet.className = 'droplet';

      // filled
      if (i < count) {
        droplet.classList.add('filled');
        // last filled (undoable)
        if (i === count - 1) {
          droplet.classList.add('last-filled');
        }
      }
      // active (next to fill) – only if there is still space
      else if (i === count && count < dropletsPerDay) {
        droplet.classList.add('active');
      }
      // else: empty, no extra class
    });
  });
}

// -------- BUILD DOM ----------
const app = document.getElementById('app');
app.innerHTML = '';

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
    droplet.dataset.day = day;   // enable [data-day="Mon"] selector
    droplet.dataset.index = i;   // enable [data-index="0"] selector
    column.appendChild(droplet);
  }

  container.appendChild(column);
});

app.appendChild(container);

// -------- CLICK HANDLER (event delegation) --------
app.addEventListener('click', (e) => {
  const droplet = e.target.closest('.droplet');
  if (!droplet) return;

  const column = droplet.closest('.day-column');
  const dayIndex = parseInt(column.dataset.dayIndex, 10);
  const dropletIndex = parseInt(droplet.dataset.index, 10);
  const count = counts[dayIndex];

  // active droplet clicked → fill it
  if (droplet.classList.contains('active')) {
    counts[dayIndex] = Math.min(count + 1, dropletsPerDay);
  }
  // filled droplet clicked → only undo if it is the last filled one
  else if (droplet.classList.contains('filled') && dropletIndex === count - 1) {
    counts[dayIndex] = count - 1;
  }
  // other cases: empty or non-last filled → ignore
  else {
    return;
  }

  saveCounts();
  renderAll();
});

// Initial render
renderAll();
