import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  ContactMessage,
  type ContactValidationMessages,
} from '../src/modules/contact/domain/ContactMessage.ts';

describe('ContactMessage', () => {
  it('creates a valid message and trims whitespace from all fields', () => {
    const message = ContactMessage.create({
      name: '  Jane Doe  ',
      email: '  jane@example.com  ',
      message: '  Hello, I would like to connect.  ',
    });

    assert.equal(message.name, 'Jane Doe');
    assert.equal(message.email, 'jane@example.com');
    assert.equal(message.message, 'Hello, I would like to connect.');
  });

  it('converts message fields into FormData', () => {
    const message = ContactMessage.create({
      name: '  Jane Doe ',
      email: ' jane@example.com ',
      message: ' Hi there! ',
    });

    const formData = message.toFormData();
    assert.ok(formData instanceof FormData);
    assert.equal(formData.get('name'), 'Jane Doe');
    assert.equal(formData.get('email'), 'jane@example.com');
    assert.equal(formData.get('message'), 'Hi there!');
  });

  it('throws default error when name is empty or whitespace', () => {
    assert.throws(
      () => ContactMessage.create({ name: '', email: 'jane@example.com', message: 'Hi' }),
      { message: 'Please enter your name.' },
    );
    assert.throws(
      () => ContactMessage.create({ name: '   ', email: 'jane@example.com', message: 'Hi' }),
      { message: 'Please enter your name.' },
    );
  });

  it('throws default error when email is empty or invalid', () => {
    for (const email of ['', '   ', 'not-an-email', 'missing-domain@', '@missing-local.com', 'a b@c.com']) {
      assert.throws(
        () => ContactMessage.create({ name: 'Jane', email, message: 'Hi' }),
        { message: 'Please enter a valid email address.' },
      );
    }
  });

  it('throws default error when message is empty or whitespace', () => {
    assert.throws(
      () => ContactMessage.create({ name: 'Jane', email: 'jane@example.com', message: '' }),
      { message: 'Please enter a message.' },
    );
    assert.throws(
      () => ContactMessage.create({ name: 'Jane', email: 'jane@example.com', message: '   \n\t  ' }),
      { message: 'Please enter a message.' },
    );
  });

  it('uses custom validation messages when provided', () => {
    const customMessages: ContactValidationMessages = {
      nameRequired: 'Custom name error.',
      emailInvalid: 'Custom email error.',
      messageRequired: 'Custom message error.',
    };

    assert.throws(
      () => ContactMessage.create({ name: ' ', email: 'jane@example.com', message: 'Hi' }, customMessages),
      { message: 'Custom name error.' },
    );
    assert.throws(
      () => ContactMessage.create({ name: 'Jane', email: 'invalid', message: 'Hi' }, customMessages),
      { message: 'Custom email error.' },
    );
    assert.throws(
      () => ContactMessage.create({ name: 'Jane', email: 'jane@example.com', message: ' ' }, customMessages),
      { message: 'Custom message error.' },
    );
  });
});
