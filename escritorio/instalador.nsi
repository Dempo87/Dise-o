; Instalador de Windows (por usuario, sin permisos de administrador).
; Se genera con: npm run windows
Unicode true
!include MUI2.nsh
Name "Camalápiz"
OutFile "..\dist\escritorio\Camalapiz-Instalador-1.1.1.exe"
InstallDir "$LOCALAPPDATA\Programs\Camalapiz"
RequestExecutionLevel user
SetCompressor /SOLID lzma
!define MUI_ICON "icono.ico"
!define MUI_UNICON "icono.ico"
!define MUI_FINISHPAGE_RUN "$INSTDIR\Camalapiz.exe"
!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "Spanish"
!define REG "Software\Microsoft\Windows\CurrentVersion\Uninstall\Camalapiz"
Section
  SetOutPath "$INSTDIR"
  File /r "..\dist\escritorio\win-unpacked\*"
  WriteUninstaller "$INSTDIR\Desinstalar.exe"
  CreateShortcut "$DESKTOP\Camalápiz.lnk" "$INSTDIR\Camalapiz.exe"
  CreateShortcut "$SMPROGRAMS\Camalápiz.lnk" "$INSTDIR\Camalapiz.exe"
  WriteRegStr HKCU "${REG}" "DisplayName" "Camalápiz"
  WriteRegStr HKCU "${REG}" "DisplayVersion" "1.1.1"
  WriteRegStr HKCU "${REG}" "Publisher" "Dempo Studio87"
  WriteRegStr HKCU "${REG}" "DisplayIcon" "$INSTDIR\Camalapiz.exe"
  WriteRegStr HKCU "${REG}" "UninstallString" '"$INSTDIR\Desinstalar.exe"'
SectionEnd
Section "Uninstall"
  ; Los dibujos guardados no se tocan. Solo se borra la carpeta del programa.
  Delete "$DESKTOP\Camalápiz.lnk"
  Delete "$SMPROGRAMS\Camalápiz.lnk"
  DeleteRegKey HKCU "${REG}"
  DeleteRegValue HKCU "Software\Microsoft\Windows\CurrentVersion\Run" "com.dempostudio87.camalapiz"
  RMDir /r "$INSTDIR\resources"
  RMDir /r "$INSTDIR\locales"
  Delete "$INSTDIR\*.*"
  RMDir "$INSTDIR"
SectionEnd
