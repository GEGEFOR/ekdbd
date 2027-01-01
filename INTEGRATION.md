# Интеграция предметного модуля «Теория» в основную платформу Ryoku

Этот проект представляет собой **автономный, переносимый предметный модуль** по дисциплине **«Транспортные системы и сети связи»** (`subj-transport-networks`), заранее подготовленный для последующего объединения с основной платформой **Ryoku** через GitHub.

Модуль НЕ подключается к основной платформе, НЕ содержит собственной авторизации, профилей пользователей, Telegram-интеграции или дублирующих серверных баз данных.

---

## 1. Разделение ответственности

### А. Собственная функциональность предмета (переносится в Ryoku)
- `src/theory/types.ts` — схема данных электронного конспекта.
- `src/theory/data/` — объединённый конспект по двум частям PDF (Введение + Главы 1–4, таблицы, формулы, схемы, связи, дополнения, экзаменационные вопросы, отчёт непрерывности).
- `src/theory/components/` — интерфейс чтения, KaTeX-формулы, интерактивные SVG-схемы, модальное окно источника/редактирования, поиск, отчёт по источникам, подготовка к экзамену.
- `src/theory/search.ts` — локальный интеллектуальный поиск по материалам предмета (с синонимами и стеммингом).
- `src/theory/relations.ts` — межтемные связи и вычисление статистики.
- `src/theory/TheoryModule.tsx` — корневой компонент модуля.
- `src/theory/integration/contracts.ts` — TypeScript-контракты будущей платформы.
- `src/theory/integration/export.ts` — формирование `GlobalSearchIndexEntry[]` и экспорт базы в JSON.

### Б. Временная автономная обёртка (заменяется / удаляется при переносе)
- `src/App.tsx` — тонкий контейнер для локального предпросмотра.
- `src/theory/integration/mockAdapters.ts` — изолированные локальные адаптеры (`ryoku.preview.*` в `localStorage`).
- `src/theory/storage.ts` — локальный `localStorage`-адаптер (`ryoku.theory.knowledge_base.v2.0`), заменяемый на адаптер хранилища основной платформы.
- `src/theory/demoData.ts` — устаревший демонстрационный пример (можно удалить после интеграции).

---

## 2. Какие сервисы должна предоставить основная платформа Ryoku

Передаются через необязательный проп `adapters?: Partial<RyokuIntegrationAdapters>` в `<TheoryModule />`:

| Сервис | Назначение | Основные методы / поля |
| --- | --- | --- |
| `userContext` | Текущий пользователь платформы | `userId`, `displayName`, `role`, `isAuthenticated` |
| `progressService` | Прогресс чтения подтем | `getSubjectProgress(subjectId)`, `markSubtopicRead(...)`, `recordVisit(...)` |
| `searchService` | Глобальный поиск по всем предметам | `registerSubjectIndex(subjectId, entries)` |
| `favoritesService` | Избранные подтемы/закладки | `getFavorites(subjectId)`, `isFavorite(...)`, `toggleFavorite(...)` |
| `historyService` | Недавно открытые разделы | `getRecent(subjectId, limit)`, `pushEntry(...)` |
| `navigationContext` | Роутинг основной платформы | `basePath`, `buildRoute(topicId, subtopicId?, blockId?)`, `navigate?` |
| `settingsContext` | Настройки чтения | `serifReading`, `setSerifReading?`, `locale` |
| `notificationService` | Уведомления платформы | `notify(message, tone?)` |

Дополнительно в `<TheoryModule />` можно передать:
- `storageAdapter?: TheoryStorageAdapter` — подключение Firestore / API для сохранения ручных правок и ревизий распознавания.
- `showStandaloneHeader={false}` — скрытие автономной шапки, если используется глобальная навигация Ryoku.

---

## 3. Хранимые данные и устойчивые идентификаторы

Все сущности используют **стабильные ID**, не зависящие от отображаемого текста заголовков:

