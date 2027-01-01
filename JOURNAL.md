# Журнал разработки

**Студент:** Nikita Nikiforov
**Вариант:** 1 (delay=300, retries=1, prefix=sc-alpha, pageSize=4, recentCount=3)

Как заполнять: после каждого хука - одна запись. Пишите своими словами и конкретно. Не «были проблемы с эффектом», а «при клике с `/offer/7c1a...` на `/offer/9f2b...` на 1-2 секунды показывался заголовок первого предложения, потому что ответ на первый запрос пришёл позже второго». Скриншоты кладите в `docs/journal/`.

---

## H0 Обновление стека

**PR:** https://github.com/NixNi/six-cities-hooks-course-homework-itmo-autumn-2026/pull/1

**Версии до и после:** Проект создан с нуля на актуальном стеке:
- Node.js: `v24.8.0`
- `react` / `react-dom`: `19.3.1`
- `vite`: `8.4.1`, `@vitejs/plugin-react`: `6.3.1`
- `typescript`: `@typescript/typescript6@6.0.2` (совместимость для `typescript-eslint`) + `typescript7`: `typescript@7.0.2` (для `npm run typecheck`)
- `eslint`: `10.16.0`, `eslint-config-htmlacademy`: `11.0.0`, `eslint-plugin-react-hooks`: `7.1.1`
- `vitest`: `5.1.2`, `@vitest/coverage-v8`: `5.1.2`, `@testing-library/react`: `16.3.3`, `@testing-library/user-event`: `14.6.14`, `@testing-library/jest-dom`: `8.0.0`, `jsdom`: `31.0.1`

**Ломающие изменения и как решил:**
1. **TypeScript 7 и `typescript-eslint`:** `typescript-eslint` не поддерживает API TypeScript 7 напрямую, поэтому в `devDependencies` поставлены два пакета: `typescript` через `npm:@typescript/typescript6@^6.0.2` для линтера/редактора и `typescript7` через `npm:typescript@^7.0.2` для скрипта `npm run typecheck` (`node node_modules/typescript7/bin/tsc -p .`).
2. **Единый `tsconfig.json`:** вместо пустого solution-style `tsconfig.json` с `files: []` использован единый конфиг с `"include": ["src", "vite.config.ts"]`, чтобы `tsc -p .` действительно проверял файлы приложения (проверено через `--listFiles`).
3. **Пути к изображениям в CSS:** в перенесённом из вёрстки `src/styles/main.css` относительные ссылки `url("../img/...")` для `stars-empty.svg`, `stars-full.svg` и `map.svg` заменены на `url("/img/...")`, чтобы Vite корректно брал их из `public/img/`.
4. **Конфликт `check-file/filename-naming-convention`:** пресет `eslint-config-htmlacademy/react-typescript` (11.0.0) по умолчанию требует `PASCAL_CASE` для `.tsx`, что противоречит критериям Б21/Б22 (`offer-card.tsx` в kebab-case) и точке входа Vite `src/main.tsx`. В `eslint.config.js` правило настроено на `KEBAB_CASE` для всех `'**/*.{js,ts,jsx,tsx}'`.

**Что нашёл новый линтер и почему это были ошибки:**
- `check-file/filename-naming-convention`: ругался на `src/main.tsx` и `src/components/app/app.tsx` из-за правила `PASCAL_CASE` в пресете — исправлено настройкой правила под `KEBAB_CASE` в соответствии с критериями проекта Б21/Б22.
- `@stylistic/object-curly-spacing`: в `eslint.config.js`, `vite.config.ts` и `src/main.tsx` требовалось отсутствие пробелов внутри фигурных скобок (`{StrictMode}` вместо `{ StrictMode }`) по единому кодстайлу академии.
- `@stylistic/comma-dangle`: отсутствовала висячая запятая в многострочном вызове `render(...)` в `src/main.tsx`.

---

## H1 `useDebouncedValue`, `useDebouncedCallback`

**PR:** https://github.com/NixNi/six-cities-hooks-course-homework-itmo-autumn-2026/pull/4

**Что сделал:** Реализованы хуки `useDebouncedValue<T>` и `useDebouncedCallback<TArgs>` (с методами `cancel()` и `flush()`) и подключён поиск по названию на главной странице с задержкой варианта 1 (`delay = 300` мс): фильтрация срабатывает через 300 мс после последнего ввода, по `Enter` вызывается `flush()`, по кнопке очистки — `cancel()`.

**Какой баг поймал (или какую ошибку сделал сначала):** В первой реализации `useDebouncedCallback` колбэк `fn` попадал напрямую в замыкание `useMemo(..., [fn, delay])`. Если компонент перерисовывался с новой функцией `fn` во время ожидания таймера, запланированный `setTimeout` продолжал ссылаться на устаревшую версию `fn` (или пересоздавал обёртку).

**Как заметил:** Написал тест в `use-debounced-callback.test.ts`, который планирует вызов `firstCallback`, через 150 мс вызывает `rerender({fn: secondCallback})` и докручивает оставшиеся 150 мс — сработал `firstCallback` вместо `secondCallback`.

**Красный тест:** https://github.com/NixNi/six-cities-hooks-course-homework-itmo-autumn-2026/commit/acf1dcefc5ac53ffc3f09ac7a028312f29d7b6a6

**Как починил и почему именно так:** Перенёс `fn` в `fnRef` (с обновлением в `useEffect`, чтобы не нарушать правило `react-hooks/refs`), а `useMemo` оставил с зависимостью только от `[delay]`. И таймер, и `flush()` вызывают `fnRef.current(...args)`. Коммит: https://github.com/NixNi/six-cities-hooks-course-homework-itmo-autumn-2026/commit/4e77275016091ff7560ada2bf4e2df9edff15969

