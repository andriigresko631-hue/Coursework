$path = 'c:\Users\admin\my-app\src\_lab5_extract\word\document.xml'
$out = 'c:\Users\admin\my-app\src\_lab5_plain.txt'
$c = Get-Content -LiteralPath $path -Raw -Encoding UTF8
$sb = [System.Text.StringBuilder]::new()
[regex]::Matches($c, '<w:t[^>]*>([^<]*)</w:t>') | ForEach-Object {
  [void]$sb.Append($_.Groups[1].Value)
}
$sb.ToString() | Set-Content -LiteralPath $out -Encoding UTF8
Write-Host "Wrote $out length $($sb.Length)"
