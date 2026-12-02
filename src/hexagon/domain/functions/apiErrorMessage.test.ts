import { apiErrorMessage } from '@domain/functions/apiErrorMessage';
import { describe, expect, it } from 'vitest';

describe('apiErrorMessage', () => {
  it('uses the error the API put in the response body', () => {
    const error = Object.assign(new Error('Request failed with status 404'), {
      response: { status: 404, data: { error: 'Student is not on the list' } },
    });
    expect(apiErrorMessage(error, 'fallback')).toBe(
      'Student is not on the list',
    );
  });

  it('uses the error message when the response has no API error', () => {
    const error = Object.assign(new Error('Network Error'), {
      response: { data: {} },
    });
    expect(apiErrorMessage(error, 'fallback')).toBe('Network Error');
    expect(apiErrorMessage(new Error('Boom'), 'fallback')).toBe('Boom');
  });

  it('ignores a blank API error', () => {
    const error = Object.assign(new Error('Bad request'), {
      response: { data: { error: '  ' } },
    });
    expect(apiErrorMessage(error, 'fallback')).toBe('Bad request');
  });

  it('uses the fallback for anything that is not an error', () => {
    expect(apiErrorMessage('nope', 'fallback')).toBe('fallback');
    expect(apiErrorMessage(null, 'fallback')).toBe('fallback');
    const blank = Object.assign(new Error('placeholder'), { message: '' });
    expect(apiErrorMessage(blank, 'fallback')).toBe('fallback');
  });
});
