import { Effect } from 'effect';
import express from 'express';
import { getTodos } from './api/todos';
import { HttpClientLayer } from './http';

const app = express();
app.use(express.json());

app.get('/api/todos', (_, res) => {
  const program = Effect.gen(function* () {
    const todos = yield* getTodos();
    return todos;
  });

  const withService = program.pipe(Effect.provide(HttpClientLayer));
  Effect.runPromise(withService)
    .then((todos) => {
      res.status(200).json({ data: todos });
    })
    .catch((error) => {
      res.status(500).json({ error });
    });
});

app.listen(3000, () => {
  console.log(`Server started on port 3000`);
});