**Что проверяют тесты (кроме обычного сценария):** Фейковые таймеры: отсутствие срабатывания до `300` мс, перезапуск таймера при частом вводе, `cancel()`, `flush()` (в том числе вхолостую), очистка при размонтировании, подмена `fn` во время ожидания и интеграционные тесты поля поиска на `MainPage`.

---

## H2 `useOfferLoader`

**PR:** https://github.com/NixNi/six-cities-hooks-course-homework-itmo-autumn-2026/pull/8

**Что сделал:**
Реализовал хук `useOfferLoader(offerId, retryDelayMs?)`, загружающий предложение, соседние предложения (первые 3) и отзывы на странице `/offer/:id` через асинхронные thunk-и Redux с отменой устаревших запросов, обработкой `404 → not-found`, ограниченным автоповтором (`retries = 1` для варианта 1) и ручной кнопкой `retry()`.

**Какой баг поймал (или какую ошибку сделал сначала):**
В первой реализации эффект не возвращал cleanup-функцию: не вызывал `promise.abort()` у активных thunk-ов, не проверял отмену перед записью результата и не делал автоповтор при сетевых/таймаут/5xx ошибках. При быстром переходе `offer-1 → offer-2` более медленный ответ от `offer-1` мог перезаписать данные `offer-2`, а размонтирование оставляло запросы и ошибки в фоне.

**Как заметил:**
Написал тесты с управляемым axios-адаптером (`createDeferredAdapter`), проверяющие `signal.aborted`, порядок ответов (первый отвечает после второго), автоповтор на 503 и `ECONNABORTED`, и отмену таймера повтора при размонтировании.

**Красный тест:** https://github.com/NixNi/six-cities-hooks-course-homework-itmo-autumn-2026/commit/6318252d19af2fd8ba63691927c8ba0d7c0eb415

**Как починил и почему именно так:** https://github.com/NixNi/six-cities-hooks-course-homework-itmo-autumn-2026/commit/804bc63991d461e6c323b48ced52b5dc18461675 — добавил флаг отмены через замыкание `isCancelled()`, трекинг активных thunk-промисов с вызовом `promise.abort()` в cleanup, очистку `retryTimerId` через `window.clearTimeout`, тихое игнорирование отменённых ошибок (`isAbortError`) и автоповтор только для `kind === 'retryable'` до `VARIANT_CONFIG.maxRetries`. `404` сразу переводит хук в `not-found` без повторов.

**Что проверяют тесты (кроме обычного сценария):**
- `404 → not-found` сразу без автоповтора и `undefined` `offerId → idle`.
- Гонка запросов (`offer-1` отвечает после `offer-2`): первый запрос отменяется, на экране остаётся `offer-2`.
- Отмена активного запроса при размонтировании без перехода в `error`.
- Автоповтор на `503` (успех на повторе) и на таймаут `ECONNABORTED` (остановка после `maxRetries = 1`, затем успешный ручной `retry()`).
- Отмена запланированного таймера автоповтора при размонтировании во время паузы.

---

## H3 `useOutsideClick`, `useKeydown`

**PR:** https://github.com/NixNi/six-cities-hooks-course-homework-itmo-autumn-2026/pull/6

**Что сделал:**
Реализовал хуки `useOutsideClick(ref, handler, isActive)` и `useKeydown(key, handler, isActive)` для закрытия выпадающего меню сортировки `SortMenu` по клику вне списка и по нажатию `Escape`.

**Какой баг поймал (или какую ошибку сделал сначала):**
В первой реализации передал `handler` (и `key` в `useKeydown`) напрямую в массив зависимостей `useEffect`, подписывающегося на `document`. Если компонент-родитель при каждом рендере передаёт инлайн-колбэк (что для закрытия меню происходит постоянно), React при каждом рендере снимает слушатель с `document` и вешает новый заново.

**Как заметил:**
Написал тест, который ререндерит хуки с новой инлайн-функцией `handler` и считает вызовы `vi.spyOn(document, 'addEventListener')` / `removeEventListener` — при первом варианте число подписок росло пропорционально количеству рендеров вместо 1.

**Красный тест:** https://github.com/NixNi/six-cities-hooks-course-homework-itmo-autumn-2026/commit/105b961e7e95a3fc56be01198d2d644334d72355

**Как починил и почему именно так:** https://github.com/NixNi/six-cities-hooks-course-homework-itmo-autumn-2026/commit/2e811518829b851ee260b19100ec15deb212f343 — вынес `handler` (и `key` в `useKeydown`) в `useRef`, обновляемый отдельным `useEffect`, а из зависимостей эффекта подписки на `document` оставил только `[ref, isActive]` (и `[isActive]` в `useKeydown`). В следующем PR (M1) это будет переведено на `useEffectEvent`.

**Что проверяют тесты (кроме обычного сценария):**
- Отсутствие подписки на `document` при `isActive === false` и снятие слушателей при размонтировании / переходе в `false`.
- Игнорирование кликов внутри целевого элемента (включая дочерние узлы) и срабатывание только при клике снаружи (для `mousedown`).
- Поддержку массива клавиш и игнорирование других клавиш в `useKeydown`.
- Отсутствие переподписки на `document` при смене ссылки на `handler` с вызовом именно новой версии колбэка.

---

## H4 `useUrlState`

**PR:** https://github.com/NixNi/six-cities-hooks-course-homework-itmo-autumn-2026/pull/6

**Что сделал:**
Реализовал типизированный хук `useUrlState<T>(name, defaultValue, parse, options?)`, синхронизирующий состояние (`sort` и `q` на `MainPage`) с query-параметрами URL поверх `useSearchParams` из `react-router`.

**Какой баг поймал (или какую ошибку сделал сначала):**
В первой версии `useUrlState` вызывал `setSearchParams(updater)` без опции `{replace}`. Из-за этого даже для частых обновлений вроде ввода в поиск или вызова с `{replace: true}` каждый символ добавлял новую запись в историю браузера, ломая кнопку «Назад».

