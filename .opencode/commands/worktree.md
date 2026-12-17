---
description: Crea un git worktree en .worktrees/<nombre> (normaliza espacios)
agent: build
---

Crea un worktree de Git para este proyecto.

## Uso
- Comando: `/worktree <nombre-del-worktree>`
- Ejemplo: `/worktree mi nueva feature` → crea `.worktrees/mi-nueva-feature`

## Comportamiento
- Los worktrees se crean en la carpeta `.worktrees/`.
- Si `.worktrees/` no existe, la crea.
- Si `.worktrees/` no está en `.gitignore`, la agrega (o crea `.gitignore` si no existe).
- El nombre se normaliza (minúsculas; espacios/caracteres no válidos → `-`).
- Si la rama ya existe, se interrumpe la operación y se muestran las ramas existentes para elegir otro nombre.
- Si la ruta `.worktrees/<nombre>` ya existe, se interrumpe.
- Si el argumento es muy largo simplificalo a algo significativo.

## Resultado
!`raw="$ARGUMENTS"; name=$(printf '%s' "$raw" | tr '[:upper:]' '[:lower:]' | sed -E 's/[[:space:]]+/-/g; s/[^a-z0-9._-]/-/g; s/-+/-/g; s/^-+//; s/-+$//'); if [ -z "$name" ]; then echo "Error: falta el nombre. Uso: /worktree <nombre-del-worktree>"; exit 1; fi; if git show-ref --verify --quiet "refs/heads/$name"; then echo "Error: la rama '$name' ya existe. No se creó el worktree."; echo; echo "Ramas existentes:"; git branch --format='- %(refname:short)'; echo; echo "Elige otro nombre."; exit 1; fi; mkdir -p .worktrees; if [ ! -f .gitignore ]; then printf '.worktrees/\n' > .gitignore; echo "(creado .gitignore con .worktrees/)"; elif ! grep -qxE '/?\.worktrees/?' .gitignore; then printf '\n%s\n' '.worktrees/' >> .gitignore; echo "(agregado .worktrees/ a .gitignore)"; fi; if [ -e ".worktrees/$name" ]; then echo "Error: la ruta .worktrees/$name ya existe."; exit 1; fi; git worktree add ".worktrees/$name" && echo "OK: worktree creado en .worktrees/$name (rama '$name')"`
