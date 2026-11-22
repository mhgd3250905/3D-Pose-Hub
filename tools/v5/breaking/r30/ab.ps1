# A/B review sheet: .\ab.ps1 -A <json> -B <json> -Out <dir> -Frames 0:216:12 [-Views 'side,v0'] [-Size 300]
# Output <Out>/ab-<view>.jpg : row 1 = A, row 2 = B for each view.
param([string]$A, [string]$B, [string]$Out, [string]$Frames = '0:216:12', [string]$Views = 'side,v0', [int]$Size = 300, [string]$T = '0,0.75,0', [double]$D = 7.45)
$here = Split-Path -Parent $MyInvocation.MyCommand.Path
& "$here/views.ps1" -Anim $A -Out "$Out/A" -Frames $Frames -Size $Size -Views $Views -T $T -D $D | Out-Null
& "$here/views.ps1" -Anim $B -Out "$Out/B" -Frames $Frames -Size $Size -Views $Views -T $T -D $D | Out-Null
foreach ($v in $Views.Split(',')) {
  $fa = Get-ChildItem "$Out/A/$v/*.png" | Sort-Object Name | % FullName
  $fb = Get-ChildItem "$Out/B/$v/*.png" | Sort-Object Name | % FullName
  python "$here/sheet.py" "$Out/ab-$v.jpg" $fa.Count @($fa + $fb) | Out-Null
  "$Out/ab-$v.jpg"
}
