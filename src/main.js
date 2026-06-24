import './style.css';

const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const dropletsPerDay = 8;

const app = document.getElementById('app');
app.innerHTML = ''; // clear any existing content

const container = document.createElement('div');
container.className = 'week-grid';

days.forEach(day => {
  const column = document.createElement('div');
  column.className = 'day-column';

  const label = document.createElement('div');
  label.className = 'day-header';
  label.textContent = day;
  column.appendChild(label);

  for (let i = 0; i < dropletsPerDay; i++) {
    const droplet = document.createElement('div');
    droplet.className = 'droplet';
    column.appendChild(droplet);
  }

  container.appendChild(column);
});

app.appendChild(container);
