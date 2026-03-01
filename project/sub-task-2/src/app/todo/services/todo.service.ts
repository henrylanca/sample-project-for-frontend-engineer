import { Injectable, signal, computed, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { TodoBaseService } from './todo-base.service';
import { ITodo } from '../models/todo.interface';
import { ITodoResponse } from '../models/todo-response.interface';
import { toSignal } from '@angular/core/rxjs-interop';
import { map, tap } from 'rxjs/operators';

@Injectable({
    providedIn: 'root'
})
export class TodoService extends TodoBaseService {
    private http = inject(HttpClient);
    private _todos = signal<ITodo[]>([]);
    
    // Public signal for todos
    todos = computed(() => this._todos());

    constructor() {
        super();
        this.fetchTodos();
    }

    private getRandomDate(start: Date, end: Date): string {
        const date = new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    }

    fetchTodos(): void {
        const startDate = new Date('2024-01-01');
        const endDate = new Date('2024-07-01');

        this.http.get<ITodoResponse[]>('https://jsonplaceholder.typicode.com/todos?_limit=20')
            .pipe(
                map(items => items.map(item => ({
                    ...item,
                    date: this.getRandomDate(startDate, endDate),
                    description: item.title,
                    deleted: false
                })))
            )
            .subscribe(todos => this._todos.set(todos));
    }

    deleteTodo(id: number): void {
        this._todos.update(todos => todos.filter(t => t.id !== id));
    }

    updateTodo(id: number, changes: Partial<ITodo>): void {
        this._todos.update(todos => todos.map(t => t.id === id ? { ...t, ...changes } : t));
    }

    toggleComplete(id: number): void {
        this._todos.update(todos => todos.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
    }
}
