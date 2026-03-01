let todos = [
    { id: 1, text: "Lorem Ipsum is simply dummy text of the printing...", date: "2024-01-06", completed: false, description: "Lorem Ipsum is simply dummy text of the printing and typesetting industry." },
    { id: 2, text: "It is a long established fact that a reader will be distracted...", date: "2024-01-05", completed: true, description: "It is a long established fact that a reader will be distracted by the readable content of a page when looking at its layout." },
    { id: 3, text: "There are many variations of passages of Lorem Ipsum available", date: "2024-01-05", completed: false, description: "There are many variations of passages of Lorem Ipsum available, but the majority have suffered alteration in some form." },
    { id: 4, text: "Many desktop publishing packages and web page...", date: "2024-01-11", completed: true, description: "Many desktop publishing packages and web page editors now use Lorem Ipsum as their default model text." },
    { id: 5, text: "Contrary to popular belief", date: "2024-01-08", completed: false, description: "Contrary to popular belief, Lorem Ipsum is not simply random text." },
    { id: 6, text: "There are many variations of passages of Lorem Ipsum", date: "2024-01-10", completed: false, description: "There are many variations of passages of Lorem Ipsum available." },
    { id: 7, text: "All the Lorem Ipsum generators on the Internet", date: "2024-02-03", completed: false, description: "All the Lorem Ipsum generators on the Internet tend to repeat predefined chunks as necessary." },
    { id: 8, text: "It uses a dictionary of over", date: "2024-02-05", completed: false, description: "It uses a dictionary of over 200 Latin words, combined with a handful of model sentence structures." },
    { id: 9, text: "The generated Lorem Ipsum is therefore", date: "2024-02-10", completed: false, description: "The generated Lorem Ipsum is therefore always free from repetition, injected humour, or non-characteristic words etc." },
    { id: 10, text: "The standard chunk of Lorem Ipsum used", date: "2024-02-15", completed: false, description: "The standard chunk of Lorem Ipsum used since the 1500s is reproduced below for those interested." }
];

let filteredTodos = [...todos];
let currentSort = { column: 'date', direction: 'desc' };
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
}

function sortTodos(column) {
    if (currentSort.column === column) {
        currentSort.direction = currentSort.direction === 'asc' ? 'desc' : 'asc';
    } else {
        currentSort.column = column;
        currentSort.direction = 'asc';
    }

    filteredTodos.sort((a, b) => {
        let valA = column === 'name' ? a.text : a.date;
        let valB = column === 'name' ? b.text : b.date;

        if (valA < valB) return currentSort.direction === 'asc' ? -1 : 1;
        if (valA > valB) return currentSort.direction === 'asc' ? 1 : -1;
        return 0;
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

    sortTodos(currentSort.column); // Maintain current sort
    renderTodos();
    
    // Close mobile filters if open
    if (window.innerWidth < 768) {
        closeFilters();
    }
}

function resetFilters() {
    startDateInput.value = '';
    endDateInput.value = '';
    filteredTodos = [...todos];
    sortTodos(currentSort.column);
    renderTodos();
    
    // Close mobile filters if open
    if (window.innerWidth < 768) {
        closeFilters();
    }
}

// Mobile Filter Toggle
const filterSection = document.getElementById('filter-section');
const mobileFilterToggle = document.getElementById('mobile-filter-toggle');
const closeFiltersBtn = document.getElementById('close-filters');

function openFilters() {
    filterSection.classList.add('open');
}

function closeFilters() {
    filterSection.classList.remove('open');
}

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
            // Also update the short text if it was very similar or just to keep it in sync
            // For this demo, let's say the first part of description is the text
            todo.text = descriptionArea.value.substring(0, 50) + (descriptionArea.value.length > 50 ? '...' : '');
        }
        closeSidebar();
        renderTodos();
    }
}

// Event Listeners
document.getElementById('apply-btn').addEventListener('click', applyFilters);
document.getElementById('reset-btn').addEventListener('click', resetFilters);
document.getElementById('sort-name').addEventListener('click', () => sortTodos('name'));
document.getElementById('sort-date').addEventListener('click', () => sortTodos('date'));
document.getElementById('save-btn').addEventListener('click', saveDescription);
document.getElementById('close-btn').addEventListener('click', closeSidebar);
overlay.addEventListener('click', closeSidebar);

// Initial Render
sortTodos('date');
renderTodos();
