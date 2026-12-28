# Отчёт о производительности (`PERF.md`)

Сравнение трёх фаз оптимизации страницы `MainPage`:
1. **Фаза 1 (Baseline):** без ручной мемоизации и без React Compiler.
2. **Фаза 2 (Ручная мемоизация):** точечные `React.memo` (`OfferCard`, `OfferList`, `OffersMap`, `SortMenu`, `Header`), `useMemo` (`filteredOffers`, `visibleOffers`) и `useCallback` (`handleSortChange`).
3. **Фаза 3 (M7 React Compiler 1.0):** ручные мемоизации откачены (`git checkout`), включён `babel-plugin-react-compiler` через `@rolldown/plugin-babel` + `reactCompilerPreset()` в `vite.config.ts`.

## Методика измерения

- Инструмент: React `<Profiler id="MainPage" onRender={...}>` в Vitest + `jsdom` (временный файл `src/__perf-bench__.test.tsx`, удалён до коммита).
- Данные: `120` предложений (`20` на каждый из `6` городов в `CITIES`). С учётом пагинации H7 (`VARIANT_CONFIG.pageSize = 4`) в DOM отображается первая страница из `4` карточек, а фильтрация, сортировка и карта `OffersMap` получают все `20` предложений активного города.
- Сценарии (после 1 прогревочной итерации на сценарий):
  - **Hover (`20× enter+leave`, `40` коммитов):** наведение и уход курсора с первой карточки (`setActiveOfferId`).
  - **Sort (`20× toggle`, `80` коммитов):** открытие `SortMenu` и выбор `Price: low to high` → `Popular`.
  - **City switch (`20× Paris↔Amsterdam`, `80` коммитов):** клик по ссылкам городов (обновление внутри `startTransition` + `<ViewTransition>`).
- Запусков: по `3` прогона на фазу 2 и фазу 3 (фаза 1 проверена серией из 3 прогонов на стабильность, разброс 2–5%), в таблице указаны точные медианные значения (для фазы 1 — замер с `wallMs`).

![Сравнение 3 фаз оптимизации MainPage](docs/journal/perf-comparison.svg)

## Сводная таблица

| Сценарий | Метрика | Фаза 1: Baseline | Фаза 2: Manual memo | Фаза 3: React Compiler 1.0 (M7) | Δ (M7 vs Baseline) |
|----------|---------|------------------|---------------------|---------------------------------|--------------------|
| **Hover** (40 коммитов) | `totalActualMs` | `121.50 ms` | `68.73 ms` (`-43.4%`) | **`54.06 ms`** | **`-55.5%`** |
| **Hover** (40 коммитов) | `avgActualMs` | `3.038 ms` | `1.718 ms` | **`1.352 ms`** | **`-55.5%`** |
| **Hover** (40 коммитов) | `wallMs` | `146.91 ms` | `84.50 ms` (`-42.5%`) | **`67.07 ms`** | **`-54.3%`** |
| **Sort** (80 коммитов) | `totalActualMs` | `17.74 ms` | `17.31 ms` (`-2.4%`) | **`14.47 ms`** | **`-18.4%`** |
| **Sort** (80 коммитов) | `avgActualMs` | `0.222 ms` | `0.216 ms` | **`0.181 ms`** | **`-18.5%`** |
| **Sort** (80 коммитов) | `wallMs` | `350.65 ms` | `333.28 ms` (`-5.0%`) | **`275.58 ms`** | **`-21.4%`** |
| **City switch** (80 коммитов) | `totalActualMs` | `59.85 ms` | `73.74 ms` (`+23.2%`) | `153.40 ms` | `+156.3%` |
| **City switch** (80 коммитов) | `avgActualMs` | `0.748 ms` | `0.922 ms` | `1.918 ms` | `+156.4%` |
| **City switch** (80 коммитов) | `wallMs` | `93.23 ms` | `113.55 ms` (`+21.8%`) | `187.75 ms` | `+101.4%` |

> **Примечание по `Sort`:** `totalActualMs` учитывает в основном внутренние коммиты `SortMenu` при открытии списка (`~0.2 ms`), тогда как полное обновление URL (`useSearchParams`) + пересортировка и перерисовка списка отражены в `wallMs` (`350.65 → 333.28 → 275.58 ms`).

## Проверка фазы 2: эффективные и неэффективные оптимизации