- Предмет: `subj-transport-networks`
- Главы (`topic.id`):
  - `topic-00-intro` — Введение
  - `topic-01-digital` — Глава 1 (Цифровые способы передачи сигналов)
  - `topic-02-pdh` — Глава 2 (PDH)
  - `topic-03-sdh` — Глава 3 (SDH — стык Ч.1 → Ч.2)
  - `topic-04-wdm-otn` — Глава 4 (WDM и OTN)
- Подтемы (`subtopic.id`): `sub-01-01-pcm`, `sub-02-04-stuffing`, `sub-03-02-stm1`, `sub-04-05-otn` и т. д.
- Блоки (`block.id`): `blk-<глава>-<подтема>-<slug>` (например, `blk-01-02-kotelnikov`).
- Источники (`source.id`): `src-main-pdf-part-1`, `src-main-pdf-part-2`.

### Рекомендуемая структура коллекций для будущего Firebase Firestore
- `subjects/{subjectId}` — метаданные предмета (`subject`, `report`, `updatedAt`).
- `subjects/{subjectId}/sources/{sourceId}` — список и статусы PDF/рукописей/вопросов.
- `subjects/{subjectId}/topics/{topicId}` — главы и подтемы (или субколлекция `subtopics/{subtopicId}`).
- `subjects/{subjectId}/relations/{relationId}` — межтемные связи.
- `subjects/{subjectId}/supplements/{supplementId}` — дополнительные материалы и пояснения AI.
- `subjects/{subjectId}/examQuestions/{questionId}` — экзаменационные вопросы и ответы.
- `users/{userId}/progress/{subjectId}_{subtopicId}` — прогресс чтения (`TopicProgressRecord`).
- `users/{userId}/favorites/{subjectId}_{subtopicId}` — избранные разделы (`FavoriteRecord`).
- `users/{userId}/history/{entryId}` — история просмотров (`HistoryEntry`).

---

## 4. Формат глобального поискового индекса и экспорта

Функция `buildGlobalSearchIndex(kb, nav)` возвращает массив `GlobalSearchIndexEntry`:
- `subjectId`, `topicId`, `subtopicId?`, `blockId?`
- `title`, `keywords[]`, `snippet`
- `contentType` (`topic`, `subtopic`, `definition`, `formula`, `diagram`, `table`, `process`, `paragraph`, `list`, `note`, `exam_question`)
- `route` (например, `/subjects/subj-transport-networks/theory?topic=topic-01-digital&subtopic=sub-01-02-sampling&block=blk-01-02-kotelnikov`)
- `bookPageNumber?`, `status?`

В интерфейсе вкладки **«Источники»** доступны кнопки **«Экспорт JSON»** и **«Индекс поиска»** для мгновенной выгрузки переносимых файлов.

---

## 5. Зависимости и безопасность

- **Runtime-зависимости модуля**: `react`, `react-dom`, `lucide-react`, `katex`.
- **Стилизация**: Tailwind CSS v4 + `katex/dist/katex.min.css` (переменные палитры `--color-*` в `src/index.css`).
- **Секреты и ключи**: в коде модуля **нет** API-ключей, Firebase-конфигураций, токенов или паролей. Файл `.env.example` содержит только пустые заглушки.
- **Шрифты**: `Manrope`, `Lora`, `IBM Plex Mono` (Google Fonts в `index.html`).

---

## 6. Проверка непрерывности объединённого PDF

- Часть 1 (`Evernote__7_-part-1_f5c1930f.pdf`): 63 стр. PDF (обложка + книга стр. 4–65).
- Часть 2 (`Evernote__7_-part-1__1__61df6a60.pdf`): 66 стр. PDF (дубликат стыка стр. 63–65 на PDF стр. 1–3, книга стр. 66–127, пустая стр. 66 PDF).
- Отсутствующая страница: книга стр. 3 («Предисловие» из Оглавления) отсутствует в обоих файлах.
- Выявленные опечатки и неоднозначности оригинала отмечены статусом `needs_review` («Требует проверки») без самовольного искажения источника.
