# Crea entregables/revision-lion.zip con el sitio de _sitio/ (antes: bash tools/preparar-publicacion.sh).
# Usa rutas con "/" para que el ZIP tambien abra bien en Mac y celulares.
Add-Type -AssemblyName System.IO.Compression, System.IO.Compression.FileSystem
$raiz = (Resolve-Path (Join-Path $PSScriptRoot '..\_sitio')).Path
$destino = Join-Path $PSScriptRoot '..\entregables'
[void](New-Item -ItemType Directory -Force $destino)
$zip = Join-Path (Resolve-Path $destino).Path 'revision-lion.zip'
if (Test-Path $zip) { Remove-Item $zip }
$z = [IO.Compression.ZipFile]::Open($zip, 'Create')
Get-ChildItem $raiz -Recurse -File -Force | ForEach-Object {
  [void][IO.Compression.ZipFileExtensions]::CreateEntryFromFile($z, $_.FullName, 'sitio-revision/' + $_.FullName.Substring($raiz.Length + 1).Replace('\', '/'))
}
$z.Dispose()
Write-Host "Listo: $zip"
