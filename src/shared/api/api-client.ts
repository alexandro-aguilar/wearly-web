import { z } from 'zod'

const apiErrorSchema = z.object({
  error: z.object({
    code: z.string(),
    requestId: z.string().optional(),
  }),
})

type RequestOptions = {
  signal?: AbortSignal
  headers?: HeadersInit
}

type ApiClientOptions = {
  getAccessToken?: () => string | undefined | Promise<string | undefined>
}

export class ApiClientError extends Error {
  readonly code: string
  readonly status: number
  readonly requestId?: string
  readonly userMessage: string

  constructor({
    code,
    status,
    requestId,
    userMessage,
  }: {
    code: string
    status: number
    requestId?: string
    userMessage: string
  }) {
    super(userMessage)
    this.name = 'ApiClientError'
    this.code = code
    this.status = status
    this.requestId = requestId
    this.userMessage = userMessage
  }
}

export class ApiClient {
  constructor(
    private readonly baseUrl: string,
    private readonly options: ApiClientOptions = {},
  ) {}

  get<T>(path: string, schema: z.ZodType<T>, options?: RequestOptions) {
    return this.request(path, { method: 'GET', ...options }, schema)
  }

  post<T>(
    path: string,
    body: unknown,
    schema: z.ZodType<T>,
    options?: RequestOptions,
  ) {
    return this.request(
      path,
      {
        method: 'POST',
        body: JSON.stringify(body),
        ...options,
      },
      schema,
    )
  }

  private async request<T>(
    path: string,
    init: RequestInit,
    schema: z.ZodType<T>,
  ): Promise<T> {
    const token = await this.options.getAccessToken?.()
    const headers = new Headers(init.headers)

    headers.set('Accept', 'application/json')
    if (init.body) {
      headers.set('Content-Type', 'application/json')
    }
    if (token) {
      headers.set('Authorization', `Bearer ${token}`)
    }

    let response: Response
    try {
      response = await fetch(new URL(path, this.baseUrl), { ...init, headers })
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') {
        throw error
      }

      throw new ApiClientError({
        code: 'NETWORK_ERROR',
        status: 0,
        userMessage:
          'We could not reach Wearly. Check your connection and try again.',
      })
    }

    const payload = await this.readJson(response)

    if (!response.ok) {
      const parsedError = apiErrorSchema.safeParse(payload)
      throw new ApiClientError({
        code: parsedError.success
          ? parsedError.data.error.code
          : 'UNEXPECTED_RESPONSE',
        status: response.status,
        requestId: parsedError.success
          ? parsedError.data.error.requestId
          : undefined,
        userMessage: 'We could not complete that request. Please try again.',
      })
    }

    const parsedResponse = schema.safeParse(payload)
    if (!parsedResponse.success) {
      throw new ApiClientError({
        code: 'INVALID_RESPONSE',
        status: response.status,
        userMessage: 'Wearly returned an invalid response. Please try again.',
      })
    }

    return parsedResponse.data
  }

  private async readJson(response: Response): Promise<unknown> {
    try {
      return await response.json()
    } catch {
      return undefined
    }
  }
}
