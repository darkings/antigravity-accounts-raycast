Add-Type -AssemblyName System.Windows.Forms
Add-Type @"
using System;
using System.Collections.Generic;
using System.Runtime.InteropServices;
using System.Text;
public class D {
  public delegate bool EnumProc(IntPtr h, IntPtr l);
  [DllImport("user32.dll")] public static extern bool SetProcessDPIAware();
  [DllImport("user32.dll")] public static extern bool EnumWindows(EnumProc cb, IntPtr l);
  [DllImport("user32.dll")] public static extern uint GetWindowThreadProcessId(IntPtr h, out uint pid);
  [DllImport("user32.dll")] public static extern bool IsWindowVisible(IntPtr h);
  [DllImport("user32.dll")] public static extern bool GetWindowRect(IntPtr h, out RECT r);
  [DllImport("user32.dll")] public static extern int GetWindowText(IntPtr h, StringBuilder s, int n);
  [DllImport("user32.dll")] public static extern IntPtr GetForegroundWindow();
  [DllImport("user32.dll")] public static extern bool SetWindowPos(IntPtr h, IntPtr after, int x, int y, int cx, int cy, uint flags);
  [StructLayout(LayoutKind.Sequential)] public struct RECT { public int L, T, R, B; }
}
"@
[D]::SetProcessDPIAware() | Out-Null
$vs = [System.Windows.Forms.SystemInformation]::VirtualScreen
Write-Output ("virtual " + $vs.Width + "x" + $vs.Height + " at " + $vs.X + "," + $vs.Y)
Write-Output ("foreground hwnd " + [D]::GetForegroundWindow())
$list = New-Object System.Collections.ArrayList
$cb = [D+EnumProc]{
  param($h, $l)
  if ([D]::IsWindowVisible($h)) {
    $r = New-Object D+RECT
    [D]::GetWindowRect($h, [ref]$r) | Out-Null
    $w = $r.R - $r.L; $hh = $r.B - $r.T
    if ($w -gt 300 -and $hh -gt 200) {
      $sb = New-Object Text.StringBuilder 256
      [D]::GetWindowText($h, $sb, 256) | Out-Null
      $id = 0
      [D]::GetWindowThreadProcessId($h, [ref]$id) | Out-Null
      [void]$list.Add([pscustomobject]@{ hwnd = $h.ToInt64(); pid = $id; w = $w; h = $hh; x = $r.L; y = $r.T; title = $sb.ToString() })
    }
  }
  return $true
}
[D]::EnumWindows($cb, [IntPtr]::Zero) | Out-Null
$list | Select-Object -First 12 | Format-Table -AutoSize | Out-String -Width 200
