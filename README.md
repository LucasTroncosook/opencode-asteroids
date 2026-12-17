# Asteroids

Clon del clásico arcade **Asteroids** implementado en canvas HTML5 puro, sin dependencias ni bundler.

## Descripción

Nave espacial en un campo de asteroides con envolvimiento de bordes (el espacio es toroidal). Destruye asteroides para sumar puntos: los grandes se parten en medianos, los medianos en pequeños. Al destruir asteroides pueden aparecer power-ups que otorgan ventajas temporales.

## Tecnologías

- **HTML5 Canvas** — renderizado 2D
- **JavaScript (ES6+)** — lógica del juego en un solo archivo `game.js`
- Sin frameworks, sin bundler, sin dependencias

## Cómo correr

Abre `index.html` directamente en el navegador (doble clic), o usa un servidor local:

```bash
npx serve .
```

Luego visita `http://localhost:3000`.

## Controles

| Tecla     | Acción      |
| --------- | ----------- |
| `←` `→`   | Rotar nave  |
| `↑`       | Propulsar   |
| `Espacio` | Disparar    |
| `C`       | Cambiar skin |

## Puntuación

| Asteroide | Puntos |
| --------- | ------ |
| Grande    | 20     |
| Mediano   | 50     |
| Pequeño   | 100    |
| Estrella fugaz | 150 |

## Power-ups

| Power-up       | Efecto | Duración |
| -------------- | ------ | -------- |
| Velocidad      | Duplica el empuje de la nave (te mueves el doble de rápido) | 5 s |
| Escudo         | Absorbe un impacto (bloquea la colisión con un asteroide) | 6 s |
| Triple disparo | Dispara 3 balas en abanico estrecho por cada disparo | 5 s |

- Aparecen de forma aleatoria (~15% de probabilidad) al destruir un asteroide (tipo elegido al azar: velocidad, escudo o triple).
- Se recogen al tocarlos con la nave.
- Si recoges otro del mismo tipo mientras está activo, el tiempo se reinicia.
- Los efectos se pierden al morir o al pasar de nivel (según corresponda).
- El HUD muestra barras de tiempo para los power-ups activos.

## Skins

- Puedes cambiar la apariencia de la nave con la tecla `C`.
- Skins disponibles: **Clásica**, **Neón**, **Fénix**, **Lima**, **Morada**.
- **Morada**: nave de color morado, el doble de grande (hitbox/visual acorde) y otorga el doble de puntos al destruir amenazas.
- Las demás skins son solo visuales (no afectan hitbox, velocidad, colisiones ni puntuación).
- La skin seleccionada se guarda en `localStorage` (`asteroids_skin`) y se mantiene al recargar la página.

## Características

- 3 vidas con invencibilidad temporal al reaparecer (parpadeo)
- Asteroides se parten en fragmentos más pequeños al ser destruidos
- Estrella fugaz especial: cruza la pantalla más rápido que los asteroides normales y desaparece sola tras unos segundos (si la destruyes, da puntos bonus)
- Partículas de explosión al destruir asteroides
- Power-ups con indicadores en el HUD
