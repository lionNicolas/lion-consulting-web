# Servidor estatico local, sin dependencias. Uso: powershell -ExecutionPolicy Bypass -File tools/servidor.ps1 [-Puerto 4173]
param([int]$Puerto = 4173)
$raiz = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..'))
$tipos = @{ '.html'='text/html; charset=utf-8'; '.css'='text/css; charset=utf-8'; '.js'='text/javascript; charset=utf-8'; '.svg'='image/svg+xml'; '.png'='image/png'; '.xml'='application/xml'; '.txt'='text/plain; charset=utf-8' }
$s = New-Object System.Net.HttpListener
$s.Prefixes.Add("http://localhost:$Puerto/")
$s.Start()
Write-Host "Lion Consulting en http://localhost:$Puerto/ (Ctrl+C para detener)"
while ($s.IsListening) {
  $c = $s.GetContext()
  try {
    $ruta = [Uri]::UnescapeDataString($c.Request.Url.AbsolutePath).TrimStart('/')
    $f = [IO.Path]::GetFullPath((Join-Path $raiz $ruta))
    if (Test-Path $f -PathType Container) { $f = Join-Path $f 'index.html' }
    if ($f.StartsWith($raiz + '\') -and (Test-Path $f -PathType Leaf)) {
      $b = [IO.File]::ReadAllBytes($f)
      $t = $tipos[[IO.Path]::GetExtension($f).ToLower()]
      $c.Response.ContentType = $(if ($t) { $t } else { 'application/octet-stream' })
      $c.Response.Headers.Add('Cache-Control', 'no-store')
    } else { $c.Response.StatusCode = 404; $b = [Text.Encoding]::UTF8.GetBytes('404') }
    $c.Response.ContentLength64 = $b.Length
    if ($c.Request.HttpMethod -ne 'HEAD') { $c.Response.OutputStream.Write($b, 0, $b.Length) }
  } catch { } finally { try { $c.Response.Close() } catch { } }
}
