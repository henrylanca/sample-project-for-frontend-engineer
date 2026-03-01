import { ChangeDetectionStrategy, Component, signal, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TodoService } from './services/todo.service';
import { TodoBaseService } from './services/todo-base.service';
import { ITodo } from './models/todo.interface';

@Component({
    selector: 'app-todo',
    standalone: true,
    imports: [CommonModule, FormsModule],
    providers: [{ provide: TodoBaseService, useClass: TodoService }],
    templateUrl: './todo.component.html',
    styleUrls: ['./todo.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class TodoComponent {
    private todoService = inject(TodoBaseService);

    // Filters and Sorting signals
    startDate = signal<string>('');
    endDate = signal<string>('');
    sortColumn = signal<'name' | 'date'>('name');
    sortDirection = signal<'asc' | 'desc'>('asc');
    
    // Sidebar signals
    isSidebarOpen = signal<boolean>(false);
    isFilterOpen = signal<boolean>(false);
    editingTodo = signal<ITodo | null>(null);
    editingDescription = signal<string>('');

    // Computed signal for filtered and sorted todos
    filteredTodos = computed(() => {
        const allTodos = this.todoService.todos();
        const start = this.startDate();
        const end = this.endDate();
        const col = this.sortColumn();
        const dir = this.sortDirection();

        // 1. Filter
        let result = allTodos.filter(todo => {
            if (start && todo.date < start) return false;
            if (end && todo.date > end) return false;
            return true;
        });

        // 2. Sort
        result.sort((a, b) => {
            let res = 0;
            const valA = col === 'name' ? a.title : a.date;
            const valB = col === 'name' ? b.title : b.date;

            if (valA < valB) res = -1;
            else if (valA > valB) res = 1;

            if (dir === 'desc') res *= -1;

            // Secondary sort
            if (res === 0) {
                const secValA = col === 'name' ? a.date : a.title;
                const secValB = col === 'name' ? b.date : b.title;
                if (secValA < secValB) res = -1;
                else if (secValA > secValB) res = 1;
            }
            return res;
        });

        return result;
    });

    toggleSort(column: 'name' | 'date') {
        if (this.sortColumn() === column) {
            this.sortDirection.set(this.sortDirection() === 'asc' ? 'desc' : 'asc');
        } else {
            this.sortColumn.set(column);
            this.sortDirection.set('asc');
        }
    }

    applyFilters() {
        this.isFilterOpen.set(false);
    }

    resetFilters() {
        this.startDate.set('');
        this.endDate.set('');
        this.isFilterOpen.set(false);
    }

    toggleComplete(id: number) {
        this.todoService.toggleComplete(id);
    }

    deleteTodo(id: number) {
        this.todoService.deleteTodo(id);
    }

    openSidebar(todo: ITodo) {
        this.editingTodo.set(todo);
        this.editingDescription.set(todo.description || todo.title);
        this.isSidebarOpen.set(true);
    }

    closeSidebar() {
        this.isSidebarOpen.set(false);
        this.editingTodo.set(null);
    }

    saveDescription() {
        const todo = this.editingTodo();
        if (todo) {
            this.todoService.updateTodo(todo.id, { 
                description: this.editingDescription(),
                title: this.editingDescription().substring(0, 50) + (this.editingDescription().length > 50 ? '...' : '')
            });
            this.closeSidebar();
        }
    }

    formatDate(dateStr: string): string {
        const [year, month, day] = dateStr.split('-');
        return `${month}/${day}/${year}`;
    }
}
