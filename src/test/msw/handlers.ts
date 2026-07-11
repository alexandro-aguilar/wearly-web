import { http, HttpResponse } from 'msw'

import { sessionFixture } from '../fixtures/session'

export const handlers = [
  http.get('*/api/v1/session', () => HttpResponse.json(sessionFixture)),
]
