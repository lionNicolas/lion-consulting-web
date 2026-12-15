# Servidor local sin dependencias.
#   powershell -ExecutionPolicy Bypass -File tools/servidor.ps1            solo este equipo
#   powershell -ExecutionPolicy Bypass -File tools/servidor.ps1 -Red       tambien celulares en la misma red Wi-Fi
# Con -Red, Windows puede pedir permiso de firewall: acepte solo redes privadas. Ctrl+C lo detiene.
param([int]$Puerto = 4173, [switch]$Red, [string]$Carpeta = '')
if (-not $Carpeta) { $Carpeta = Join-Path $PSScriptRoot '..' }
$raiz = [IO.Path]::GetFullPath($Carpeta).TrimEnd('\')
$tipos = @{ '.html'='text/html; charset=utf-8'; '.css'='text/css; charset=utf-8'; '.js'='text/javascript; charset=utf-8'; '.svg'='image/svg+xml'; '.png'='image/png'; '.xml'='application/xml'; '.txt'='text/plain; charset=utf-8' }
$ip = $(if ($Red) { [Net.IPAddress]::Any } else { [Net.IPAddress]::Loopback })
$s = New-Object Net.Sockets.TcpListener $ip, $Puerto
$s.Start()
Write-Host "Lion Consulting en http://localhost:$Puerto/ (Ctrl+C para detener)"
if ($Red) {
  Get-NetIPConfiguration | Where-Object { $_.IPv4DefaultGateway } | ForEach-Object { Write-Host "Desde un celular en la misma red: http://$($_.IPv4Address.IPAddress):$Puerto/" }
}
try {
  while ($true) {
    if (-not $s.Pending()) { Start-Sleep -Milliseconds 15; continue }
    $c = $s.AcceptTcpClient()
    try {
      $c.ReceiveTimeout = 1500; $c.SendTimeout = 5000
      $f = $c.GetStream()
      $lector = New-Object IO.StreamReader $f
      $linea = $lector.ReadLine()
      while ($lector.ReadLine()) { }
      if (-not $linea) { continue }
      $partes = $linea.Split(' ')
      $ruta = [Uri]::UnescapeDataString($partes[1].Split('?')[0]).TrimStart('/')
      $a = [IO.Path]::GetFullPath((Join-Path $raiz $ruta))
      if (Test-Path -LiteralPath $a -PathType Container) { $a = Join-Path $a 'index.html' }
      # Se valida la ruta ya resuelta: "assets/../docs" no debe saltarse la lista. En red solo se entrega el sitio
      $rel = $(if ($a.StartsWith($raiz + "\")) { $a.Substring($raiz.Length + 1) } else { "" })
      $oculto = $rel -match "^\.git(\\|$)"
      if ($Red -and $rel -notmatch "^(index\.html|robots\.txt|sitemap\.xml|(config|assets|gestor)\\.+)$") { $oculto = $true }
      if (-not $oculto -and $a.StartsWith($raiz + '\') -and (Test-Path -LiteralPath $a -PathType Leaf)) {
        $b = [IO.File]::ReadAllBytes($a); $t = $tipos[[IO.Path]::GetExtension($a).ToLower()]; $e = '200 OK'
        if (-not $t) { $t = 'application/octet-stream' }
      } else { $b = [Text.Encoding]::UTF8.GetBytes('404'); $t = 'text/plain'; $e = '404 Not Found' }
      $h = [Text.Encoding]::ASCII.GetBytes("HTTP/1.1 $e`r`nContent-Type: $t`r`nContent-Length: $($b.Length)`r`nCache-Control: no-store`r`nConnection: close`r`n`r`n")
      $f.Write($h, 0, $h.Length)
      if ($partes[0] -ne 'HEAD') { $f.Write($b, 0, $b.Length) }
      $f.Flush()
    } catch { } finally { $c.Close() }
  }
} finally { $s.Stop() }
