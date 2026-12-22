# Genera los PNG de marca con Chrome en modo headless. Uso: powershell -ExecutionPolicy Bypass -File tools/generar-imagenes.ps1
$raiz = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..'))
$chrome = "$env:ProgramFiles\Google\Chrome\Application\chrome.exe"
$perfil = Join-Path $env:TEMP 'lion-chrome'
$base = 'file:///' + $raiz.Replace('\', '/')
function Save-Captura($url, $w, $h, $salida) {
  $a = @('--headless=new', '--disable-gpu', '--hide-scrollbars', '--virtual-time-budget=8000', "--user-data-dir=`"$perfil`"", "--window-size=$w,$h", "--screenshot=`"$raiz\assets\brand\$salida`"", $url)
  Start-Process $chrome -ArgumentList $a -Wait -WindowStyle Hidden
}
Save-Captura "$base/tools/compartir.html" 1200 630 'compartir.png'
Save-Captura "$base/tools/icono.html" 512 512 'icono-512.png'
Add-Type -AssemblyName System.Drawing
$src = [Drawing.Image]::FromFile("$raiz\assets\brand\icono-512.png")
$bmp = New-Object Drawing.Bitmap 180, 180
$g = [Drawing.Graphics]::FromImage($bmp); $g.InterpolationMode = 'HighQualityBicubic'; $g.DrawImage($src, 0, 0, 180, 180)
$bmp.Save("$raiz\assets\brand\icono-180.png", [Drawing.Imaging.ImageFormat]::Png); $g.Dispose(); $src.Dispose()

# Iconos para Google y navegadores: tamaños múltiplos de 48 y favicon.ico en la raíz (PNG dentro del ICO)
function Save-Reducida($ancho, $salida) {
  $src = [Drawing.Image]::FromFile("$raiz\assets\brand\icono-512.png")
  $bmp = New-Object Drawing.Bitmap $ancho, $ancho
  $g = [Drawing.Graphics]::FromImage($bmp); $g.InterpolationMode = 'HighQualityBicubic'; $g.DrawImage($src, 0, 0, $ancho, $ancho)
  $ms = New-Object IO.MemoryStream; $bmp.Save($ms, [Drawing.Imaging.ImageFormat]::Png); $g.Dispose(); $bmp.Dispose(); $src.Dispose()
  if ($salida) { [IO.File]::WriteAllBytes("$raiz\assets\brand\$salida", $ms.ToArray()) }
  return ,$ms.ToArray()
}
[void](Save-Reducida 192 'icono-192.png')
$tamanos = 48, 32, 16; $imagenes = $tamanos | ForEach-Object { ,(Save-Reducida $_ $null) }
$ico = New-Object IO.MemoryStream; $w = New-Object IO.BinaryWriter $ico
$w.Write([uint16]0); $w.Write([uint16]1); $w.Write([uint16]$tamanos.Count)
$desplazamiento = 6 + 16 * $tamanos.Count
for ($i = 0; $i -lt $tamanos.Count; $i++) {
  $w.Write([byte]$tamanos[$i]); $w.Write([byte]$tamanos[$i]); $w.Write([byte]0); $w.Write([byte]0)
  $w.Write([uint16]1); $w.Write([uint16]32); $w.Write([uint32]$imagenes[$i].Length); $w.Write([uint32]$desplazamiento)
  $desplazamiento += $imagenes[$i].Length
}
foreach ($b in $imagenes) { $w.Write($b) }
$w.Flush(); [IO.File]::WriteAllBytes("$raiz\favicon.ico", $ico.ToArray())
