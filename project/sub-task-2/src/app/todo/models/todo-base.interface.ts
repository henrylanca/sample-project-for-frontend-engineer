export interface ITodoBase {
    id: number;
    title: string;
    completed: boolean;
    date: string; // ISO format: YYYY-MM-DD
    description?: string;
}