**Как заметил:**
Написал интеграционный тест с `MemoryRouter` и кнопкой возврата (`navigate(-1)`), где после изменения параметра в режиме `replace: true` переход «назад» должен был вернуть на предыдущую страницу (`/start`), а не на предыдущее состояние того же search-параметра.

**Красный тест:** https://github.com/NixNi/six-cities-hooks-course-homework-itmo-autumn-2026/commit/9f4cde856d5358f9d157448216082c76d97b32f9

**Как починил и почему именно так:** https://github.com/NixNi/six-cities-hooks-course-homework-itmo-autumn-2026/commit/8016039b9152d4f131f10f1b305bc5c6a986509b — пробросил вычисленный флаг `{replace: callOptions?.replace ?? defaultReplace}` вторым аргументом `setSearchParams`. Теперь сортировка `sort` по умолчанию пушится в историю, а поисковая строка `q` обновляется с `{replace: true}`.

**Что проверяют тесты (кроме обычного сценария):**
- Безопасный парсинг невалидного значения из URL с откатом к `defaultValue`.
- Удаление query-параметра из URL при возврате к `defaultValue` или пустой строке с сохранением остальных параметров в URL.
- Разницу между режимом push (`replace: false`) и replace (`replace: true`) при навигации «Назад».

---

## H5 `useYandexMap`

**PR:** https://github.com/NixNi/six-cities-hooks-course-homework-itmo-autumn-2026/pull/5

**Что сделал:** Вынесен синглтон-загрузчик `loadYandexMaps` (скрипт Яндекс Карт JS API 3.0 грузится ровно один раз на всё приложение) и реализован хук `useYandexMap(containerRef, city, offers, activeOfferId)` для компонента `OffersMap` на главной странице и странице предложения. Координаты передаются в порядке `[longitude, latitude]`, инициализация карты, обновление центра при смене города и обновление маркеров разделены по отдельным эффектам.

**Какой баг поймал (или какую ошибку сделал сначала):** В первой версии в cleanup эффекта инициализации карты не вызывался `map.destroy()` и не ставился флаг `isCancelled` для асинхронного `loadYandexMaps`. Под `<React.StrictMode>` (монтирование → размонтирование → повторное монтирование) или при уходе со страницы до загрузки скрипта создавались лишние экземпляры карты и оставались неубранными.

**Как заметил:** Написал тест в `use-yandex-map.test.ts` на размонтирование до завершения загрузки скрипта и после инициализации карты — при раннем `unmount()` всё равно создавался `MockYMap`, а `mapDestroy` не вызывался.

**Красный тест:** https://github.com/NixNi/six-cities-hooks-course-homework-itmo-autumn-2026/commit/3faf649eca61dc782d2a1e6b5411b6fae4e07995

**Как починил и почему именно так:** Добавил флаг `isCancelled` в cleanup первого эффекта и явный вызов `mapRef.current?.destroy()` со сбросом ссылок на карту, API и маркеры. Коммит: https://github.com/NixNi/six-cities-hooks-course-homework-itmo-autumn-2026/commit/4940e4d24b8bd7268d6b7fc44943c02a12f74384

**Что проверяют тесты (кроме обычного сценария):** Отсутствие API-ключа (ошибка без вставки `<script>`), ошибка загрузки скрипта, однократная загрузка скрипта при двух одновременных монтированиях, порядок координат `[longitude, latitude]`, обновление города и `activeOfferId` без пересоздания карты, а также `destroy()` и отмена отложенной инициализации при размонтировании.

---

## H6 `usePersistentState`

**PR:** https://github.com/NixNi/six-cities-hooks-course-homework-itmo-autumn-2026/pull/4

**Что сделал:** Написан дженерик-хук `usePersistentState<T>(key, initialValue, validate)` с ленивой инициализацией из `localStorage`, типобезопасной проверкой через type guard `validate`, устойчивостью к ошибкам `localStorage`, методом `removeValue` и синхронизацией между вкладками по событию `storage`.

**Какой баг поймал (или какую ошибку сделал сначала):** В первой версии состояние `useState(() => readStorageValue(key, ...))` не отслеживало смену `key`: при переключении между предложениями (`sc-alpha-draft-offer-1` → `sc-alpha-draft-offer-2`) хук продолжал показывать черновик первого предложения, игнорируя данные нового ключа в `localStorage`.

**Как заметил:** В тесте с `rerender({storageKey: 'sc-alpha-draft-offer-2'})` после редактирования черновика для `offer-1` хук вернул данные `offer-1` вместо сохранённого черновика `offer-2`.

**Красный тест:** https://github.com/NixNi/six-cities-hooks-course-homework-itmo-autumn-2026/commit/63776ee0b967977ab8c7c2404574d7e6be8bd807

**Как починил и почему именно так:** Сохранил в состоянии пару `{key, value}` и при несовпадении `storedEntry.key !== key` вычисляю актуальное значение напрямую из `localStorage` в процессе рендера (без `setState` в эффекте, что запрещено правилом `react-hooks/set-state-in-effect`), а в `setValue` читаю базу для текущего `key`. Коммит: https://github.com/NixNi/six-cities-hooks-course-homework-itmo-autumn-2026/commit/9877d0d5bb48d6b0dd04f9a20e3df388f1cf1605

**Что проверяют тесты (кроме обычного сценария):** Восстановление из `localStorage`, битый JSON, невалидная схема данных, прямой и функциональный `setValue`, `removeValue`, ошибки `getItem`/`setItem`/`removeItem`, событие `storage` (свой/чужой ключ, `null`), изоляция при смене `key`.

---

## H7 `usePagedList`, `useScrollRestoration`

**PR:** https://github.com/NixNi/six-cities-hooks-course-homework-itmo-autumn-2026/pull/12

