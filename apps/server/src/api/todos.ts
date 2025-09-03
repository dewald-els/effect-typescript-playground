import { Console, Effect } from 'effect';
import { HttpClientService } from '../http';
import { Todo } from '../types';

export const getTodos = () =>
  Effect.gen(function* () {
    yield* Console.log(`Fetching todos...`);
    const http = yield* HttpClientService;
    const todos = yield* http.get<Todo[]>('https://dummyjson.com/todos');
    yield* Console.log(`Fetched ${todos.length} todos...`);
    return todos;
  });
