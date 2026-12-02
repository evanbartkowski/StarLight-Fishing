import { spawnSync } from 'node:child_process';
import { access, mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { ITCH_LIMITS } from './itch-paths.mjs';

const directory = path.resolve('dist-itch');
const zip = path.resolve('Starlight-Fishing-itch.zip');
const packer = path.resolve('.qa', 'package-itch.ps1');
await access(path.join(directory, 'index.html'));
await mkdir('.qa', { recursive: true });

const quote = value => `'${value.replaceAll("'", "''")}'`;
const script = `
Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem
$source = (Resolve-Path -LiteralPath ${quote(directory)}).Path
$destination = ${quote(zip)}
if (-not $source.EndsWith([char]92)) { $source += [char]92 }
if (Test-Path -LiteralPath $destination) { Remove-Item -LiteralPath $destination -Force }
$archive = [System.IO.Compression.ZipFile]::Open($destination, 'Create')
try {
  Get-ChildItem -LiteralPath $source -Recurse -File | ForEach-Object {
    $name = $_.FullName.Substring($source.Length).Replace(([string][char]92), '/')
    if ($name.Contains([char]92) -or $name.StartsWith('/') -or $name -eq '') { throw "Bad ZIP path: $name" }
    [void][System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($archive, $_.FullName, $name, [System.IO.Compression.CompressionLevel]::Optimal)
  }
} finally { $archive.Dispose() }
$archive = [System.IO.Compression.ZipFile]::OpenRead($destination)
try {
  $names = @($archive.Entries | ForEach-Object { $_.FullName })
  if ($names -notcontains 'index.html') { throw 'index.html is not at the ZIP root.' }
  $slashes = @($names | Where-Object { $_.Contains([char]92) })
  if ($slashes.Count -gt 0) { throw 'ZIP paths must use forward slashes for itch.io.' }
  if (@($names | Where-Object { $_.StartsWith('assets/') }).Count -lt 1) { throw 'Bundled assets folder is missing from the ZIP.' }
  $blocked = $names | Where-Object { $_ -match '(^|/)(sw\\.js|node_modules/|\\.env|404\\.html|site\\.webmanifest)$' -or $_ -match '\\.(md|map)$' }
  if ($blocked) { throw ('Excluded files in ZIP: ' + ($blocked -join ', ')) }
  $tooLong = $names | Where-Object { $_.Length -gt ${ITCH_LIMITS.maxPathLength} }
  if ($tooLong) { throw ('Path too long: ' + ($tooLong -join ', ')) }
  $bytes = 0
  foreach ($entry in $archive.Entries) {
    $bytes += $entry.Length
    if ($entry.Length -gt ${ITCH_LIMITS.maxFileBytes}) { throw ('File too large: ' + $entry.FullName) }
  }
  if ($archive.Entries.Count -gt ${ITCH_LIMITS.maxFiles}) { throw 'ZIP has too many files for itch.io.' }
  if ($bytes -gt ${ITCH_LIMITS.maxExtractedBytes}) { throw 'Extracted ZIP is over the itch.io size limit.' }
  Write-Output ("files=" + $archive.Entries.Count + " extracted=" + $bytes)
} finally { $archive.Dispose() }
`;
await writeFile(packer, script);

const result = spawnSync('powershell.exe', ['-NoProfile', '-File', packer], { encoding: 'utf8' });
if (result.status !== 0) {
  console.error(result.stdout);
  console.error(result.stderr);
  process.exit(result.status || 1);
}
const summary = result.stdout.trim().split(/\r?\n/).filter(Boolean).pop();
await mkdir('.qa', { recursive: true });
await writeFile(path.join('.qa', 'itch-package.txt'), `${summary}\n${zip}\n`);
console.log(`Starlight-Fishing-itch.zip ${summary}`);