**Что сделал:**
Реализовал два хука для главной страницы: `usePagedList<T>(items, pageSize, resetKey)` с порционным показом по `VARIANT_CONFIG.pageSize` (`4`) и `IntersectionObserver` на элементе `.places__sentinel`, а также `useScrollRestoration(key, isReady, isActive)` с сохранением `window.scrollY` по ключу маршрута. Подключил оба хука в `MainPage`.

**Какой баг поймал (или какую ошибку сделал сначала):**
В первой реализации:
1. `usePagedList` не сбрасывал `pageCount` при смене `resetKey`, не кешировал число открытых страниц при размонтировании и не вызывал `observer.disconnect()` в cleanup.
2. `useScrollRestoration` восстанавливал `window.scrollY` через обычный `useEffect` без проверки `isReady` и `isActive`, а слушатель `scroll` не снимался при размонтировании.

**Как заметил:**
Написал красные тесты в `use-paged-list.test.ts` (смена `resetKey` vs изменение `items`, `disconnectMock` при размонтировании, восстановление кеша при повторном монтировании) и `use-scroll-restoration.test.ts` (отложенный вызов `window.scrollTo` до `isReady && isActive === true`). Все 3 новых теста упали.

**Красный тест:** https://github.com/NixNi/six-cities-hooks-course-homework-itmo-autumn-2026/commit/5be1701b023b7b2f6583f87cef006ee2dd9c8ab8

**Как починил и почему именно так:** https://github.com/NixNi/six-cities-hooks-course-homework-itmo-autumn-2026/commit/08a8394a554465878eb47b1f69ec18547b70f7d1 — добавил `pageCountCache` (`Map<string, number>`) и сброс `pageCount` на этапе рендера при изменении `resetKey` (без `setState` в эффекте), а также очистку `observer.disconnect()`. В `useScrollRestoration` перенёс восстановление в `useLayoutEffect` с гейтом `isReady && isActive` и добавил cleanup для пассивного слушателя `scroll`.

**Что проверяют тесты (кроме обычного сценария):**
- Первая страница длиной `VARIANT_CONFIG.pageSize` (`4`), игнор `isIntersecting: false`, подгрузка следующей порции при `isIntersecting: true`.
- Сброс `pageCount` при смене `resetKey`, сохранение `pageCount` при переключении `isFavorite` в `items`.
- Восстановление `pageCount` после размонтирования/повторного монтирования и вызов `IntersectionObserver.disconnect()`.
- Отложенное восстановление скролла строго после `isReady && isActive` и пассивная подписка с удалением слушателя.

---

## H8 `useReviewForm`

**PR:** https://github.com/NixNi/six-cities-hooks-course-homework-itmo-autumn-2026/pull/4

**Что сделал:** Вынесен чистый редьюсер `reviewFormReducer` с конечным автоматом состояний `editing → submitting → success | error` и реализован хук `useReviewForm(offerId)`, скомпонованный с `usePersistentState` (ключ `sc-alpha-draft-<offerId>`) и подключённый к компоненту `ReviewForm` на странице предложения.

**Какой баг поймал (или какую ошибку сделал сначала):** Проверка `if (state.status === 'submitting') return;` опиралась только на асинхронное обновление React state. При двух быстрых вызовах `submit()` подряд до следующего рендера `state.status` ещё оставался `'editing'`, и отправка уходила дважды.

**Как заметил:** Написал тест с отложенным промисом, где `result.current.submit()` вызывается два раза подряд внутри одного `act` — `submitMock` был вызван 2 раза вместо 1.

**Красный тест:** https://github.com/NixNi/six-cities-hooks-course-homework-itmo-autumn-2026/commit/4eac2d45fe83f3933dfa3b49041cb85e9957d3a8

**Как починил и почему именно так:** Добавил синхронную блокировку `isSubmittingRef` (устанавливается до `await`, сбрасывается в `finally`), которая мгновенно отсекает повторные вызовы до перерисовки компонента. Коммит: https://github.com/NixNi/six-cities-hooks-course-homework-itmo-autumn-2026/commit/13a7707e7034bab034c5cd9d356d41ecb0ccb8ad

**Что проверяют тесты (кроме обычного сценария):** Все допустимые и недопустимые переходы `reviewFormReducer` (как чистой функции), валидация оценки (1–5) и текста (50–300), сохранение и очистка черновика, сохранение данных при ошибке, защита от двойной отправки, а также UI-сценарии в `ReviewForm`.

---

## H9 `useOptimisticFavorite`

**PR:** https://github.com/NixNi/six-cities-hooks-course-homework-itmo-autumn-2026/pull/10

**Что сделал:**
Реализовал хук `useOptimisticFavorite(offerId, isFavorite)` для кнопки `FavoriteButton` (на карточках и на странице предложения) с оптимистичным переключением иконки, редиректом гостя на `/login`, откатом при ошибке сервера с показом тоста `ToastError`, обработкой `409` / `404` как совпадения состояния и сериализацией быстрых повторных кликов. Счётчик в шапке и список `/favorites` переведены на серверный эндпоинт `/favorite` через `favoritesSlice`.

**Какой баг поймал (или какую ошибку сделал сначала):**
В первой реализации каждый клик сразу отправлял отдельный запрос `POST /favorite/:id/:status` поверх текущего `displayedFavorite` из замыкания. При двух-трёх быстрых кликах подряд во время медленного ответа сервера уходили параллельные перекрывающиеся запросы, а второе нажатие опиралось на устаревшее значение, из-за чего итоговая иконка и состояние на сервере расходились.

**Как заметил:**
Написал тесты с управляемым axios-адаптером (`createFavDeferredAdapter`), который отслеживает максимум одновременных запросов (`getMaxConcurrent()`) и порядок их разрешения. При двойном клике `false → true → false` иконка оставалась `true`, а при тройном клике уходило `3` параллельных запроса вместо `1`.

