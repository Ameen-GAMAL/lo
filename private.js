// Private local launcher. Reads the key from the environment or a hidden,
// interactive terminal prompt. Never serializes it or sends it to the browser.
import { createInterface } from 'node:readline/promises'
import { Writable } from 'node:stream'
import { stdin, stderr } from 'node:process'
import { once } from 'node:events'
import { inspectBudget } from './key-check.js'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { join } from 'node:path'

// Return the masked field only through the child's private stdout pipe.
const passwordDialog = `
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName PresentationFramework
$window = [Windows.Markup.XamlReader]::Parse(@'
<Window xmlns="http://schemas.microsoft.com/winfx/2006/xaml/presentation"
 Title="LO | OpenRouter" SizeToContent="WidthAndHeight" ResizeMode="NoResize" WindowStartupLocation="CenterScreen">
 <StackPanel Margin="20">
  <TextBlock Text="Dedicated capped key. Test masking with one letter first."/>
  <PasswordBox Name="Secret" Margin="0,12" Padding="5" MaxLength="512"/>
  <StackPanel Orientation="Horizontal" HorizontalAlignment="Right">
   <Button Name="Proceed" IsDefault="True" Padding="12,5">Continue</Button>
   <Button IsCancel="True" Margin="8,0,0,0" Padding="12,5">Cancel</Button>
  </StackPanel>
 </StackPanel>
</Window>
'@)
$field = $window.FindName('Secret')
$window.FindName('Proceed').Add_Click({ $window.DialogResult = $true })
$window.Add_ContentRendered({ [void]$field.Focus() })
if ($window.ShowDialog()) { [Console]::Out.Write($field.Password) }
$field.Clear()
`

async function secret() {
  if (!stdin.isTTY || !stderr.isTTY) throw Error('terminal')
  if (process.platform === 'win32') {
    console.info('Use only the separate password box. Do not paste into this terminal.')
    const shell = join(process.env.SystemRoot, 'System32', 'WindowsPowerShell', 'v1.0', 'powershell.exe')
    const { stdout } = await promisify(execFile)(
      shell,
      ['-NoProfile', '-NonInteractive', '-STA', '-Command', passwordDialog],
      { windowsHide: true, maxBuffer: 4096 }
    )
    const key = stdout.trim()
    if (!/^sk-or-[a-zA-Z0-9_-]{20,}$/.test(key)) throw Error('invalid')
    return key
  }
  const sink = new Writable({
    write(_chunk, _encoding, next) {
      next()
    },
  })
  const reader = createInterface({ input: stdin, output: sink, terminal: true, historySize: 0 })
  stderr.write('Dedicated, capped OpenRouter key (hidden, this process only) ')
  try {
    return (await reader.question('')).trim()
  } finally {
    reader.close()
    stderr.write('\n')
  }
}
const defaultModel = 'upstage/solar-mini-4-5'
let command = process.argv[2] || 'start'
if (!['start', 'check', 'trials', 'guided'].includes(command)) {
  console.error('Choose start, check, trials or guided.')
  process.exit(2)
}
if (command === 'guided') {
  delete process.env.OPENROUTER_API_KEY
  process.env.OPENROUTER_MODEL = defaultModel
  console.info('Solar Mini 4.5 | First, check the key limit with OpenRouter. No model call yet.')
  console.info('Use a dedicated test key. Leave it blank to cancel.')
}
process.env.OPENROUTER_MODEL ||= defaultModel
if (!/^[A-Za-z0-9._-]+\/[A-Za-z0-9.:-]+$/.test(process.env.OPENROUTER_MODEL)) {
  console.error('Use a valid OpenRouter model ID.')
  process.exit(2)
}
try {
  process.env.OPENROUTER_API_KEY ||= await secret()
  if (!process.env.OPENROUTER_API_KEY) throw Error('missing')
} catch {
  console.error('No key supplied. Use a private local terminal or server environment.')
  process.exit(2)
}
if (command === 'guided') {
  const budget = await inspectBudget(process.env.OPENROUTER_API_KEY)
  if (budget.error) {
    console.error(budget.error, 'No model requests made.')
    process.exit(2)
  }
  console.info('Verified USD %s limit, no reset. USD %s remaining.', budget.limit, budget.remaining)
  console.info('Press Enter to finish without using the model.')
  console.info('Optional paid Solar Mini 4.5 tests use fictional notes only.')
  console.info('Type CHECK for up to 2 calls or TRIALS for up to 11 calls including CHECK.')
  const reader = createInterface({ input: stdin, output: stderr, historySize: 0 })
  try {
    const choice = (await reader.question('Your choice (Enter to exit) ')).trim()
    command = choice === 'CHECK' ? 'check' : choice === 'TRIALS' ? 'trials' : null
  } finally {
    reader.close()
  }
  if (!command) {
    console.info('Finished without model requests.')
    process.exit(0)
  }
}
console.info('Selected model', process.env.OPENROUTER_MODEL)
if (command === 'start') {
  const { server } = await import('./server.js')
  const port = Number(process.env.PORT || 3000)
  const app = server().listen(port, '127.0.0.1')
  try {
    await once(app, 'listening')
    console.info('Private LŌ session at http://127.0.0.1:' + app.address().port)
    console.info('Use the AI buttons to make optional paid calls. Ctrl+C ends this session.')
  } catch {
    console.error('Could not bind the local server. Choose a free PORT.')
    process.exitCode = 1
  }
} else {
  if (command === 'trials') process.argv.push('--trials')
  await import('./test/live.js')
}
