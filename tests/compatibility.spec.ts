/**
 * Guard the DSH 0.4 contract that cannot be exercised by the DOM-free unit
 * tests: the runtime gate reads engines.dsh from the installed manifest, and
 * Cordis resolves associated services by their colon-qualified keys.
 */
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const read = (relative: string): string => readFileSync(new URL(relative, import.meta.url), 'utf8')

describe('DSH 0.4 compatibility contract', () => {
  it('admits the tested 0.4 runtime and compiles against its package versions', () => {
    const pkg = JSON.parse(read('../package.json')) as {
      version: string
      engines: { dsh: string }
      devDependencies: Record<string, string>
    }
    expect(pkg.version).toBe('2.2.0')
    expect(pkg.engines.dsh).toBe('^0.4.0-rc.1')
    for (const [name, version] of Object.entries(pkg.devDependencies)) {
      if (name.startsWith('@deepseek-ai/dsh-')) expect(version, name).toBe('0.4.0-rc.1')
    }
  })

  it('injects associated services by their colon-qualified keys', () => {
    const source = read('../src/client/index.ts')
    expect(source).toContain("'uiSession:sessionStatus'")
    expect(source).toContain("'remote:models'")
    expect(source).not.toMatch(/['"](?:uiSession\.sessionStatus|remote\.models)['"]/)
  })
})