**Красный тест:** https://github.com/NixNi/six-cities-hooks-course-homework-itmo-autumn-2026/commit/e45a15c705906992a3efb81d78902f07a30eb302

**Как починил и почему именно так:** https://github.com/NixNi/six-cities-hooks-course-homework-itmo-autumn-2026/commit/e4f17615c22565b255e14882d81d6e41bb2afb16 — добавил refs `inFlightRef`, `desiredRef` и `currentValueRef` (обновляемый в `useEffect` для соблюдения правила `refs` из `eslint-plugin-react-hooks` 7). Пока идёт один запрос, повторные клики обновляют только оптимистичное UI-состояние и `desiredRef`; после завершения цикл отправляет итоговое желаемое состояние, только если оно отличается от уже подтверждённого.

**Что проверяют тесты (кроме обычного сценария):**
- Неавторизованный пользователь: редирект на `/login` без отправки запроса.
- Мгновенное переключение иконки до ответа сервера и синхронизация Redux.
- Откат иконки и вывод ошибки в `favorites.toastError` при `500`.
- `409` при добавлении и `404` при удалении не откатывают иконку и не показывают ошибку.
- Быстрый двойной клик (`false → true → false`) и тройной клик (`false → true → false → true`): не более `1` одновременного запроса, отсутствие лишних запросов и совпадение итога с сервером.

---

## H10 `useRecentlyViewed`

**PR:** https://github.com/NixNi/six-cities-hooks-course-homework-itmo-autumn-2026/pull/14

**Что сделал:**
Реализовал хук `useRecentlyViewed(maxCount = VARIANT_CONFIG.recentCount)` через композицию с `usePersistentState` под ключом `sc-alpha-recent` (`3` последних просмотренных предложения, новые сверху, без дублей) и строгие type guards для проверки массива `OfferPreview[]`. Подключил запись просмотров в `OfferPage` и блок «Recently viewed» (`.recent` / `.recent__list`) на `MainPage`.

**Какой баг поймал (или какую ошибку сделал сначала):**
В первой реализации два экземпляра `useRecentlyViewed` в одной вкладке (например, скрытая в `<Activity>` `MainPage` и открытая `OfferPage`) не синхронизировались: браузерное событие `storage` срабатывает только в **других** вкладках. Позже интеграционный тест выявил ещё два нюанса: `usePersistentState` пропускал события `storage`, пока эффекты `MainPage` были сняты внутри `<Activity mode="hidden">`, а `recentItems` возвращался без усечения до `maxCount`, если в `localStorage` оказалось больше записей.

**Как заметил:**
Написал тест с двумя одновременными `renderHook(() => useRecentlyViewed())`: после `hookB.current.addRecent(first)` у `hookA` оставался пустой массив `[]`. Затем при проверке интеграции с `<Activity>` упали тесты в `app.test.tsx` (блок не появлялся после возврата с `/offer/:id`) и `main-page.test.tsx` (отрисовалось `4` карточки вместо `3`).

**Красный тест:** https://github.com/NixNi/six-cities-hooks-course-homework-itmo-autumn-2026/commit/81ae6af6188563bdd010f569383adfac228ddadd

**Как починил и почему именно так:** https://github.com/NixNi/six-cities-hooks-course-homework-itmo-autumn-2026/commit/3b5187a2142b21f2ad1b821ab4b3ddd29a62c0c6 — добавил синхронный `recentItemsRef` и рассылку `StorageEvent('storage', {key, newValue})` на `addRecent` / `clearRecent`. При подключении к `<Activity>` добавил `syncFromStorage()` в `usePersistentState` при повторном запуске `useEffect` и усечение `recentItems.slice(0, limit)` в `useRecentlyViewed`.

**Что проверяют тесты (кроме обычного сценария):**
- Порядок «новые сверху», дедупликация с переносом наверх, ограничение длины `VARIANT_CONFIG.recentCount` (`3`), сохранение между перемонтированиями и `clearRecent()`.
- Устойчивость к битому JSON и невалидной структуре объектов в `localStorage`.
- Синхронизация двух экземпляров хука в одной вкладке на `addRecent` и `clearRecent`.
- Интеграция с `MainPage` (лимит `3` карточки из pre-seeded `localStorage`) и возврат с `/offer/:id` на `MainPage` внутри `<Activity>`.

---

## H11 `useOnlineStatus` + `PERF.md`

**PR:** https://github.com/NixNi/six-cities-hooks-course-homework-itmo-autumn-2026/pull/12

**Что сделал:**
Реализовал хук `useOnlineStatus()` на базе `useSyncExternalStore` с SSR-снимком `getServerSnapshot`, компонент `OfflineBar` (вмонтирован в `Header`) и автоповтор запроса при переходе `offline → online` в `MainPage` и `OfferPage`. Также провёл 3-фазный `<Profiler>` бенчмарк и оформил [PERF.md](PERF.md) с графиком [docs/journal/perf-comparison.svg](docs/journal/perf-comparison.svg).

**Какой баг поймал (или какую ошибку сделал сначала):**
В первой реализации функция `subscribe` подписывалась на события `window` `'online'` и `'offline'`, но возвращала пустой cleanup `() => undefined`, из-за чего слушатели утекали при каждом размонтировании.

**Как заметил:**
Написал тест с `vi.spyOn(window, 'removeEventListener')`, который размонтирует хук и проверяет удаление обоих слушателей (`'online'` и `'offline'`). Тест упал.

**Красный тест:** https://github.com/NixNi/six-cities-hooks-course-homework-itmo-autumn-2026/commit/9cac06be3c74eb1f85a6d34c738381e891e96a91

**Как починил и почему именно так:** https://github.com/NixNi/six-cities-hooks-course-homework-itmo-autumn-2026/commit/53e18a4ce82bcb60ed516c380e1a7b2fc6872590 — вернул функцию очистки, вызывающую `window.removeEventListener` для `'online'` и `'offline'`.

