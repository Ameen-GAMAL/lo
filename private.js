import { primaryModels } from './freeRoutes.js'
// Private local launcher. Reads the key from the environment or a hidden,
// interactive terminal prompt. Never serializes it or sends it to the browser.
import { createInterface } from 'node:readline/promises'
import { Writable } from 'node:stream'
import { stdin, stderr } from 'node:process'
import { once } from 'node:events'
import { inspectBudget } from './key-check.js'
import { execFile, spawn } from 'node:child_process'
import { join } from 'node:path'
import { readFileSync, existsSync } from 'node:fs'
import { parseEnv } from 'node:util'
import { setTimeout as pause } from 'node:timers/promises'

// Return the masked field only through the child's private stdout pipe.
const passwordDialog = `
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName PresentationFramework
$window = [Windows.Markup.XamlReader]::Parse(@'
<Window xmlns="http://schemas.microsoft.com/winfx/2006/xaml/presentation"
 Title="LO | OpenRouter" SizeToContent="WidthAndHeight" ResizeMode="NoResize" WindowStartupLocation="CenterScreen" Topmost="True">
 <StackPanel Margin="20">
  <TextBlock Text="Dedicated capped key. Test masking with one letter first."/>
  <PasswordBox Name="Secret" Margin="0,12" Padding="5" MaxLength="512"/>
  <TextBlock Name="Status" MaxWidth="380" TextWrapping="Wrap" Foreground="DarkRed" Margin="0,0,0,8"/>
  <StackPanel Orientation="Horizontal" HorizontalAlignment="Right">
   <Button Name="Proceed" IsDefault="True" Padding="12,5">Continue</Button>
   <Button IsCancel="True" Margin="8,0,0,0" Padding="12,5">Cancel</Button>
  </StackPanel>
 </StackPanel>
</Window>
'@)
$field = $window.FindName('Secret')
$submit = $window.FindName('Proceed')
$status = $window.FindName('Status')
$submit.Add_Click({
  $submit.IsEnabled = $false
  [Console]::Out.WriteLine($field.Password.Trim())
  [Console]::Out.Flush()
  $result = [Console]::In.ReadLine()
  if ($result -eq 'OK') { $window.DialogResult = $true; return }
  if (!$result) { $window.Close(); return }
  $status.Text = $result
  $submit.Content = 'Check again'
  $submit.IsEnabled = $true
})
$window.Add_ContentRendered({ [void]$field.Focus() })
[void]$window.ShowDialog()
$field.Clear()
`

