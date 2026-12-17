# AGENTS.md — Exile Forge PoE 2 Build Planner

## 1. Обзор проекта
- **Название:** Exile Forge — Планировщик билдов Path of Exile 2 (`v3.0`)
- **Локальная папка:** `C:\Users\Игорь\.gemini\antigravity\scratch\poe2-build-planner`
- **GitHub репозиторий:** `https://github.com/tangeshl2m-debug/poe2-build-planner` (ветка `main`)
- **Живой сайт (GitHub Pages):** `https://tangeshl2m-debug.github.io/poe2-build-planner/`
- **Стек:** Чистый статический фронтенд (HTML + CSS + Vanilla JS на глобальном пространстве `window.POE2`, без сборщика), локальный Node-сервер `server.mjs`, Python-генератор маршрутов пассивного дерева в `tools/`.

## 2. Карта файлов
| Путь | Назначение |
| --- | --- |
| `index.html` | Разметка приложения, мета-теги без кэширования, подключение всех стилей и скриптов с версионированием `?v=...` |
| `server.mjs` | Минимальный HTTP-сервер для локальной проверки (`http://127.0.0.1:5173`) |
| `css/theme.css`, `layout.css`, `components.css` | Тема, сетка, карточки билдов, бейджи тиров (`.tier-badge--Splus`), контролы |
| `js/data/classes.js` | 10 классов PoE 2, их характеристики, стартовые узлы, SVG-гербы и Восхождения (Ascendancies) |
| `js/data/gems.js` | Активные умения, камни поддержки, умения Духа (Spirit) и координаты иконок в `assets/tree/skills.webp` |
| `js/data/jewels.js` | Самоцветы (Jewels), их модификаторы и радиус действия на древе |
| `js/data/poe2RealTree.js` | Сконвертированное реальное древо пассивных умений PoE 2 1.0 (узлы, связи, координаты, группы, иконки) |
| `js/data/realBuildPaths.js` | Предпросчитанные связные маршруты прокачки (`acts`, `cruel`, `endgame`), ветки Восхождения и `defaultJewels` |
| `js/data/treeI18n.js` | Переводы названий и описаний узлов древа (RU / EN) |
| `js/data/passiveTree.js` | Расчёт графа пассивок, кратчайших путей (BFS), обрезки оторванных узлов и статов/EHP/DPS |
| `js/data/builds.js` | Каталог 30 встроенных билдов (`POE2.BUILDS`) с ротациями, связками камней, вещами и гидратацией из `REAL_BUILD_PATHS` |
| `js/engine/shareCodec.js` | Кодирование/декодирование ссылок `#build=` и экспорт/импорт формата Path of Building 2 |
| `js/engine/state.js` | Хранилище `window.POE2.Store`, переключение классов/билдов/этапов, самоцветы, `localStorage` |
| `js/views/classBuildsView.js` | Вкладка «Классы и билды» (фильтры по классам и тегам, включая `'Авторский'`, карточки сборок) |
| `js/views/treeRenderer.js` | Отрисовка древа пассивок, зум/пан, стрелки маршрута, Восхождение, самоцветы, Наборы оружия I/II |
| `js/views/skillsView.js` | Вкладка «Скилы и связки» и калькулятор Духа |
| `js/views/gearGuideView.js` | Вкладка «Снаряжение и гайд» и настройка статов экипировки |
| `js/app.js` | Инициализация интерфейса, сайдбар, быстрый переключатель билдов (`◀`/`▶`), сравнение и модальные окна |
| `tools/tree_1_0.lua` | Исходный файл пассивного древа PoE 2 1.0 |
| `tools/parse_lua.py` | Парсер Lua-таблицы древа (использует относительный путь к `tools/tree_1_0.lua`) |
| `tools/convert_poe2_tree.py` | Генератор `js/data/poe2RealTree.js` и `js/data/realBuildPaths.js` по спецификациям `BUILD_SPECS` |
| `tools/verify_data.mjs` | Автопроверка целостности классов, узлов древа, этапов и камней в Node.js |

## 3. Порядок внесения изменений и деплоя
1. **Добавление/правка данных:**
   - Классы и Восхождения редактируются в `js/data/classes.js`.
   - Камни умений и иконки редактируются в `js/data/gems.js`.
   - Билды и гиды редактируются в `js/data/builds.js`.
2. **Обновление маршрутов древа пассивок:**
   - При изменении маршрутов обновите `BUILD_SPECS` в `tools/convert_poe2_tree.py`.
   - Запустите генерацию (желательно с `PYTHONDONTWRITEBYTECODE=1`):
     ```powershell
     $env:PYTHONDONTWRITEBYTECODE="1"; python tools\convert_poe2_tree.py
     ```
   - При смене только `realBuildPaths.js` или полной регенерации убедитесь, что пути всех этапов (`acts`, `cruel`, `endgame`) и ветки Восхождения (`ascAllocated`) валидны.
3. **Обязательная проверка перед коммитом:**
   ```powershell
   node tools\verify_data.mjs
   ```
   Ожидается: `Errors: 0` и код возврата `0`. При правках UI также желательно поднять `node server.mjs` и прогнать проверку в браузере (отсутствие ошибок в консоли и отрисовка нужного числа карточек).
4. **Критически важно для GitHub Pages — сброс кэша:**
   - GitHub Pages отдаёт статику с `Cache-Control: max-age=600`.
   - Перед каждым `git push` обязательно обновляйте query-параметр `?v=...` у всех `.css` и `.js` файлов в `index.html` и обновляйте видимую метку версии в `.brand-version` (`PoE 2 · v...`).
5. **Публикация в GitHub Pages:**
   ```powershell
   git add .
   git commit -m "Описание изменений"
   git push origin main
   ```
   После `push` проверьте готовность сборки:
   ```powershell
   gh api repos/tangeshl2m-debug/poe2-build-planner/pages/builds/latest
   ```
   Убедитесь, что `status` стал `"built"`, а живой URL отвечает `HTTP 200` с новой версией.