**Что проверяют тесты (кроме обычного сценария):**
- Реактивное переключение `true → false → true` при событиях `offline`/`online`.
- Удаление обоих слушателей при размонтировании.
- SSR-совместимость через `renderToString` (`getServerSnapshot`).
- Отображение/скрытие `OfflineBar` и автоповтор `retry()` / `fetchOffersAction()` после восстановления сети в `OfferPage` и `MainPage`.

---

## H12 `useMediaQuery`

**PR:** https://github.com/NixNi/six-cities-hooks-course-homework-itmo-autumn-2026/pull/5

**Что сделал:** Реализован хук `useMediaQuery(query)` на базе `useSyncExternalStore` и `window.matchMedia` без `resize`-подписок и связки `useEffect + useState`. На телефоне (`(max-width: 767px)`) на `MainPage` добавлен переключатель «List / Map», который полностью размонтирует скрытую карту вместо сокрытия через CSS; брейкпоинты вынесены в общие константы `BREAKPOINTS` / `MEDIA_QUERIES`.

**Какой баг поймал (или какую ошибку сделал сначала):** В первой реализации функция очистки `subscribe` в `useMediaQuery` возвращала пустую заглушку и не отписывалась через `mediaQueryList.removeEventListener('change', onStoreChange)`, из-за чего слушатели накапливались при смене `query` и размонтировании.

**Как заметил:** Написал тест со шпионом `removeSpy` и счётчиком активных слушателей в моке `matchMedia` — после смены `query` и `unmount()` число слушателей оставалось `1`, а `removeSpy` не вызывался.

**Красный тест:** https://github.com/NixNi/six-cities-hooks-course-homework-itmo-autumn-2026/commit/bcd5dac94fdcf1df402eb4dd35f9fda25b8026b1

**Как починил и почему именно так:** Вернул из `subscribe` функцию очистки, вызывающую `mediaQueryList.removeEventListener('change', onStoreChange)`. Коммит: https://github.com/NixNi/six-cities-hooks-course-homework-itmo-autumn-2026/commit/90cfb383c6b61a9738e5a001bef0a18ad88b3996

**Что проверяют тесты (кроме обычного сценария):** Начальное значение `matches`, обновление при событии `change`, смену строки `query`, безопасную работу без `window.matchMedia`, отписку слушателей и интеграционное переключение «List / Map» на `MainPage`.

---

## M1 `useEffectEvent`

**PR:** https://github.com/NixNi/six-cities-hooks-course-homework-itmo-autumn-2026/pull/7

**Что сделал:**
Заменил ручное хранение актуальных ссылок через `useRef` + синхронизирующий `useEffect` в хуках H3 (`useOutsideClick` и `useKeydown`) на встроенный хук React 19 `useEffectEvent`. Тесты H3 не менялись (О14 / Д32).

**Сравнение с моей версией (H3):**
`useEffectEvent` убирает шаблонный код (`handlerRef`, `keyRef` и отдельный `useEffect` для их обновления) и риск забыть синхронизировать одну из нереактивных переменных (`key` или `handler`). `eslint-plugin-react-hooks` 7 распознаёт Effect Event и не требует добавлять `onOutsideClick` / `onKeyDown` в зависимости эффекта, поэтому зависимости остаются минимальными (`[ref, isActive]` и `[isActive]`), а подписка на `document` не пересоздаётся при смене ссылки на инлайн-колбэк. Из ограничений: вызывать Effect Event можно только внутри эффектов (нельзя при рендере, нельзя передавать в пропсы дочерних компонентов или напрямую в `addEventListener`). Все тесты H3 после замены остались зелёными без каких-либо правок.

**Что оставил в итоге и почему:**
Оставил `useEffectEvent`: код обоих хуков стал короче, понятнее и безопаснее, без ручной синхронизации `useRef`.

---

## M2 `useActionState`, `useFormStatus`

**PR:** https://github.com/NixNi/six-cities-hooks-course-homework-itmo-autumn-2026/pull/9

**Что сделал:**
Перевёл `ReviewForm` на `<form action={submitAction}>` + React 19 `useActionState`, вынес кнопку отправки в отдельный компонент `ReviewSubmitButton`, читающий состояние отправки через `useFormStatus` из `react-dom`. Управляемые поля черновика на `usePersistentState` (H6) и отправка через колбэк/thunk `postReviewAction` сохранены; файл `src/components/review-form/review-form.test.tsx` и остальные тесты не изменялись (О14 / Д32).

**Сравнение с моей версией (H8):**
`useActionState` забрал на себя переходы `submitting` / `error` и флаг `isPending`, а `useFormStatus` убрал необходимость прокидывать `isSubmitting` пропсом в `ReviewSubmitButton`. Однако React 19 автоматически сбрасывает **неуправляемые** поля формы после любого завершения `action` (в том числе при возврате текста ошибки), поэтому управляемое состояние `usePersistentState` (H6) пришлось оставить, чтобы данные не терялись при ошибке и черновик синхронизировался между вкладками.
Кроме того, на нетронутом тесте `review-form.test.tsx` всплыло важное отличие `<form action>` от `onSubmit`: тест вызывает `fireEvent.submit(button)`, где `event.target` — это `<button>`, а не `<form>`. В H8 событие просто всплывало до `onSubmit`, а React 19 `<form action>` строит `new FormData(event.target)` строго от `event.target`, из-за чего `action` сначала не вызывался, а при попытке переслать из `onSubmit` jsdom падал с `TypeError: Failed to construct 'FormData': parameter 1 is not of type 'HTMLFormElement'`. Перехват в фазе capture на `<form>` (`event.target !== formElement` → `preventDefault()`, `stopPropagation()`, `formElement.requestSubmit()`) полностью решил несовместимость, сохранив чистый `<form action={submitAction}>` и зелёные тесты без их правки.

