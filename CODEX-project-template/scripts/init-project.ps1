param(
    [Parameter(Mandatory=$true)]
    [string]$ProjectName
)

New-Item -ItemType Directory -Path $ProjectName | Out-Null
Copy-Item -Path * -Destination $ProjectName -Recurse -Force

Copy-Item "$ProjectName/docs/SYSTEM_CONTEXT.template.md" "$ProjectName/project/SYSTEM_CONTEXT.md" -Force
Copy-Item "$ProjectName/docs/TASKS.template.md" "$ProjectName/project/TASKS.md" -Force

Write-Host "Project created: $ProjectName"
Write-Host "Next steps:"
Write-Host "1. Edit project/SYSTEM_CONTEXT.md"
Write-Host "2. Edit project/TASKS.md"
Write-Host "3. Open Codex and use docs/PROMPTS.md"