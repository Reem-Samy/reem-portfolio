import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, statSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const DEFAULT_CHROME = {
  darwin: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  linux: 'google-chrome',
  win32: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
}

const chrome = process.env.CHROME_PATH ?? DEFAULT_CHROME[process.platform]
const url = process.env.RESUME_URL ?? 'http://localhost:5173/print/resume.html'
const outDir = fileURLToPath(new URL('../public/downloads/', import.meta.url))
const out = `${outDir}Reem-Mohamed-Samy-Resume.pdf`

if (!chrome) {
  console.error('No Chrome found: set CHROME_PATH.')
  process.exit(1)
}
mkdirSync(outDir, { recursive: true })

const result = spawnSync(
  chrome,
  [
    '--headless=new',
    '--disable-gpu',
    '--no-pdf-header-footer',
    '--run-all-compositor-stages-before-draw',
    '--virtual-time-budget=20000',
    `--print-to-pdf=${out}`,
    url,
  ],
  { stdio: 'inherit' },
)

if (result.status !== 0 || !existsSync(out)) {
  console.error('Printing the resume failed. Is the dev server running?')
  process.exit(1)
}
console.log(`Resume PDF written: ${out} (${Math.round(statSync(out).size / 1024)} KB)`)
