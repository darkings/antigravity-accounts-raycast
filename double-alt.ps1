Add-Type @"
using System;
using System.Runtime.InteropServices;
public class KB {
  [DllImport("user32.dll")] public static extern void keybd_event(byte vk, byte scan, uint flags, UIntPtr extra);
  [DllImport("user32.dll")] public static extern IntPtr GetForegroundWindow();
}
"@
$VK_MENU = 0x12
for ($i = 0; $i -lt 2; $i++) {
  [KB]::keybd_event($VK_MENU, 0, 0, [UIntPtr]::Zero)
  Start-Sleep -Milliseconds 40
  [KB]::keybd_event($VK_MENU, 0, 2, [UIntPtr]::Zero)
  Start-Sleep -Milliseconds 90
}
Start-Sleep -Milliseconds 900
Write-Output ("foreground " + [KB]::GetForegroundWindow())
