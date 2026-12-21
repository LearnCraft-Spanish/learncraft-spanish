import {
  apiErrorMessage,
  apiResponseMessage,
} from '@infrastructure/http/apiErrorMessage';
import { describe, expect, it } from 'vitest';

function failedRequest(
  data: unknown,
  message = 'Request failed with status 404',
) {
  return Object.assign(new Error(message), {
    response: { status: 404, data },
  });
}

describe('apiErrorMessage', () => {
  it('reads the message from the API error object, which is what the API sends', () => {
    const error = failedRequest({
      error: { message: 'Student is not on the list', code: 'NOT_FOUND' },
    });

    expect(apiErrorMessage(error, 'fallback')).toBe(
      'Student is not on the list',
    );
  });

  it('reads a plain string error, which only a response validation failure sends', () => {
    const error = failedRequest({ error: 'Server response validation failed' });

    expect(apiErrorMessage(error, 'fallback')).toBe(
      'Server response validation failed',
    );
  });

  it('uses the error message when the response has no body', () => {
    const noBody = Object.assign(new Error('Request failed with status 502'), {
      response: { status: 502 },
    });

    expect(apiErrorMessage(noBody, 'fallback')).toBe(
      'Request failed with status 502',
    );
    expect(apiErrorMessage(new Error('Network Error'), 'fallback')).toBe(
      'Network Error',
    );
  });

  it.each([
    { name: 'an empty body', data: {} },
    { name: 'an HTML body', data: '<html>Bad Gateway</html>' },
    { name: 'an error object with no message', data: { error: { code: 'X' } } },
    { name: 'a blank message', data: { error: { message: '  ', code: 'X' } } },
    { name: 'a blank string error', data: { error: '  ' } },
    { name: 'a message that is not text', data: { error: { message: 7 } } },
  ])('uses the error message for $name', ({ data }) => {
    expect(
      apiErrorMessage(failedRequest(data, 'Bad request'), 'fallback'),
    ).toBe('Bad request');
  });

  it('uses the fallback for anything that is not an error', () => {
    expect(apiErrorMessage('nope', 'fallback')).toBe('fallback');
    expect(apiErrorMessage(null, 'fallback')).toBe('fallback');
    const blank = Object.assign(new Error('placeholder'), { message: '' });
    expect(apiErrorMessage(blank, 'fallback')).toBe('fallback');
  });
});

describe('apiResponseMessage', () => {
  it('reads the message from a 400 or 409 body', () => {
    const conflict = Object.assign(
      new Error('Request failed with status 409'),
      {
        response: {
          status: 409,
          data: {
            error: { message: 'Vocabulary is in use', code: 'CONFLICT' },
          },
        },
      },
    );

    expect(apiResponseMessage(conflict)).toBe('Vocabulary is in use');
  });

  it('is null when the API sent no message, whatever the error says', () => {
    expect(apiResponseMessage(new Error('Network Error'))).toBeNull();
    expect(apiResponseMessage(failedRequest({}, 'Bad request'))).toBeNull();
    expect(apiResponseMessage('nope')).toBeNull();
  });
});
