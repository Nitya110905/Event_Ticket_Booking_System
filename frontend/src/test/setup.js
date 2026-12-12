import '@testing-library/jest-dom/vitest'
import { afterEach } from 'vitest'
import { cleanup } from '@testing-library/react'
import client from '../api/client'

client.defaults.adapter = () => Promise.reject(new Error('Network calls are disabled in tests'))

afterEach(() => {
  cleanup()
  localStorage.clear()
})
