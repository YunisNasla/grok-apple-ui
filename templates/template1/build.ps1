# Builds dist/app.css with the Tailwind standalone binary (no Node). Add --watch while editing.
# The binary is shared by all templates and lives in the repo's bin\ folder.
Set-Location $PSScriptRoot
& ..\..\bin\tailwindcss.exe -i src/app.css -o dist/app.css --minify @args