async function secret() {
  if (process.platform === 'win32') {
    console.info('Use only the separate password box. Do not paste into this terminal.')
    const shell = join(process.env.SystemRoot, 'System32', 'WindowsPowerShell', 'v1.0', 'powershell.exe')
    const dialog = spawn(shell, ['-NoProfile', '-NonInteractive', '-STA', '-Command', passwordDialog], {
      windowsHide: true,
      stdio: ['pipe', 'pipe', 'ignore'],
    })
    dialog.on('error', (err) => {
      console.error('Dialog launch failed', err.code)
      dialog.stdout.destroy()
    })
    dialog.on('exit', (code) => {
      if (code) console.error('Dialog exited', code)
    })
    dialog.stdin.on('error', () => dialog.kill())
    const lines = createInterface({ input: dialog.stdout })
    for await (const key of lines) {
      if (!/^sk-or-[a-zA-Z0-9_-]{20,}$/.test(key)) {
        dialog.stdin.write('Enter a valid OpenRouter API key.\n')
        continue
      }
      dialog.stdin.end('OK\n')
      return key
    }
    throw Error('cancelled')
  }
  if (!stdin.isTTY || !stderr.isTTY) throw Error('terminal')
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
const file = new URL('./.env', import.meta.url)
let command = process.argv[2] || 'start'
if (!['start', 'check', 'trials', 'guided', 'agent'].includes(command)) {
  console.error('Choose start, check, trials, guided or agent.')
  process.exit(2)
}
if (command === 'agent') {
  if (existsSync(file) && !process.env.OPENROUTER_API_KEY) {
    console.info('Reading the project .env. Save OPENROUTER_API_KEY there to start.')
    for (;;) {
      try {
        const key = parseEnv(readFileSync(file, 'utf8')).OPENROUTER_API_KEY
        if (/^sk-or-[a-zA-Z0-9_-]{20,}$/.test(key)) {
          process.env.OPENROUTER_API_KEY = key
          break
        }
      } catch {
        /* Editor may be replacing the file. */
      }
      await pause(1000)
    }
  }
}
if (command === 'guided') {
  delete process.env.OPENROUTER_API_KEY
  console.info('Free models | First, check the key limit with OpenRouter. No model call yet.')
  console.info('Use a dedicated test key. Leave it blank to cancel.')
}
try {
  process.env.OPENROUTER_API_KEY ||= await secret()
  if (!process.env.OPENROUTER_API_KEY) throw Error('missing')
} catch {
  console.error('No key supplied. Use a private local terminal or server environment.')
  process.exit(2)
}
const directAgent = command === 'agent'
if (directAgent) command = 'start'
if (command === 'guided') {
  const budget = await inspectBudget(process.env.OPENROUTER_API_KEY)
  if (budget.error) {
    console.error(budget.error, 'No model requests made.')
    process.exit(2)
  }
  console.info('Verified USD %s limit, no reset. USD %s remaining.', budget.limit, budget.remaining)
  console.info('Press Enter to finish without using the model.')
  console.info('Optional free-model tests use fictional notes only.')
  console.info('Type CHECK for up to 2 actions or TRIALS for up to 11 actions including CHECK.')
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
console.info('Free models', primaryModels.join(' -> '))
if (command === 'start') {
  const { server } = await import('./server.js')
  const port = Number(process.env.PORT || 3000)
  const { makeApi } = await import('./api.js')
  const localKey = (name) => {
    if (process.env[name]) return process.env[name]
    try {
      const value = parseEnv(readFileSync(file, 'utf8'))[name]?.trim()
      return /^sk-or-[a-zA-Z0-9_-]{20,}$/.test(value) ? value : undefined
    } catch {
      return undefined
    }
  }
  const config = {
    OPENROUTER_API_KEY: process.env.OPENROUTER_API_KEY,
    LO_PUBLIC_AGENT: process.env.LO_PUBLIC_AGENT,
    get OPENROUTER_BACKUP_API_KEY() {
      return localKey('OPENROUTER_BACKUP_API_KEY')
    },
    get OPENROUTER_BACKUP_API_KEY_2() {
      return localKey('OPENROUTER_BACKUP_API_KEY_2')
    },
  }
  const publicHosted = directAgent && process.env.LO_PUBLIC_AGENT === '1'
  const host = publicHosted ? process.env.HOST || '0.0.0.0' : '127.0.0.1'
  const app = server(
    directAgent ? makeApi(config, undefined, undefined, console.info, true) : undefined
  ).listen(port, host)
  try {
    await once(app, 'listening')
    console.info(
      (publicHosted ? 'LŌ session at http://' : 'Private LŌ session at http://') +
        host +
        ':' +
        app.address().port
    )
    console.info('Use the AI buttons to make free-model requests. Ctrl+C ends this session.')
    if (process.platform === 'win32' && process.env.LO_OPEN_BROWSER === '1') {
      execFile(
        'explorer.exe',
        ['http://127.0.0.1:' + app.address().port + '/'],
        { windowsHide: true },
        () => {}
      )
    }
  } catch {
    console.error('Could not bind the local server. Choose a free PORT.')
    process.exitCode = 1
  }
} else {
  if (command === 'trials') process.argv.push('--trials')
  await import('./test/live.js')
}