**Что оставил в итоге и почему:**
Оставил связку `useActionState` + `useFormStatus` для жизненного цикла отправки и управляемый `usePersistentState` для черновика — код формы стал короче за счёт отказа от ручного хранения `submitting`/`error`, а все требования к сохранению данных и черновикам выполнены.

---

## M3 `<ViewTransition>`

**PR:** https://github.com/NixNi/six-cities-hooks-course-homework-itmo-autumn-2026/pull/6

**Что сделал:**
Обернул список карточек на `MainPage` и основной контент `OfferPage` в `<ViewTransition>`, добавил CSS-классы `.vt-slide-left`, `.vt-slide-right`, `.vt-page-forward`, `.vt-page-backward` в `src/styles/main.css` и подключил `startTransition` + `addTransitionType` для переключения городов (`city-forward` / `city-backward`), смены сортировки (`sort-change`) и перехода на карточку предложения (`nav-forward`). При этом ввод в строку поиска оставил обычным срочным обновлением `setQuery`.

**Сравнение с моей версией (-):**
Отдельной ручной анимационной обёртки раньше не было: React 19 сам связывает переходы, запущенные через `startTransition`, с браузерным `document.startViewTransition` и выбирает CSS-анимацию по типу из `addTransitionType` (`update={...}`). Обычные обновления вне `startTransition` (набор текста в поиске) применяются мгновенно и без анимационной задержки. Сложность лишь в том, что React-типы `<ViewTransition>` в версии 19.3 ещё помечены как canary/experimental-совместимые на уровне браузера (нужна поддержка View Transitions API в браузере и проверка через `@supports`/graceful degradation).

**Что оставил в итоге и почему:**
Оставил встроенный `<ViewTransition>` с `startTransition` и `addTransitionType`, так как декларативное сопоставление типов перехода не требует ручного отслеживания DOM-снапшотов, а срочный ввод текста в поиске не тормозится анимацией списка.

---

## M4 `<title>` в компонентах

**PR:** https://github.com/NixNi/six-cities-hooks-course-homework-itmo-autumn-2026/pull/2

**Что сделал:** В каждом компоненте страницы (`MainPage`, `OfferPage`, `FavoritesPage`, `LoginPage`, `NotFoundPage`) добавлены нативные теги `<title>` и `<meta name="description">`: `Six Cities - <город>`, `Six Cities - <название предложения>`, `Six Cities - Favorites (N)`, `Six Cities - Login`, `Six Cities - 404`. Проверено тестами на обновление `document.title`.

**Сравнение с моей версией (-):** React 19 автоматически поднимает `<title>` и `<meta>` из любого места дерева компонентов в `<head>` и убирает дубли при размонтировании страницы, поэтому сторонние библиотеки (`react-helmet-async`) и ручной `useEffect` с `document.title = ...` не нужны. При одновременном рендере двух `<title>` React помещает оба тега в `<head>`, а браузер отображает первый, поэтому важно, чтобы на экране одновременно рендерилась только одна страница с `<title>`.

**Что оставил в итоге и почему:** Оставил встроенные `<title>` и `<meta>` React 19 прямо в компонентах страниц — код декларативный, не требует дополнительных зависимостей и не создаёт лишних эффектов.

---

## M5 `useOptimistic`

**PR:** https://github.com/NixNi/six-cities-hooks-course-homework-itmo-autumn-2026/pull/11

**Что сделал:**
Перевёл внутреннюю реализацию `useOptimisticFavorite` с ручного состояния `optimisticState` (`{base, value}`) на встроенный хук React 19 `useOptimistic` и `startTransition` из `'react'`. Все 7 контрактных тестов H9 (`use-optimistic-favorite.test.tsx`) не изменялись и остались зелёными (О14 / Д32).

**Сравнение с моей версией (H9):**
`useOptimistic` убрал ручной интерфейс `OptimisticOverride`, дополнительный `useState` и все ручные вызовы `setOptimisticState(null)` для сброса/отката: теперь React сам возвращает иконку к базовому значению `isFavorite` из Redux, как только переход (`startTransition`) завершается, и хранит оптимистичный слой только на время активного transition. При этом `startTransition` берётся именно из `'react'`, а ошибка сервера ловится в `try/catch` внутри `processQueue`, чтобы не проброситься в Error Boundary. Очередь быстрых кликов (`inFlightRef`, `desiredRef`, `currentValueRef`, `queuePromiseRef`) сохранилась: каждый переход ожидает общий `activeQueue`, поэтому промежуточный ответ сервера не вызывает мигания иконки и запросы по одному предложению идут строго последовательно. Ни один тест H9 после замены не упал.

**Что оставил в итоге и почему:**
Оставил `useOptimistic` + `startTransition` в связке с очередью запросов: откат стал декларативным и автоматическим, а быстрые повторные клики по-прежнему защищены от гонок.

---

## M6 `<Activity>`

**PR:** https://github.com/NixNi/six-cities-hooks-course-homework-itmo-autumn-2026/pull/12

**Что сделал:**
Добавил `AppLayout` (`src/components/app/app-layout.tsx`) и подключил его в `app-routes.tsx`. Главная страница `MainPage` теперь всегда смонтирована внутри `<Activity mode={isMainRoute ? 'visible' : 'hidden'}>`, а остальные маршруты рендерятся через `<Outlet />`. В `MainPage` добавлены проп `isVisible`, условный рендер `<title>`/`<meta>` (чтобы скрытая страница не перебивала заголовок активного маршрута) и «заморозка» query-параметров `sort`/`q` в `frozenParams`, пока `isVisible === false`.

