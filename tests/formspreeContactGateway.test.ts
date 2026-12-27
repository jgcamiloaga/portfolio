import assert from 'node:assert/strict';
import { afterEach, describe, it } from 'node:test';
import { ContactMessage } from '../src/modules/contact/domain/ContactMessage.ts';
import { FormspreeContactGateway } from '../src/modules/contact/infrastructure/FormspreeContactGateway.ts';

const originalFetch = globalThis.fetch;

function createSampleMessage(): ContactMessage {
  return ContactMessage.create({
    name: '  Jane Doe  ',
    email: '  jane@example.com  ',
    message: '  Hello from tests!  ',
  });
}

afterEach(() => {
  globalThis.fetch = originalFetch;
});

describe('FormspreeContactGateway', () => {
  it('rejects empty, whitespace-only, and undefined endpointUrl without calling fetch', async () => {
    let called = false;
    globalThis.fetch = async () => {
      called = true;
      return new Response(null, { status: 200 });
    };

    const message = createSampleMessage();

    for (const endpoint of ['', '   ', '\t\n', undefined as unknown as string]) {
      const gateway = new FormspreeContactGateway(endpoint);
      await assert.rejects(() => gateway.send(message), {
        message: 'Contact endpoint is not configured.',
      });
    }

    assert.equal(called, false);
  });

  it('sends POST with Accept: application/json and FormData on 2xx success', async () => {
    let capturedUrl: string | URL | Request | undefined;
    let capturedInit: RequestInit | undefined;

    globalThis.fetch = async (url, init) => {
      capturedUrl = url;
      capturedInit = init;
      return new Response(JSON.stringify({ ok: true }), { status: 200 });
    };

    const endpoint = 'https://formspree.io/f/example';
    const gateway = new FormspreeContactGateway(endpoint);
    await gateway.send(createSampleMessage());

    assert.equal(capturedUrl, endpoint);
    assert.equal(capturedInit?.method, 'POST');
    assert.deepEqual(capturedInit?.headers, { Accept: 'application/json' });
    assert.ok(capturedInit?.body instanceof FormData);
    assert.equal(capturedInit.body.get('name'), 'Jane Doe');
    assert.equal(capturedInit.body.get('email'), 'jane@example.com');
    assert.equal(capturedInit.body.get('message'), 'Hello from tests!');
  });

  it('throws the error string from { error } JSON responses', async () => {
    globalThis.fetch = async () =>
      new Response(JSON.stringify({ error: '  Invalid email  ' }), {
        status: 422,
        headers: { 'Content-Type': 'application/json' },
      });

    const gateway = new FormspreeContactGateway('https://formspree.io/f/example');
    await assert.rejects(() => gateway.send(createSampleMessage()), {
      message: 'Invalid email',
    });
  });

  it('joins non-blank messages from { errors: [{ message }] } JSON responses', async () => {
    globalThis.fetch = async () =>
      new Response(
        JSON.stringify({
          errors: [
            { message: 'Name is required' },
            { message: '   ' },
            {},
            null,
            { message: '  Message is too short  ' },
          ],
        }),
        {
          status: 400,
          headers: { 'Content-Type': 'application/json' },
        },
      );

    const gateway = new FormspreeContactGateway('https://formspree.io/f/example');
    await assert.rejects(() => gateway.send(createSampleMessage()), {
      message: 'Name is required, Message is too short',
    });
  });

  it('falls back when JSON error payload has only blank messages', async () => {
    globalThis.fetch = async () =>
      new Response(
        JSON.stringify({
          error: '   ',
          errors: [{ message: '' }, { message: '   ' }],
        }),
        { status: 400 },
      );

    const gateway = new FormspreeContactGateway('https://formspree.io/f/example');
    await assert.rejects(() => gateway.send(createSampleMessage()), {
      message: 'Failed to submit the form.',
    });
  });

  it('falls back when error response body is not valid JSON', async () => {
    globalThis.fetch = async () =>
      new Response('Service Unavailable', {
        status: 503,
        headers: { 'Content-Type': 'text/plain' },
      });

    const gateway = new FormspreeContactGateway('https://formspree.io/f/example');
    await assert.rejects(() => gateway.send(createSampleMessage()), {
      message: 'Failed to submit the form.',
    });
  });

  it('propagates network errors from fetch', async () => {
    const networkError = new TypeError('Failed to fetch');
    globalThis.fetch = async () => {
      throw networkError;
    };

    const gateway = new FormspreeContactGateway('https://formspree.io/f/example');
    await assert.rejects(() => gateway.send(createSampleMessage()), networkError);
  });
});
