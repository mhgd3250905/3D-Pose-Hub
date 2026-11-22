# Multi-view review renders: .\views.ps1 -Anim <repo-relative json> -Out <dir> -Frames 0:912:24 [-Size 360] [-Views v0,side,back,oside,high]
param([string]$Anim, [string]$Out, [string]$Frames = '0:912:24', [int]$Size = 360, [string]$Views = 'v0,side,back,oside,high', [string]$T = '0,0.75,0', [double]$D = 7.45)
$here = Split-Path -Parent $MyInvocation.MyCommand.Path
$root = Resolve-Path "$here/../../../.."
# not $t: PowerShell names are case-insensitive, so $t would overwrite the [string]$T parameter ("0 0.75 0") and send back/oside 40 m away
$tv = $T.Split(',') | % { [double]$_ }
$cp = @{
  v0    = $null
  side  = "{0},{1},{2}" -f ($tv[0] + $D), 0.9, $tv[2]
  back  = "{0},{1},{2}" -f $tv[0], 0.9, ($tv[2] - $D)
  oside = "{0},{1},{2}" -f ($tv[0] - $D), 0.9, $tv[2]
  high  = "{0},{1},{2}" -f $tv[0], ($D * 0.7), ($tv[2] + $D * 0.7)
}
foreach ($v in $Views.Split(',')) {
  $a = @("$here/../preview.mjs", '--anim', $Anim, '--out', "$Out/$v", '--frames', $Frames, '--size', $Size)
  if ($cp[$v]) { $a += @('--cp', $cp[$v]) }
  Push-Location $root; node @a | Out-Null; Pop-Location
  python "$here/sheet.py" "$Out/$v.jpg" 10 (Get-ChildItem "$Out/$v/*.png" | Sort-Object Name | % FullName) | Out-Null
  "$Out/$v.jpg"
}
