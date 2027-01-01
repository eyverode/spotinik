; Spotinik installer for Windows (Inno Setup 6), built by .github/workflows/release.yml:
; ISCC /DAppVersion=1.0.0 /DSourceDir=<folder with Spotinik.exe> /DOutputDir=<output> Spotinik.iss

#ifndef AppVersion
  #define AppVersion "0.0.0"
#endif
#ifndef SourceDir
  #define SourceDir "..\dist-windows\Spotinik"
#endif
#ifndef OutputDir
  #define OutputDir "..\dist-windows"
#endif

[Setup]
AppId={{927AA7A8-06C4-4395-B8BC-6B93D5CA8145}
AppName=Spotinik
AppVersion={#AppVersion}
AppVerName=Spotinik {#AppVersion}
AppPublisher=eyverode
AppPublisherURL=https://eyver.top/spotinik/
DefaultDirName={autopf}\Spotinik
DefaultGroupName=Spotinik
DisableProgramGroupPage=yes
; For the current user only: no administrator rights asked.
PrivilegesRequired=lowest
PrivilegesRequiredOverridesAllowed=dialog
ArchitecturesAllowed=x64compatible
ArchitecturesInstallIn64BitMode=x64compatible
SetupIconFile=..\assets\Spotinik.ico
UninstallDisplayIcon={app}\Spotinik.exe
UninstallDisplayName=Spotinik
OutputDir={#OutputDir}
OutputBaseFilename=spotinik-setup
Compression=lzma2/max
SolidCompression=yes
WizardStyle=modern
CloseApplications=yes
RestartApplications=no

[Languages]
Name: "english"; MessagesFile: "compiler:Default.isl"
Name: "spanish"; MessagesFile: "compiler:Languages\Spanish.isl"

[Tasks]
Name: "desktopicon"; Description: "{cm:CreateDesktopIcon}"; GroupDescription: "{cm:AdditionalIcons}"

[Files]
Source: "{#SourceDir}\*"; DestDir: "{app}"; Flags: ignoreversion recursesubdirs

[Icons]
Name: "{autoprograms}\Spotinik"; Filename: "{app}\Spotinik.exe"
Name: "{autodesktop}\Spotinik"; Filename: "{app}\Spotinik.exe"; Tasks: desktopicon

[Run]
Filename: "{app}\Spotinik.exe"; Description: "{cm:LaunchProgram,Spotinik}"; Flags: nowait postinstall skipifsilent
