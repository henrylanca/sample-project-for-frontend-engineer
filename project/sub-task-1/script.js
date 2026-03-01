let todos = [];
let filteredTodos = [];
let currentSort = { column: 'name', direction: 'asc' }; // Initial sort: Name
let editingTodoId = null;

const todoBody = document.getElementById('todo-body');
const sidebar = document.getElementById('sidebar');
const overlay = document.getElementById('overlay');
const descriptionArea = document.getElementById('todo-description');
const startDateInput = document.getElementById('start-date');
const endDateInput = document.getElementById('end-date');

// Format date for display: MM/DD/YYYY
function formatDate(dateStr) {
    const [year, month, day] = dateStr.split('-');
    return `${month}/${day}/${year}`;
}

function getRandomDate(start, end) {
    return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
}

function formatDateToISO(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

async function fetchTodos() {
    try {
        const response = await fetch('https://jsonplaceholder.typicode.com/todos?_limit=20');
        const data = await response.json();
        
        const startDate = new Date('2024-01-01');
        const endDate = new Date('2024-07-01');

        todos = data.map(item => ({
            id: item.id,
            text: item.title,
            completed: item.completed,
            date: formatDateToISO(getRandomDate(startDate, endDate)),
            description: item.title
        }));

        applyFilters(); // This will apply initial sort (Name then Date)
    } catch (error) {
        console.error('Error fetching todos:', error);
        todoBody.innerHTML = '<tr><td colspan="4" style="text-align:center; padding: 20px;">Failed to load data.</td></tr>';
    }
}

function renderTodos() {
    todoBody.innerHTML = '';
    filteredTodos.forEach(todo => {
        const row = document.createElement('tr');
        row.className = `todo-row ${todo.completed ? 'completed' : ''}`;
        row.innerHTML = `
            <td class="col-checkbox">
                <input type="checkbox" ${todo.completed ? 'checked' : ''} onchange="toggleComplete(${todo.id})">
            </td>
            <td class="col-name">
                <span class="task-text">${todo.text}</span>
            </td>
            <td class="col-date">${formatDate(todo.date)}</td>
            <td class="col-actions">
                <button class="icon-btn edit-btn" onclick="openSidebar(${todo.id})" title="Edit description">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
                </button>
                <button class="icon-btn delete-btn" onclick="deleteTodo(${todo.id})" title="Delete todo">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>
                </button>
            </td>
        `;
        todoBody.appendChild(row);
    });

    updateSortIndicators();
}

function updateSortIndicators() {
    ['sort-name', 'sort-date'].forEach(id => {
        const el = document.getElementById(id);
        const icon = el.querySelector('.sort-icon');
        el.classList.remove('asc', 'desc');
        icon.textContent = '';
        
        if ((id === 'sort-name' && currentSort.column === 'name') || 
            (id === 'sort-date' && currentSort.column === 'date')) {
            el.classList.add(currentSort.direction);
            icon.textContent = currentSort.direction === 'asc' ? ' ▲' : ' ▼';
        }
    });
}

function sortTodos(column, toggle = true) {
    if (toggle) {
        if (currentSort.column === column) {
            currentSort.direction = currentSort.direction === 'asc' ? 'desc' : 'asc';
        } else {
            currentSort.column = column;
            currentSort.direction = 'asc';
        }
    }

    filteredTodos.sort((a, b) => {
        let res = 0;
        
        // Primary sort
        let valA = currentSort.column === 'name' ? a.text : a.date;
        let valB = currentSort.column === 'name' ? b.text : b.date;
        
        if (valA < valB) res = -1;
        else if (valA > valB) res = 1;
        
        if (currentSort.direction === 'desc') res *= -1;
        
        // Secondary sort (if primary is equal, sort by the other column)
        if (res === 0) {
            let secCol = currentSort.column === 'name' ? 'date' : 'name';
            let secValA = secCol === 'name' ? a.text : a.date;
            let secValB = secCol === 'name' ? b.text : b.date;
            if (secValA < secValB) res = -1;
            else if (secValA > secValB) res = 1;
        }
        
        return res;
    });

    renderTodos();
}

function applyFilters() {
    const start = startDateInput.value;
    const end = endDateInput.value;

    filteredTodos = todos.filter(todo => {
        if (start && todo.date < start) return false;
        if (end && todo.date > end) return false;
        return true;
    });

    sortTodos(currentSort.column, false); // Maintain current sort direction without toggling
}

function resetFilters() {
    startDateInput.value = '';
    endDateInput.value = '';
    applyFilters();
    
    if (window.innerWidth < 768) {
        closeFilters();
    }
}

// Mobile Filter Toggle
const filterSection = document.getElementById('filter-section');
const mobileFilterToggle = document.getElementById('mobile-filter-toggle');
const closeFiltersBtn = document.getElementById('close-filters');

function openFilters() { filterSection.classList.add('open'); }
function closeFilters() { filterSection.classList.remove('open'); }

mobileFilterToggle.addEventListener('click', openFilters);
closeFiltersBtn.addEventListener('click', closeFilters);

function toggleComplete(id) {
    const todo = todos.find(t => t.id === id);
    if (todo) {
        todo.completed = !todo.completed;
        renderTodos();
    }
}

function deleteTodo(id) {
    todos = todos.filter(t => t.id !== id);
    applyFilters();
}

function openSidebar(id) {
    const todo = todos.find(t => t.id === id);
    if (todo) {
        editingTodoId = id;
        descriptionArea.value = todo.description || todo.text;
        sidebar.classList.add('open');
        overlay.classList.add('open');
    }
}

function closeSidebar() {
    sidebar.classList.remove('open');
    overlay.classList.remove('open');
    editingTodoId = null;
}

function saveDescription() {
    if (editingTodoId !== null) {
        const todo = todos.find(t => t.id === editingTodoId);
        if (todo) {
            todo.description = descriptionArea.value;
            todo.text = descriptionArea.value.substring(0, 50) + (descriptionArea.value.length > 50 ? '...' : '');
        }
        closeSidebar();
        applyFilters(); // Re-sort in case name changed
    }
}

// Event Listeners
document.getElementById('apply-btn').addEventListener('click', () => {
    applyFilters();
    if (window.innerWidth < 768) closeFilters();
});
document.getElementById('reset-btn').addEventListener('click', resetFilters);
document.getElementById('sort-name').addEventListener('click', () => sortTodos('name'));
document.getElementById('sort-date').addEventListener('click', () => sortTodos('date'));
document.getElementById('save-btn').addEventListener('click', saveDescription);
document.getElementById('close-btn').addEventListener('click', closeSidebar);
overlay.addEventListener('click', closeSidebar);

// Initial Load
fetchTodos();
