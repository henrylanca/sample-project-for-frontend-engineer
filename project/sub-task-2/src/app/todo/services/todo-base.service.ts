import { Signal } from '@angular/core';
import { ITodo } from '../models/todo.interface';

export abstract class TodoBaseService {
    abstract todos: Signal<ITodo[]>;
    
    abstract fetchTodos(): void;

    abstract deleteTodo(id: number): void;

    abstract updateTodo(id: number, changes: Partial<ITodo>): void;

    abstract toggleComplete(id: number): void;
}
