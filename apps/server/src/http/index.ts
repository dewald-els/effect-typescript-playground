import { Effect, Context, Layer } from 'effect';
import axios, { AxiosError, AxiosRequestConfig } from 'axios';

export class HttpClientService extends Context.Tag('HttpClientService')<
  HttpClientService,
  {
    readonly get: <T = unknown>(
      url: string,
      config?: AxiosRequestConfig
    ) => Effect.Effect<T, HttpError>;

    readonly post: <T = unknown, D = unknown>(
      url: string,
      data?: D,
      config?: AxiosRequestConfig
    ) => Effect.Effect<T, HttpError>;
  }
>() {}

export class HttpError {
  readonly _tag = 'HttpError';

  constructor(
    readonly status: number,
    readonly message: string,
    readonly url: string,
    readonly method: string
  ) {}

  static fromAxiosError(error: AxiosError, method: string): HttpError {
    return new HttpError(
      error.response?.status ?? 0,
      error.message,
      error.config?.url ?? '',
      method
    );
  }
}

export const HttpClientLayer = Layer.succeed(HttpClientService, {
  get: <T = unknown>(url: string, config?: AxiosRequestConfig) =>
    Effect.tryPromise({
      try: () => axios.get<T>(url, config).then((r) => r.data),
      catch: (error) => {
        if (axios.isAxiosError(error)) {
          return HttpError.fromAxiosError(error, 'GET');
        }
        if (error instanceof Error) {
          return new HttpError(500, String(error.message), url, 'GET');
        }
        return new HttpError(500, `Unknown error ${String(error)}`, url, 'GET');
      },
    }),

  post: <T = unknown, D = unknown>(
    url: string,
    data: D,
    config?: AxiosRequestConfig
  ) =>
    Effect.tryPromise({
      try: () => axios.post<T>(url, data, config).then((r) => r.data),
      catch: (error) => {
        if (axios.isAxiosError(error)) {
          return HttpError.fromAxiosError(error, 'POST');
        }
        if (error instanceof Error) {
          return new HttpError(500, String(error.message), url, 'POST');
        }
        return new HttpError(500, 'Unknown error', url, 'POST');
      },
    }),
});
