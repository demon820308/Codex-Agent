@echo off
if "%1"=="" (
  echo Usage: init-project.bat PROJECT_NAME
  exit /b 1
)

set PROJECT_NAME=%1

mkdir %PROJECT_NAME%
xcopy . %PROJECT_NAME% /E /I /Y >nul

copy %PROJECT_NAME%\docs\SYSTEM_CONTEXT.template.md %PROJECT_NAME%\project\SYSTEM_CONTEXT.md >nul
copy %PROJECT_NAME%\docs\TASKS.template.md %PROJECT_NAME%\project\TASKS.md >nul

echo Project created: %PROJECT_NAME%
echo Next:
echo 1. Edit project\SYSTEM_CONTEXT.md
echo 2. Edit project\TASKS.md
echo 3. Open Codex and use docs\PROMPTS.md