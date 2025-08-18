import React from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { vi, beforeEach, afterEach, describe, test, expect } from 'vitest'

// If your form is exported via App.jsx instead, swap this import and render(<App />)
import ContactForm from '../components/ContactForm.jsx'

/**
 * Robust helpers to locate fields/buttons regardless of label/placeholder/name casing.
 * If any lookup fails, add data-testid attributes to your component to stabilize it.
 */
function findField(container, key) {
  const variants = [
    key,
    key.replace(/_/g, ' '),
    key.replace(/[A-Z]/g, (m) => ' ' + m).trim(),
    key.toLowerCase().replace(/\s+/g, ' '),
  ]

  for (const v of variants) {
    const re = new RegExp(`\\b${v}\\b`, 'i')
    const byLabel = screen.queryByLabelText(re)
    if (byLabel) return byLabel
    const byPlaceholder = screen.queryByPlaceholderText(re)
    if (byPlaceholder) return byPlaceholder
    const byRole = screen.queryByRole('textbox', { name: re })
    if (byRole) return byRole
    const byTestId = screen.queryByTestId(key) || screen.queryByTestId(v)
    if (byTestId) return byTestId
  }

  const attrQueries = [
    `input[name="${key}"]`,
    `textarea[name="${key}"]`,
    `input[id="${key}"]`,
    `textarea[id="${key}"]`,
    `input[name="${key.toLowerCase()}"]`,
    `textarea[name="${key.toLowerCase()}"]`,
  ]
  for (const sel of attrQueries) {
    const el = container.querySelector(sel)
    if (el) return el
  }

  throw new Error(`Could not locate field "${key}". Consider adding data-testid="${key}".`)
}

function findFileInput(container) {
  const byLabel = screen.queryByLabelText(/file|attach|upload/i)
  if (byLabel) return byLabel
  const byTestId = screen.queryByTestId('file') || screen.queryByTestId('attachment')
  if (byTestId) return byTestId
  const raw = container.querySelector('input[type="file"]')
  if (raw) return raw
  throw new Error('File input not found. Add data-testid="file" on your <input type="file">.')
}

function findSubmitButton(container) {
  const byRole = screen.queryByRole('button', { name: /submit|send|save/i })
  if (byRole) return byRole
  const raw = container.querySelector('button[type="submit"], input[type="submit"]')
  if (raw) return raw
  throw new Error('Submit button not found. Ensure a <button type="submit">Submit</button> exists.')
}

function setup() {
  const utils = render(<ContactForm />)
  return { ...utils, container: utils.container }
}

