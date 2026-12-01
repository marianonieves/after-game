# Premios After
a multiple game for party games 

## Métricas

`analytics/metrics.js` expone el singleton `window.AfterGameMetrics`.
El juego llama métodos de dominio y la librería arma eventos v1 para el
transporte configurado. Sin transporte los eventos se descartan, sin red ni
almacenamiento. El ID de sesión dura lo mismo que la página. Los IDs de las
variantes se definen junto a cada minijuego y se mantienen al cambiar el copy.

| Eventos | Datos |
| --- | --- |
| `game_opened` | Si el dispositivo puede jugar |
| `round_started` | Total de pruebas e indicador de reintento |
| `round_completed`, `round_failed`, `round_abandoned` | Pruebas superadas y duración |
| `minigame_started` | Variante, posición y límite de tiempo |
| `minigame_completed`, `minigame_failed`, `minigame_timeout`, `minigame_abandoned` | Variante, posición y duración |
| `coin_earned` | Moneda ganada y saldo |
| `redemption_started` | Costo del canje |
| `redemption_completed`, `redemption_failed`, `redemption_superseded`, `receipt_shown` | Estado del flujo, sin datos del comprobante |

El abandono depende del evento `pagehide` del navegador. Un cierre forzado
puede dejar una ronda sin evento terminal.

### Activar GameAnalytics

1. Cargá una versión fijada del SDK JavaScript oficial antes del script
   principal de `index.html`, después de cargar ambos scripts de `analytics/`.
2. Configurá el build e inicializá el SDK con las claves del juego antes de
   registrar el transporte. Pasale al adaptador el objeto del SDK inicializado.

```js
const sdk = gameanalytics.GameAnalytics;
sdk.configureBuild('1.0.0');
sdk.initialize(GAME_KEY, SECRET_KEY);
AfterGameMetrics.setTransport(createAfterGameGameAnalyticsTransport(sdk));
```

El adaptador emite Design Events con IDs `after_game:<evento>[:<variante>]`.
Adjunta la duración en milisegundos cuando existe. Para los demás eventos
adjunta la cantidad de monedas cuando corresponde. Los demás campos se
conservan en el contrato de la librería para un transporte propio.

### DDL

`analytics/schema.sql` define la tabla PostgreSQL para el contrato completo.
Aplicalo en la base de métricas si se habilita un colector propio y configurá
un transporte que envíe el objeto de evento al colector. El esquema permite
deduplicar reintentos de ingestión por `event_id`. GameAnalytics usa su propio
almacenamiento y no requiere ejecutar este SQL.
