AVAKHANEH — Stage 13 packaging bug fix

Issue: The old ZIP check matched .env.example as though it were the secret .env.
Fix: Compare every ZIP entry with the existing exclusion policy and permit only the generated root .env.example template.

Installation (VS Code PowerShell from project root):

    cd D:\projects\avakhane-stage-01
    Copy-Item .\scripts\package-final.ps1 .\package-final.before-fix.ps1
    Expand-Archive -Path .\Avakhaneh_Stage13_Packaging_Fix.zip -DestinationPath . -Force
    .\scripts\package-final.ps1

Do not publish a ZIP until the script completes with SUCCESS and you have inspected the archive.
Keep .env and delivery/backup private. The backup copy is saved in the project root and is not included in the allowlisted public archive.
