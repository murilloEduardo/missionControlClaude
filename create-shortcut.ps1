$WshShell = New-Object -comObject WScript.Shell
$Desktop = [Environment]::GetFolderPath('Desktop')
$Shortcut = $WshShell.CreateShortcut("$Desktop\Mission Control.lnk")
$Shortcut.TargetPath = "C:\Users\Mugiwara\Projects\agent-monitor\start.bat"
$Shortcut.WorkingDirectory = "C:\Users\Mugiwara\Projects\agent-monitor"
$Shortcut.WindowStyle = 1
$Shortcut.Description = "Mission Control - Football Content Bot"
$Shortcut.Save()
Write-Output "Acceso directo creado en el escritorio"
