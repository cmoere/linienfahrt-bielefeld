Unicode true
!include "MUI2.nsh"
!include "x64.nsh"
!include "WinVer.nsh"
!include "FileFunc.nsh"
!define V "1.10.0"
!define N "Linienfahrt Bielefeld"
!define K "Software\Microsoft\Windows\CurrentVersion\Uninstall\LinienfahrtBielefeld"
Name "${N}"
OutFile "..\dist\Linienfahrt Bielefeld Setup.exe"
InstallDir "$LOCALAPPDATA\Programs\${N}"
InstallDirRegKey HKCU "Software\LinienfahrtBielefeld" "Ordner"
RequestExecutionLevel user
SetCompressor /SOLID lzma
SetCompressorDictSize 64
BrandingText "${N} ${V}"
VIProductVersion "${V}.0"
VIAddVersionKey /LANG=1031 "ProductName" "${N}"
VIAddVersionKey /LANG=1031 "FileDescription" "${N} Setup"
VIAddVersionKey /LANG=1031 "FileVersion" "${V}"
VIAddVersionKey /LANG=1031 "LegalCopyright" "© 2026 Corbin Mörchen"
!define MUI_ICON "icon.ico"
!define MUI_UNICON "icon.ico"
!define MUI_ABORTWARNING
!define MUI_WELCOMEPAGE_TITLE "${N} installieren"
!define MUI_WELCOMEPAGE_TEXT "Der Fahrsimulator für die Stadtbahnlinie 1 in Bielefeld.$\r$\n$\r$\nDas Spiel wird nur für dich installiert, Administratorrechte sind nicht nötig."
!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_DIRECTORY
!insertmacro MUI_PAGE_INSTFILES
!define MUI_FINISHPAGE_RUN "$INSTDIR\${N}.exe"
!define MUI_FINISHPAGE_RUN_TEXT "Spiel jetzt starten"
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "German"
Function .onInit
  ${IfNot} ${RunningX64}
    MessageBox MB_ICONSTOP "Das Spiel braucht ein 64-Bit-Windows."
    Abort
  ${EndIf}
  ${IfNot} ${AtLeastWin10}
    MessageBox MB_ICONSTOP "Das Spiel braucht Windows 10 oder Windows 11."
    Abort
  ${EndIf}
FunctionEnd
Section
  ; Warten, bis ein noch laufendes Spiel beendet ist (nach einem Update aus dem Spiel heraus)
  StrCpy $1 0
warten:
  IfFileExists "$INSTDIR\${N}.exe" 0 frei
  ClearErrors
  FileOpen $0 "$INSTDIR\${N}.exe" a
  IfErrors 0 zu
  IntOp $1 $1 + 1
  IntCmp $1 60 belegt 0 belegt
  Sleep 500
  Goto warten
belegt:
  IfSilent +2 0
  MessageBox MB_RETRYCANCEL|MB_ICONEXCLAMATION "Linienfahrt Bielefeld läuft noch. Beende das Spiel und versuch es noch einmal." IDRETRY nochmal
  SetErrorLevel 2
  Quit
nochmal:
  StrCpy $1 50
  Goto warten
zu:
  FileClose $0
frei:
  SetOutPath "$INSTDIR"
  File /r "..\dist\win-unpacked\*.*"
  WriteUninstaller "$INSTDIR\Deinstallieren.exe"
  CreateShortcut "$DESKTOP\${N}.lnk" "$INSTDIR\${N}.exe"
  CreateShortcut "$SMPROGRAMS\${N}.lnk" "$INSTDIR\${N}.exe"
  WriteRegStr HKCU "Software\LinienfahrtBielefeld" "Ordner" "$INSTDIR"
  WriteRegStr HKCU "${K}" "DisplayName" "${N}"
  WriteRegStr HKCU "${K}" "DisplayVersion" "${V}"
  WriteRegStr HKCU "${K}" "Publisher" "Corbin Mörchen"
  WriteRegStr HKCU "${K}" "DisplayIcon" "$INSTDIR\${N}.exe"
  WriteRegStr HKCU "${K}" "UninstallString" '"$INSTDIR\Deinstallieren.exe"'
  WriteRegDWORD HKCU "${K}" "NoModify" 1
  WriteRegDWORD HKCU "${K}" "NoRepair" 1
  WriteRegDWORD HKCU "${K}" "EstimatedSize" 280000
  ${GetParameters} $2
  ClearErrors
  ${GetOptions} $2 "/neustart" $3
  IfErrors ende 0
  Exec '"$INSTDIR\${N}.exe"'
ende:
SectionEnd
Section "Uninstall"
  Delete "$DESKTOP\${N}.lnk"
  Delete "$SMPROGRAMS\${N}.lnk"
  RMDir /r "$INSTDIR\locales"
  RMDir /r "$INSTDIR\resources"
  Delete "$INSTDIR\*.dll"
  Delete "$INSTDIR\*.pak"
  Delete "$INSTDIR\*.bin"
  Delete "$INSTDIR\*.dat"
  Delete "$INSTDIR\*.json"
  Delete "$INSTDIR\LICENSE.electron.txt"
  Delete "$INSTDIR\LICENSES.chromium.html"
  Delete "$INSTDIR\${N}.exe"
  Delete "$INSTDIR\Deinstallieren.exe"
  RMDir "$INSTDIR"
  DeleteRegKey HKCU "${K}"
  DeleteRegKey HKCU "Software\LinienfahrtBielefeld"
SectionEnd
