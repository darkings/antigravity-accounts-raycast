Add-Type @"
using System;
using System.Runtime.InteropServices;
public class E {
  public delegate bool EnumProc(IntPtr h, IntPtr l);
  [DllImport("user32.dll")] public static extern bool SetProcessDPIAware();
  [DllImport("user32.dll")] public static extern bool EnumWindows(EnumProc cb, IntPtr l);
  [DllImport("user32.dll")] public static extern uint GetWindowThreadProcessId(IntPtr h, out uint pid);
  [DllImport("user32.dll")] public static extern bool IsWindowVisible(IntPtr h);
  [DllImport("user32.dll")] public static extern bool GetWindowRect(IntPtr h, out RECT r);
  [StructLayout(LayoutKind.Sequential)] public struct RECT { public int L, T, R, B; }
}
"@
[E]::SetProcessDPIAware() | Out-Null
$rows = New-Object System.Collections.ArrayList
$cb = [E+EnumProc]{
  param($h, $l)
  $id = 0
  [E]::GetWindowThreadProcessId($h, [ref]$id) | Out-Null
  if ($id -eq 31312 -and [E]::IsWindowVisible($h)) {
    $r = New-Object E+RECT
    [E]::GetWindowRect($h, [ref]$r) | Out-Null
    [void]$rows.Add([pscustomobject]@{ hwnd=$h.ToInt64(); w=$r.R-$r.L; h=$r.B-$r.T; x=$r.L; y=$r.T })
  }
  return $true
}
[E]::EnumWindows($cb, [IntPtr]::Zero) | Out-Null
$rows | Format-Table -AutoSize | Out-String -Width 160
