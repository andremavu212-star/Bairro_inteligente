function Add-NaAncora {
  param([string]$Ficheiro, [string]$Ancora, [string]$Texto)
  $caminho = (Resolve-Path $Ficheiro).Path
  $utf8 = New-Object Text.UTF8Encoding $false
  $linhas = [Collections.Generic.List[string]][IO.File]::ReadAllLines($caminho, $utf8)
  if (($linhas -join "`n").Contains($Texto.Trim())) { Write-Host "Já existe em $Ficheiro"; return }
  $padrao = "ANCORA:" + [regex]::Escape($Ancora) + "(?![\w-])"
  for ($i = 0; $i -lt $linhas.Count; $i++) {
    if ($linhas[$i] -match $padrao) {
      $linhas.Insert($i, $Texto)
      [IO.File]::WriteAllLines($caminho, $linhas, $utf8)
      Write-Host "Inserido em $Ficheiro ($Ancora)"
      return
    }
  }
  throw "Âncora '$Ancora' não encontrada em $Ficheiro"
}