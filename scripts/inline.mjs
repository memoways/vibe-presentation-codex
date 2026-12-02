import { readFile, writeFile } from 'node:fs/promises'

const directory = 'dist-offline'
const file = directory + '/index.html'
let html = await readFile(file, 'utf8')
const script = /<script type="module"[^>]+src="([^"]+)"[^>]*><\/script>/.exec(html)
const stylesheet = /<link rel="stylesheet"[^>]+href="([^"]+)"[^>]*>/.exec(html)
if (!script || !stylesheet) throw new Error('Les ressources du build autonome sont introuvables')
const javascript = await readFile(directory + '/' + script[1], 'utf8')
const css = await readFile(directory + '/' + stylesheet[1], 'utf8')
html = html.replace(script[0], () => '<script type="module">' + javascript.replace(/<\/script/gi, '<\\/script') + '</script>')
  .replace(stylesheet[0], () => '<style>' + css + '</style>')
await writeFile(file, html)