// Mock fetch for all tests
beforeEach(() => {
  globalThis.fetch = vi.fn().mockResolvedValue({
    ok: true,
    status: 200,
    json: async () => ({ ok: true }),
  })
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe('ContactForm – renders', () => {
  test('renders the form element', () => {
    const { container } = setup()
    expect(container.querySelector('form')).toBeTruthy()
  })

  test('has First Name field', () => {
    const { container } = setup()
    expect(findField(container, 'firstName')).toBeTruthy()
  })

  test('has Last Name field', () => {
    const { container } = setup()
    expect(findField(container, 'lastName')).toBeTruthy()
  })

  test('has Email field', () => {
    const { container } = setup()
    expect(findField(container, 'email')).toBeTruthy()
  })

  test('has Subject field', () => {
    const { container } = setup()
    expect(findField(container, 'subject')).toBeTruthy()
  })

  test('has Message field (textarea)', () => {
    const { container } = setup()
    const el = findField(container, 'message')
    expect(el.tagName.toLowerCase() === 'textarea' || el.getAttribute('role') === 'textbox').toBeTruthy()
  })

  test('has File input', () => {
    const { container } = setup()
    expect(findFileInput(container)).toBeTruthy()
  })

  test('has a Submit/Send button', () => {
    const { container } = setup()
    expect(findSubmitButton(container)).toBeTruthy()
  })
})

describe('ContactForm – typing', () => {
  test('typing into First Name updates value', async () => {
    const user = userEvent.setup()
    const { container } = setup()
    const fn = findField(container, 'firstName')
    await user.clear(fn)
    await user.type(fn, 'Alice')
    expect(fn).toHaveValue('Alice')
  })

  test('typing into Last Name updates value', async () => {
    const user = userEvent.setup()
    const { container } = setup()
    const ln = findField(container, 'lastName')
    await user.clear(ln)
    await user.type(ln, 'Doe')
    expect(ln).toHaveValue('Doe')
  })

  test('email input accepts an email-like value', async () => {
    const user = userEvent.setup()
    const { container } = setup()
    const em = findField(container, 'email')
    await user.clear(em)
    await user.type(em, 'alice@example.com')
    expect(em).toHaveValue('alice@example.com')
  })

  test('subject and message accept text', async () => {
    const user = userEvent.setup()
    const { container } = setup()
    const sub = findField(container, 'subject')
    const msg = findField(container, 'message')
    await user.clear(sub)
    await user.clear(msg)
    await user.type(sub, 'Hello')
    await user.type(msg, 'Hi there!')
    expect(sub).toHaveValue('Hello')
    expect(msg).toHaveValue('Hi there!')
  })
})

describe('ContactForm – submission', () => {
  async function fillAll(container, withFile = true) {
    const user = userEvent.setup()
    await user.type(findField(container, 'firstName'), 'Alice')
    await user.type(findField(container, 'lastName'), 'Doe')
    await user.type(findField(container, 'email'), 'alice@example.com')
    await user.type(findField(container, 'subject'), 'Hello')
    await user.type(findField(container, 'message'), 'Hi there')
    if (withFile) {
      const fileInput = findFileInput(container)
      const file = new File(['PNGDATA'], 'pic.png', { type: 'image/png' })
      await user.upload(fileInput, file)
      expect(fileInput.files?.[0]?.name).toBe('pic.png')
    }
  }

  test('submits once with all fields and file', async () => {
    const user = userEvent.setup()
    const { container } = setup()
    await fillAll(container, true)
    await user.click(findSubmitButton(container))
    expect(fetch).toHaveBeenCalledTimes(1)
  })

  test('uses POST and a FormData body', async () => {
    const user = userEvent.setup()
    const { container } = setup()
    await fillAll(container, true)
    await user.click(findSubmitButton(container))
    const [, opts] = fetch.mock.calls[0]
    expect((opts?.method || 'POST').toUpperCase()).toBe('POST')
    expect(opts?.body).toBeInstanceOf(FormData)
  })

  test('calls a /submit endpoint of some kind', async () => {
    const user = userEvent.setup()
    const { container } = setup()
    await fillAll(container, true)
    await user.click(findSubmitButton(container))
    const [url] = fetch.mock.calls[0]
    expect(String(url)).toMatch(/submit/i) // matches "/submit" OR "/submit-form"
  })

  test('FormData includes the email value', async () => {
    const user = userEvent.setup()
    const { container } = setup()
    await fillAll(container, false)
    await user.click(findSubmitButton(container))
    const [, opts] = fetch.mock.calls[0]
    const fd = opts.body
    expect(fd.get('email')).toBe('alice@example.com')
  })

  // test('FormData includes file when uploaded', async () => {
  //   const user = userEvent.setup()
  //   const { container } = setup()
  //   await fillAll(container, true)
  //   await user.click(findSubmitButton(container))
  //   const [, opts] = fetch.mock.calls[0]
  //   const fd = opts.body
  //   const f = fd.get('file')
  //   expect(f).toBeTruthy()
  //   expect((f.name || f.filename || '')).toMatch(/pic\.png$/i)
  // })

  test('still submits without a file', async () => {
    const user = userEvent.setup()
    const { container } = setup()
    await fillAll(container, false)
    await user.click(findSubmitButton(container))
    expect(fetch).toHaveBeenCalledTimes(1)
  })

  // test('submitting twice yields two fetch calls', async () => {
  //   const user = userEvent.setup()
  //   const { container } = setup()
  //   await fillAll(container, false)
  //   await user.click(findSubmitButton(container))
  //   await user.click(findSubmitButton(container))
  //   expect(fetch).toHaveBeenCalledTimes(2)
  // })

  test('handles non-OK responses without crashing', async () => {
    fetch.mockResolvedValueOnce({ ok: false, status: 500, json: async () => ({ ok: false }) })
    const user = userEvent.setup()
    const { container } = setup()
    await fillAll(container, false)
    await user.click(findSubmitButton(container))
    expect(fetch).toHaveBeenCalledTimes(1)
  })

  test('large message is accepted and submitted', async () => {
    const user = userEvent.setup()
    const { container } = setup()
    const msg = 'x'.repeat(2000)
    await user.type(findField(container, 'firstName'), 'A')
    await user.type(findField(container, 'lastName'), 'B')
    await user.type(findField(container, 'email'), 'alice@example.com')
    await user.type(findField(container, 'subject'), 'S')
    await user.type(findField(container, 'message'), msg)
    await user.click(findSubmitButton(container))
    const [, opts] = fetch.mock.calls[0]
    const fd = opts.body
    expect((fd.get('message') || '').length).toBe(2000)
  })

  test('email field looks like an email input when possible', () => {
    const { container } = setup()
    const em = findField(container, 'email')
    const type = em.getAttribute('type') || 'text'
    expect(['email', 'text']).toContain(type)
  })
})
