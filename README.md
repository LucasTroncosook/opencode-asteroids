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

| Tecla     | Acción     |
| --------- | ---------- |
| `←` `→`   | Rotar nave |
| `↑`       | Propulsar  |
| `Espacio` | Disparar   |

## Puntuación

| Asteroide | Puntos |
| --------- | ------ |
| Grande    | 20     |
| Mediano   | 50     |
| Pequeño   | 100    |
| Estrella fugaz | 150 |

## Power-ups

| Power-up  | Efecto | Duración |
| --------- | ------ | -------- |
| Velocidad | Duplica el empuje de la nave (te mueves el doble de rápido) | 5 s |

- Aparecen de forma aleatoria (~15% de probabilidad) al destruir un asteroide.
- Se recogen al tocarlos con la nave.
- Si recoges otro mientras está activo, el tiempo se reinicia a 5 s.
- El efecto se pierde al morir o al pasar de nivel.
- El HUD muestra una barra de tiempo con los segundos restantes.

## Características

- 3 vidas con invencibilidad temporal al reaparecer (parpadeo)
- Asteroides se parten en fragmentos más pequeños al ser destruidos
- Estrella fugaz especial: cruza la pantalla más rápido que los asteroides normales y desaparece sola tras unos segundos (si la destruyes, da puntos bonus)
- Partículas de explosión al destruir asteroides
- Power-up de velocidad con barra de tiempo en el HUD
