# ResourceHub Web UI Kit
Чистая библиотека интерфейса для веб-проектов. Без каталога, примеров товаров, чужих логотипов, CDN, npm и сборки.

## Подключение
Подключить по порядку `assets/tokens.css`, `assets/components.css` и `assets/ui.js` (defer).

Компоненты: `.btn`, `.btn.primary`, `.input`, `.select`, `.panel`, `.chip`, `.empty`, `.resource-grid`, `.resource`, `.nav-button`, `.toolbar`, `.status`.

SVG-иконки: `ResourceUI.icon(name)` возвращает DOM-элемент. `ResourceUI.hydrate()` обрабатывает атрибуты `data-icon`. `ResourceUI.setTheme('light'|'dark')` меняет тему.

Стили регулируются через CSS-переменные. Библиотека не содержит бизнес-логики каталога. Название ResourceHub и визуальная тема предварительно выбраны для проекта.
