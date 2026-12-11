#!/bin/sh
# Builds dist/app.css with the Tailwind standalone binary (no Node). Add --watch while editing.
# The binary is shared by all templates and lives in the repo's bin/ folder.
cd "$(dirname "$0")" && ../../bin/tailwindcss -i src/app.css -o dist/app.css --minify "$@"