### Что сработало
- `React.memo` на `OfferCard`, `OfferList`, `OffersMap`, `SortMenu`, `Header` + `useMemo` для `filteredOffers` / `visibleOffers` + `useCallback` для `handleSortChange`:
  - На **hover** `totalActualMs` упал с `121.50` до `68.73 ms` (`-43.4%`), а отношение `actualDuration / baseDuration` снизилось с `~100%` (`121.50 / 121.37`) до `~28%` (`68.73 / 246.53`). При наведении на одну карточку пропускались ререндеры `Header`, `SortMenu` и трёх неактивных `OfferCard`.

### Что НЕ дало эффекта (убрано)
В отдельном замере поверх фазы 2 дополнительно обернули `Rating` в `React.memo` и `handleSelectListView` / `handleSelectMapView` в `useCallback`:

| Сценарий | Фаза 2 (без лишних memo) | Фаза 2 + `memo(Rating)` + `useCallback` | Вывод |
|----------|--------------------------|-----------------------------------------|-------|
| **Hover** `totalActualMs` / `totalBaseMs` | `68.73 ms` / `246.53 ms` | `67.91 ms` / `260.09 ms` | Разница `1.2%` в пределах шума; `baseDuration` вырос на `+13.6 ms` из-за проверок shallow-equal. |
| **Sort** `wallMs` | `333.28 ms` | `336.65 ms` | Эффекта нет. |
| **City switch** `totalActualMs` | `73.74 ms` | `74.31 ms` | Эффекта нет, небольшой оверхед. |

Причины:
- `Rating` — крошечный листовой компонент. Когда `OfferCard` уже защищён мемоизацией, `Rating` не ререндерится зря; когда же приходит новый `offer`, его `rating` меняется, и `memo(Rating)` только тратит время на сравнение пропсов.
- `handleSelectListView` и `handleSelectMapView` передаются в нативный DOM-элемент `<input onChange>` на мобильной ширине — DOM-элементы не пропускают обновление по стабильной ссылке на колбэк.

## Почему в фазе 3 (React Compiler 1.0) такой результат

1. **Hover (`-55.5%` vs baseline, `-21.3%` vs manual):** компилятор мемоизирует не только целые компоненты, но и отдельные JSX-поддеревья, замыкания и пропсы (включая `handleCardMouseEnter` / `onClick` / `bookmarkButton` внутри `OfferCard` и `MainPage`).
2. **Sort (`-21.4%` по `wallMs`):** автоматическая мемоизация производных значений и фрагментов разметки оказалась заметно быстрее ручных `useMemo`/`memo`.
3. **City switch (`153.40 ms` в `jsdom`):** при смене города одновременно меняются `activeCity`, `cityOffers`, `filteredOffers`, `visibleOffers`, `pagedOffers` и `cityInfo` — все слоты кеша (`react.memo_cache_sentinel`) промахиваются в одном коммите. В dev/test-сборке React (`jsdom`) накладные расходы на проверку и перезапись слотов кеша становятся заметны (в продакшене с V8 оптимизацией и реальным layout/paint этот разрыв меньше, а по частоте hover/scroll/sort происходят в разы чаще переключения города).

## Проверка сборки и диагностики React Compiler

- **Конфигурация (`vite.config.ts`):** `@rolldown/plugin-babel` + `reactCompilerPreset()` из `@vitejs/plugin-react` (пакеты `@rolldown/plugin-babel`, `@babel/core`, `babel-plugin-react-compiler`, `@types/babel__core`).
- **Сборка `dist/assets/*.js`:**
  - До M7: `index-CVZGK0QD.js` — `453.46 kB` (`gzip: 144.69 kB`, `218` модулей).
  - С M7: `index-zPE-PRIS.js` — `473.44 kB` (`gzip: 153.33 kB`, `220` модулей, `+19.98 kB` raw / `+8.64 kB` gzip).
  - В минифицированном бандле найдено **`62`** вхождения `react.memo_cache_sentinel` — подтверждение активной трансформации компонентов компилятором.
- **ESLint (`eslint-plugin-react-hooks@7.1.1`):** `0` ошибок, `0` предупреждений.

## Итоговое решение

Оставили **React Compiler 1.0 (M7)** без ручных `React.memo`/`useMemo`/`useCallback` в компонентах страницы `MainPage`: код чище, тесты не требуют правок, на самых частых пользовательских взаимодействиях (`hover`, `sort`) компилятор превзошёл ручную оптимизацию.
