import { describe, expect, it } from 'vitest'
import { nationInPath } from './nation'

describe('nationInPath', () => {
  it('reads the nation from the first part of the address', () => {
    expect(nationInPath('/au')).toBe('au')
    expect(nationInPath('/au/')).toBe('au')
    expect(nationInPath('/AU')).toBe('au')
  })
  it('finds none in the bare address or an unknown one', () => {
    expect(nationInPath('/')).toBeNull()
    expect(nationInPath('/xx')).toBeNull()
    expect(nationInPath('/index.html')).toBeNull()
  })
})