**Сравнение с моей версией (H7):**
Раньше для сохранения состояния главной при уходе на `/offer/:id` требовались внешний кеш `pageCountCache` в `usePagedList` и восстановление скролла через `useScrollRestoration` (и даже они не сохраняли локальный ввод в поле поиска и открытый UI без отдельного стора). `<Activity mode="hidden">` сохраняет всё React-дерево и DOM-состояние (`searchDraft`, `activeOfferId`, открытые страницы пагинации) бесплатно, при этом приостанавливая эффекты скрытого поддерева. Сложнее оказалось изолировать побочные эффекты, которые делятся между маршрутами: `<title>`/`<meta>` и `useSearchParams` реагируют на чужой URL, поэтому понадобились `isVisible` и `frozenParams`.

**Что оставил в итоге и почему:**
Оставил **оба** механизма: `<Activity>` сохраняет живое состояние `MainPage` при навигации внутри SPA, а `usePagedList` + `useScrollRestoration` продолжают обеспечивать восстановление при полном размонтировании, прямой перезагрузке/навигации и строгую изоляцию между `resetKey`.

---

## M7 React Compiler

**PR:** https://github.com/NixNi/six-cities-hooks-course-homework-itmo-autumn-2026/pull/12

**Что сделал:**
Подключил React Compiler 1.0 в `vite.config.ts` через `@rolldown/plugin-babel` и `reactCompilerPreset()` из `@vitejs/plugin-react` (dev-зависимости `@rolldown/plugin-babel`, `@babel/core`, `babel-plugin-react-compiler`, `@types/babel__core`). Прогнал 3-фазный `<Profiler>` бенчмарк (`Baseline` → `Manual memo` → `React Compiler 1.0`) и записал результаты в [PERF.md](PERF.md). Подтвердил работу компилятора по бандлу (`62` вхождения `react.memo_cache_sentinel`, размер вырос с `453.46 kB` до `473.44 kB`).

**Сравнение с моей версией (H11, ручные memo):**
Ручная мемоизация потребовала оборачивать `5` компонентов в `React.memo`, добавлять `useMemo`/`useCallback` и следить, чтобы не мемоизировать лишнее (например, `Rating` и DOM-обработчики `handleSelectListView`). React Compiler сделал мемоизацию на уровне отдельных JSX-поддеревьев и замыканий без единой правки в исходниках компонентов: на `hover` ускорение составило `-55.5%` против baseline (`-21.3%` против ручных `memo`), на `sort` — `-21.4%` по `wallMs`. Из недостатков: `+8.64 kB` gzip в бандле и более высокий оверхед в `jsdom` при полном сбросе кеша (`city switch`). Все тесты прошли без единого изменения.

**Что оставил в итоге и почему:**
Оставил React Compiler 1.0 (M7) без ручных `memo`/`useMemo`/`useCallback` в `MainPage` и её дочерних компонентах — код проще поддерживать, а на частых сценариях взаимодействия компилятор быстрее ручной мемоизации.

---

## M8 режим данных React Router 8

**PR:** https://github.com/NixNi/six-cities-hooks-course-homework-itmo-autumn-2026/pull/14

**Что сделал:**
Перевёл загрузку страницы `/offer/:id` на `loader` React Router 8: добавил `createOfferLoader(store)` (`src/pages/offer-page/offer-loader.ts`), `OfferLoadingFallback` (`HydrateFallback`) и `OfferErrorBoundary` (`errorElement` с `useRouteError`, `useRevalidator` и автоповтором при восстановлении сети H11). В `OfferPage` заменил `useOfferLoader` на `useLoaderData<OfferLoaderData>()`, добавил индикатор перехода `useNavigation()` при смене `/offer/1 → /offer/2` и синхронизацию с `offerDetailsSlice` для живого обновления отзывов и избранного. Хук `useOfferLoader` (H2) сохранён в репозитории и тестах.

**Сравнение с моей версией (H2):**
`loader` запускается **до** рендера страницы, передаёт готовый `request.signal` для отмены всех трёх thunk-ов (`fetchOfferAction`, `fetchNearbyOffersAction`, `fetchOfferReviewsAction`) при переходе, автоматически решает гонки запросов и отдаёт состояния загрузки/ошибок роутеру (`HydrateFallback`, `useNavigation`, `errorElement`). Не пришлось вручную хранить `status`/`requestId`/состояние отмены в хуке. Пришлось добавить класс `OfferRouteError extends Error` (чтобы удовлетворить `@typescript-eslint/only-throw-error` без `eslint-disable`), сохранить чтение `offerDetails` из Redux поверх `loaderData` (для мгновенного обновления отзывов и иконки избранного) и реализовать автоповтор H11 через `useRevalidator().revalidate()`. В тестах `offer-page.test.tsx` заменил `MemoryRouter` на `createMemoryRouter` + `<RouterProvider>`, а для проверки `useNavigation` уточнил селектор на текст `Loading offer...`, так как на странице есть второй `role="status"` у карты без ключа API.

**Что оставил в итоге и почему:**
Оставил **M8 `loader`** в приложении (меньше кода состояний, нет мигания пустым спиннером при переходе между предложениями, встроенная отмена по `request.signal`), а **H2 `useOfferLoader`** сохранил с полным набором тестов в качестве эталонной ручной реализации.

---

## N1 Бонус: Next.js

**Репозиторий:** <!-- ссылка на six-cities-next -->

**Что выполняется на сервере, а что в браузере:**

**Что из Redux не понадобилось и почему:**

**Что стало проще и что сложнее, чем в SPA:**

---

## Что было самым непонятным

Сложнее всего оказалось согласовать асинхронный жизненный цикл React 19 (строгие правила `eslint-plugin-react-hooks` 7, `<Activity mode="hidden">`, который снимает эффекты при сохранении состояния, и оптимистичные очереди в `useOptimisticFavorite` / `useReviewForm`) с внешними источниками данных — `localStorage`, сетью и AbortSignal. Помогли дисциплина TDD (красный тест до фикса на каждом хуке), отказ от `setState` внутри эффектов в пользу вычисления на этапе рендера и `useSyncExternalStore` / React Router `loader`, а также живые замеры `<Profiler>` вместо догадок.
