# Roadmap — cifra-bank.ru

> **Source of truth** для статуса работ. Любой новый чат: сначала прочитай этот файл (`@docs/roadmap.md`), бери задачу из **Next**, по завершении обнови статусы и **Changelog**.

Обновлено: 2026-12-28

## Next (что брать в работу)

1. Private Banking — перед публикацией заменить тестовые ссылки документов, демо-блок второго партнёра и `example.com`.
2. Private FAQ — заменить повторяющийся макетный ответ утверждёнными вопросами и ответами для всех категорий.

Порядок можно менять; в чате явно скажи, если берёшь не первый пункт.

## Status legend

| Статус | Значение |
|--------|----------|
| `done` | В main / принято, можно опираться |
| `wip` | В работе или частично |
| `todo` | Запланировано, не начато |
| `blocked` | Ждёт дизайн / контент / решение |

## Карта сайта (высокий уровень)

| Область | Статус | Заметки |
|---------|--------|---------|
| Каркас Next (app router, layout, SEO helpers) | `done` | `next` / `eslint-config-next` 16.5.3; React / React DOM 19.3.1. См. `src/app`, `src/lib` |
| Header / MobileMenu / Search в шапке | `done` | `src/components/layout/Header`. Desktop `MainMenu`: пункты, которые не помещаются в строку, уходят в «Ещё» и в обычном режиме, и при `data-accessibility="on"`. В панели пункт без подменю — заголовок-ссылка, пункт с подменю — заголовок и список ссылок. Ветка `feature/a11y-main-menu-more` |
| Footer + city select | `done` | `src/components/layout/Footer` |
| Theme toggler | `done` | Zustand-store, раннее восстановление из `localStorage`, кнопка в Retail и Corporate. Ветка `refactor/theme-zustand` |
| UI-kit (Button, Tabs, TextLink, Logo, Icons…) | `wip` | Shared Button без `glass`; Private kit в `ui/private` (Button / Field / Checkbox / Select / MoneyField, `glass` + `outlineOnDark`). Калькуляторный набор: ChipRadio, Toggle, Field, Select (RAC), RangeSlider, RangeField, Tooltip, Switch. AccordionItem и группа с одним открытым пунктом готовы; заголовок кликабелен по всей площади в Retail и Private, содержит шеврон, панель плавно раскрывается/сворачивается и учитывает `prefers-reduced-motion`; закрытый контент недоступен через `aria-hidden`/`inert`. RAC Tabs поддерживают вертикальную ориентацию, fade-переходы панелей и анимируемый TabPanels; `AccordionTabs` принимает данные извне, сохраняет состояние при переключении, скрывает scrollbar переполненного TabList и показывает градиентные стрелки по краям, подогнанные по высоте списка и скруглённые под его сегментный внешний радиус; горизонтальный overscroll ограничен списком. Private-вариант не выходит за ширину контейнера, а фокус вкладок прокручивает крайние элементы из-под стрелочных оверлеев. Компонент подключён на `/deposits` и в Private с отдельным оформлением. Стенд `/ui`. Helpers: `amountFormat`, `formatPeriod` |
| Калькулятор вклада | `done` | `DepositCalculator` на главной; `content/common/depo.json` + тексты в `home.json`; расчёт LWD/ED; тогглер только `rub:cifra` |
| Shared forms / mock API | `wip` | RHF + Zod + Zustand + IMask; SMS-переходы, экран результата и заглушки готовы. При смене модалок формы прокрутка страницы сохраняется. Серверный контракт и защищённая сессия не подключены. Ветка `feature/forms-rhf` |
| Accessibility mode | `done` | Zustand и раннее восстановление, общий toggle, focus ring и типографический минимум. Контентные HTML-изображения скрываются по `data-accessibility-image`. Private доведён по макету Figma. Retail и Corporate: Hero со светлым фоном, единым цветом текста и кнопками `primary`, сноска и телефоны без inline-стилей, Inform контрастнее, автопрокрутка слайдера останавливается, вторичный текст и зелёные ссылки усилены. Главное меню при увеличенном шрифте прячет непоместившиеся пункты в «Ещё». Combo-баннер на `/service-packages` не меняли: его будут убирать. Ветка `feature/accessibility-retail-corporate` |
| Cursor rules/skills | `done` | `.cursor/rules`, `.cursor/skills` |
| Типографика | `done` | `fluid` 768–1440 в `:root`; line-height `1.3`; Header 6 Bold; caption desktop 14. Hero: заголовок h1, текст t1, бейдж t4 |
| Static export (`build:static`) | `done` | Скрипт в `package.json` |

### Главная `/`

| Блок | Статус | Файлы / заметки |
|------|--------|-----------------|
| Hero (Banner / Slider / Inform, Swiper) | `done` | Шрифты на ролях, отступ Inform и точки слайдера на `fluid`. 11 слайдов в `content/pages/home.json` |
| Hero content + desktop images | `done` | `public/assets/images/homepage/` |
| Hero modal CTA / mobile images / pixel polish | `todo` | Дизайн + доработки |
| Популярные продукты | `done` | `CardLink`, картинки в `public/assets/images/homepage/` |
| Калькулятор вклада | `done` | `src/components/features/DepositCalculator/*`, секция на `(retail)/page.tsx` |
| Калькулятор / блок курсов валют | `todo` | Пауза. Эталон: `bank_source` (не прод). Бронь — после нового стека форм |
| Остальные секции как на cifra-bank.ru | `todo` | Apps, news… |

### Другие страницы

| Страница | Статус | Заметки |
|----------|--------|---------|
| Savings `/deposits` | `wip` | Интегрирован FAQ «Полезно знать»: 6 категорий, вкладка «Все», 16 вопросов из `content/pages/retail/deposits.json` |
| Service packages `/service-packages` | `wip` | Фичи + JSON есть; сверять с продом |
| Search `/search` | `wip` | Client loader под static export |
| Offices `/offices-and-atms` | `wip` | Заготовка маршрута |
| Corporate `/corporate`, SBP, RKO | `wip` | На главной ЮЛ продукты через `CardLink`. Остальные маршруты — каркас |
| 404 | `done` | `NotFound` + `content/pages/not-found.json` |
| Private Banking `/private-banking` | `wip` | Hero: параллакс изображения и fade-in при входе; секции и карточки Services появляются при прокрутке (stagger 50 ms), эффекты учитывают `prefers-reduced-motion`. Desktop-сервисы: соседние карточки разъезжаются в стороны, выбранная раскрывается в освободившееся место. В карточке сервиса открывается видео; сейчас тестовый файл `/assets/video/placeholder.mp4`. Мобильное меню — полноэкранный слой по макету. Desktop-меню: при наведении соседние пункты приглушаются. Черта между stats в карточке вклада стоит по центру промежутка. Изображение карты плавно уменьшается от 404 px на `xl` до 280 px на `md`. Состав страницы: сервисы / `#deposits` / `#offers` / `#cards` / `#partners` / баннер / `#request` с RHF, SMS- и result-состояниями на заглушках; ссылки к форме прокручивают плавно, при открытии модалок формы страница остаётся на месте / `#faq` на `AccordionTabs` с Private-оформлением / `#documents` с действующим списком и архивом (пока тестовые данные); страницы партнёров адаптированы под одиночную и сгруппированную выдачу, header и Hero выровнены по макетам. Записи с одинаковым `slug` выводятся на общей странице партнёра, в JSON есть тестовый пример группировки; FAQ пока содержит повторяющийся макетный ответ. Адаптивный футер. До публикации заменить тестовые URL документов, демо-блок партнёра и `example.com` |

## Changelog (кратко, новые сверху)

### 2026-12-28

- Правила агента: при разработке компонента нужно прорабатывать его тесты и режим для слабовидящих.
- Главное меню: пункты, которые не помещаются в строку, уходят в «Ещё» и в обычном режиме, и в режиме для слабовидящих. В панели пункт без подменю показан заголовком-ссылкой, пункт с подменю — заголовком и списком ссылок. Одиночный пункт без подменю стоит в столбце вместе с соседним разделом, а не занимает столбец целиком. Ветка `feature/a11y-main-menu-more`.
- Accessibility Retail и Corporate: в режиме для слабовидящих Hero получает фон `--background-secondary`, текст `--text-main` и кнопки `primary`; сноска и телефоны слайдов больше не держат размер и цвет в inline-стилях. Описания HeroInform становятся `--text-main`, автопрокрутка слайдера останавливается. Вторичный текст, приглушённые подписи и зелёные ссылки получают более контрастные цвета в светлой и тёмной теме. Combo-баннер на `/service-packages` не меняли.
- Theme toggler: переключатель темы переведён на Zustand по образцу режима доступности. Store хранит `light` / `dark`, пишет `localStorage` и `data-theme`, кнопка поднимает сохранённую тему до отрисовки. Ранний скрипт в layout сохранён. Добавлены тесты store и кнопки.

### 2026-12-25

- Формы: при переходе от ожидания к коду из СМС и к вводу номера страница сохраняет прокрутку и после закрытия возвращается на то же место.
- Private сервисы: в карточке открывается видео; для проверки подключён тестовый файл `/assets/video/placeholder.mp4`.
- Private вклады: вертикальная черта между stats стоит по центру промежутка, в том числе при свободном месте в ряду.
- Private desktop-меню: при наведении соседние пункты приглушаются, активный остаётся непрозрачным. В Retail то же поведение уже было в `MainMenu`.
- Private сервисы: на desktop соседи разъезжаются в стороны от выбранной карточки, раскрытая карточка занимает освободившееся место; мобильное меню Private собрано по макету Figma.
- Accessibility Private: header, сервисы (карточки, панель, модалка), вклады, «Специальные предложения», баннер, форма и модалки приведены к макету — без фото, градиентов и декора, с тёмным текстом; вторичный текст `#59595b`, в подвале — светлый. Анимации появления и Motion отключены (`AccessibilityMotionConfig`).
- Private вклады: карточки в stack-раскладке вертикальные до 1440 px, stats не вылезают; чипы сроков не переносятся (название сжимается или уходит строкой выше); кнопки калькулятора в колонку до 1220 px.
- Private загрузка без скачков: параллакс Hero стартует с нулевого сдвига, сервисы рендерятся в обеих версиях с переключением по CSS и геометрией Swiper до инициализации, анимация появления на загрузке идёт из SSR.
- Accessibility: в активном режиме скрываются явно помеченные контентные HTML-изображения Retail, Corporate и Private; логотипы, QR, декоративная графика и CSS-фоновые изображения в этот шаг не входят.
- Private Footer: повторяемый короткий SVG-разделитель заменён на второй фрагмент из Figma и отображается один раз на ширину контейнера, без стыкового скачка.

### 2026-12-24

- Accessibility: клавиатурный focus ring `3px` / `2px offset` проверен при включённом режиме на `/`, `/corporate`, `/deposits`, `/offices-and-atms` и `/service-packages`; Retail/Corporate используют цвет `#01a642`.
- Accessibility: типографические роли текста и кнопок получают минимум `18px`; размеры шрифтов Private вынесены в `--pb-font-size-*` токены с сохранением responsive-шкалы.
- CookieNotice синхронизирует сохранённое годовое согласие через `useSyncExternalStore`; крестик только закрывает уведомление до следующей загрузки, а кнопка отправляет POST на `/ajax/cookies.php`.

### 2026-12-23

- Header: переключатель типа клиента в мобильном меню ведёт напрямую на главные страницы для частных и юридических лиц.
- Обновлены Next.js и `eslint-config-next` до 16.5.3, React / React DOM до 19.3.1, типы React и Node, Vitest и React-плагин Vite; pnpm overrides фиксируют уязвимые транзитивные зависимости. `pnpm audit` и `pnpm audit --prod` не находят известных уязвимостей.

### 2026-12-21

- Private Banking: изображение карты Мир Supreme адаптивно уменьшается на разрешениях ниже `xl`, не растягиваясь шире 404 px.
- Private Banking: секции и карточки Services появляются с задержанным scroll-reveal, включая видимые при загрузке; начальная видимость проверяется по обеим осям. FLIP-оверлей раскрытия вынесен из transform-контекста reveal, а финальный кадр сбрасывает `transform`. Hero получил усиленный параллакс. Эффекты учитывают `prefers-reduced-motion`.
- Private Banking: добавлены внутренние страницы Lifestyle-партнёров; фирмы с одинаковым `slug` отображаются одной группой на detail-странице и одной карточкой на витрине.
- Private Banking: CTA header/footer ведут к форме текущей страницы с плавной прокруткой, отключаемой при `prefers-reduced-motion`.
- Private Banking: в JSON добавлен тестовый второй блок фирмы с повторяющимся `slug`, чтобы показать формат группировки; тестовые URL и повтор услуги Whitewill требуют проверки перед публикацией.

### 2026-12-19

- Private Banking: на страницах партнёров header тёмный и расположен в потоке, Hero ограничен по ширине/позиции изображения, а несколько партнёров одной страницы раскрываются по одному.
- Private Banking: внутренние страницы пяти Lifestyle-партнёров по адаптивным макетам; добавлены описания, списки услуг/объектов и внешние ссылки в контент.
- Private Banking: добавлены тесты для списка документов и архива — ссылок, метаданных, optional description, legacy-записей без `id` и поведения пустого архива. Тестовые ссылки и данные остаются временными до подключения бэкенда.

### 2026-12-18

- Private UI-kit: иконки Private перенесены из общего `ui/Icons` в `ui/private/Icons` и экспортируются из private barrel.

### 2026-12-17

- Private AccordionItem: кликабельная область заголовка расширена на весь внутренний отступ карточки, сохранив выравнивание текста и ответа.
- Private FAQ: удалено искусственное расширение панели, стабилизировано положение заголовка аккордеона при анимации, кнопки прокрутки отодвинуты от рамки TabList, а фокус крайних вкладок прокручивает их из-под оверлеев.
- Private Banking: добавлен FAQ «Полезно знать» на `AccordionTabs` с Private-оформлением; перенесены категории и видимые макетные вопросы/ответ. Остальные ответы и наполнение категорий нужно заменить утверждённым контентом.
- UI-kit: AccordionItem плавно раскрывает/сворачивает панель через CSS Grid и fade; закрытое содержимое помечается `aria-hidden`/`inert`, переходы отключаются при `prefers-reduced-motion`.
- UI-kit: стрелки прокрутки в `AccordionTabs` ограничены высотой TabList; наружные углы скруглены под радиус варианта `segment`.
- UI-kit: стрелки переполненного TabList в `AccordionTabs` размещены поверх его краёв с градиентами по Figma; горизонтальный overscroll остаётся внутри списка.
- UI-kit: AccordionItem получил шеврон и кликабельный заголовок с padding; переполненный TabList в AccordionTabs прокручивается без видимого scrollbar и с направленными стрелками управления.
- Savings `/deposits`: компонент `AccordionTabs` подключён с вкладкой «Все» и шестью категориями FAQ; в JSON перенесены 16 вопросов и ответов с прод-страницы.
- UI-kit: завершён `AccordionTabs` — типизированный компонент принимает табы и accordion items через props, сохраняет состояние каждой группы; добавлены целевые тесты.
- UI-kit: экспорт `TabPanels` из `@/components/ui/Tabs` подтверждён; `pnpm exec tsc --noEmit` проходит, TS2724 не воспроизводится.
- UI-kit: панели RAC Tabs плавно появляются/исчезают по `data-entering`/`data-exiting`; RAC удерживает уходящую панель до конца анимации, а `shouldForceMount` можно включить для сохранения состояния.
- UI-kit: добавлен фасад `TabPanels` с анимацией высоты RAC; добавлена вертикальная раскладка Tabs и клавиатурная навигация вверх/вниз.
- UI-kit: неактивные панели RAC Tabs остаются смонтированными, но скрываются по `data-inert`; добавлена регрессионная проверка фасада.
- UI-kit: общий Tabs переведён на RAC; ExchangeRates и ServicePackages используют новый фасад, добавлены тесты ARIA, клавиатуры, вариантов оформления и смонтированных неактивных панелей.
- UI-kit: добавлена группа аккордеона с одним открытым пунктом и `defaultOpenId`; покрыты начальное состояние, переключение и закрытие повторным нажатием.

### 2026-12-15

- Private Banking: типографика подвала выровнена по макетам — eyebrow 16/20 mobile и 18/24 desktop, navTitle 20/24 и 24/28, legal 14/20.
- Private Banking: адаптивный футер по макетам 360/1440/1920 px; использованы ссылки и телефоны общего контента, логотип и иконки UI-kit.
- Формы RHF: состояние `lazy` у IMask синхронизировано с фокусом; шаблон телефона не скрывается после внутренних обновлений маски.
- Формы RHF: SMS блокируется по сроку кода, лимиту попыток и серверным ошибкам; повтор доступен только после задержки. Сессии изолированы по экземплярам, сетевые исключения завершают pending.
- Формы RHF: типы полей, обязательность и начальные значения согласий применяются из контента; добавлен extension point для шага после SMS. Добавлены 7 компонентных тестов.
- Private `#request`: успешный результат использует ссылку из контента; при переходе диалог закрывается, вложенные окна корректно снимают блокировку прокрутки.
- Private `#request`: SMS-диалог оставляет форму на фоне; прокрутка страницы сохраняется и восстанавливается, номер можно изменить без повторного ввода. Маска телефона отображается только при фокусе, каретка ставится в первую позицию ввода, незаполненный шаблон не попадает в данные формы.

### 2026-12-13

- Формы: `content/forms/private-request.json` — поля, согласия, `submitLabel`; у секции `#request` остались title/decor/`formId`. Дальше registry + Zod.

- Формы: снесён FormFlow и старый mock `/api/forms`. Старт стека RHF + Zod + Zustand + IMask (`imask`, `react-imask`). Ветка `feature/forms-rhf`. Дальше JSON `content/forms` (ментор).

### 2026-12-11

- Private `#request`: FormFlow overlay + SMS/result-модалки (mock API, лимиты из `sms.json`); UI-kit ещё без пиксель-полировки попапов.

- Private UI-kit: токены `--pb-*`, `ui/private` (Button / Field / Checkbox / Select / MoneyField); features/layout в `*/private/`; все Private CTA на `PrivateButton`; `glass` убран из shared Button; header `tone` light/dark + `outlineOnDark`. Ветка `feature/private-banking-request`.

### 2026-12-10

- Private UI-kit: токены `--pb-*` (`_variables.private.scss`), `ui/private` — Button / Field / Checkbox / Select / MoneyField; `#request` переведён на kit. FormFlow — дальше.

- Private `#request`: секция «Получить консультацию» по `Form_банк` (JSON, типы, `PrivateRequest`, декор); FormFlow пока не подключён. Ветка `feature/private-banking-request`.

- Private `#partners`: логотип Whitewill заменён на полный SVG с кругом (как у остальных партнёров); убраны special-case в `PrivatePartners` (обёртка `.whitewill`, размер 29×26). Ветка `fix/private-partners-whitewill`.

- FormFlow: лимит попыток, срок действия кода и задержка повтора берутся из `content/common/sms.json`; подтверждение и повтор взаимно исключаются.

- FormFlow: демо с предварительной проверкой, повторной отправкой СМС, дополнительным шагом и управляемыми ошибками заглушек; ветка `feature/forms-architecture`.

- Private Banking: пути к мобильному и desktop изображениям баннера вынесены в контент.

- Private Banking: адаптивный баннер после партнёров; ветка `feature/private-banking-banner`.

- Private `#partners`: исправлено обрезание тени карточек на desktop; подключена обновлённая иконка G-Private.

- Private `#partners`: единый SVG Whitewill; на страницах партнёров полный список хлебных крошек виден и на мобильных.

- Private `#partners`: адаптивные карточки Lifestyle, мобильный Swiper, ссылки на страницы партнёров; ветка `feature/private-banking-partners`.

- Private `#offers`: высота модалки учитывает отступы от краёв экрана, длинный контент прокручивается внутри панели.

- Private `#offers`: исправлены сдвиг страницы при открытии модалки, положение декора и минимальная высота панели.

- Private `#offers`: модалка условий накопительного счёта; CTA инвестиций и открытия счёта ведут к секции-заглушке `#request` до реализации формы.

- Сгенерированные типы маршрутов Next.js обновлены через `next typegen`; проверка TypeScript проходит.
- Типы контента разделены по областям с сохранением прежнего пути импорта; 41 тест пройден. До обновления типов маршрутов TypeScript сообщал ошибки в `.next/types/validator.ts`, в том числе устаревшие пути корпоративных маршрутов.

### 2026-12-09

- Private Banking `#cards` принят: «Мультивалютная карта Мир Supreme» — картинка + 5 фич (`PrivateIcon`) + CTA `#request`; desktop ряд / mobile `column-reverse`. Ветка `feature/private-banking-mir-supreme`.
- Контент в `mainpage.json` (`cards`); типы `PrivateCardsSection`; иконки `diagram` / `cash` / `percent` / `umbrella` / `convert` в `PrivateIcons`.
- CTA: `useIsMobile` → `size` medium/large; ассет `public/assets/images/private/cards/img-private-mir-supreme.png`.

### 2026-12-08

- Private Banking `#offers` принят: «Специальные предложения» — две карточки (накопительный счёт до 12%, драгметаллы), desktop 588×500 и mobile-стек. Ветка `feature/private-banking-offers`.
- `PrivateIcons`: общий реестр иконок private (`PrivateIcon` + имя из JSON); сервисы и офферы на одном API; `gold` / `coins` inline.
- Якорь меню: «Накопительный счёт» → «Специальные предложения» (`#offers`). CTA ведут на `#request`.
- Private layout читает страницу на каждый запрос, чтобы якоря не оставались от старого JSON.
- Private Banking `#deposits`: секция вкладов/накоплений — карточки (stack / slider), калькулятор (`private-depo.json`), модалка условий, mobile fullscreen + desktop по контенту.
- UI: `variant="plain"` у Field/Select/RangeField; `PrivateChevronIcon`, `HelpCircleIcon`; декор модалки (Vector SVG `::after`).
- Контент: `content/pages/private/mainpage.json` deposits + covers в `public/assets/images/private/deposits/`.

### 2026-12-02

- PrivateServices mobile expand: полноэкранный sheet снизу (`ServiceModal`), cover 340px, карточка с заходом на фото, лента услуг + sticky к низу при коротком контенте, scroll-to-top при смене услуги.
- Cleanup: `SwiperNav`, `mapSwiperProgress`; убраны пустые `ServiceCoverMobile`; portal через `useIsClient`; Escape + lock scroll.

### 2026-12-01

- PrivateServices: desktop expand на scale-FLIP (`motion`); close — shrink cover/panel, затем fade на ячейку сетки; peek 108px без «перестроения» сетки.
- Декомпозиция: `PrivateServicesMobile` / `PrivateServicesDesktop` (+ `flip.ts`, `useIsMobile`); зависимость `motion`.
- Next: mobile expand блока; затем якоря PB / курсы на паузе.

### 2026-11-23

- `next` и `eslint-config-next`: 16.4.3 → 16.4.6 (включает фиксы 16.4.5 + backport Turbopack GC / compression).

### 2026-11-20

- Private Banking: hero «Возможности без границ» принят (`HeroPrivate`, JSON, overlay-шапка, glass CTA).
- UI: вариант Button `glass`, `ArrowRightLongIcon`; browserslist для `backdrop-filter` в CSS Modules.
- Next: блок «Для тех, кто хочет большего» на `/private-banking`.

### 2026-11-17

- Private Banking: каркас в main; старт лендинга — hero по макету (ментор-чат). Roadmap: Private → `wip`, Next уточнён.

### 2026-11-10

- Hero: бейдж на t4, заголовок карточки Inform берёт вес h5. Точки слайдера в ритме padding баннера, справа не ближе ширины стрелки. Токен `--banner-mark-border` убран.
- Отступ блока под баннером — `fluid(32px, 64px)`.

### 2026-11-09

- Типографика: роли h1–h6, t1–t4 и кнопки берут размер из `fluid`/`clamp` между mobile и desktop (768–1440). Line-height ролей — `1.3`. Лесенка шрифтов `from(md)` убрана. Header 6 — Bold, caption (t4) на desktop — 14. Лесенка Hero title/mark/description не менялась.
- Сырые `font-size: Npx` посажены на роли шкалы. Цифра 404 (100/140) вне шкалы, оставлена как есть.
- Курсы валют на паузе. Следующий раздел — Private Banking.

### 2026-11-04

- FormFlow **принят**: `fields→sms→result`, context вместо function-props, zod, mock API, stub `123456`, демо `/ui`.
- Следующее: блок курсов `#rates` + модалка брони на FormFlow.

### 2026-11-03

- Курсы валют / бронь: эталон — `bank_source` (`ind-homepage`), не текущий прод; фазы: FormFlow+mock → блок `#rates` + модалка (без реального submit).
- FormFlow MVP (старт): shared steps, zod, stub SMS, mock API + `?mock=error`.
- Калькулятор вклада **принят**: фича `DepositCalculator`, UI-kit + `depo.json`, тексты из `home.json`.
- Расчёт дохода по подходу calcDohod (LWD/ED); доходность из фактического income; дата старта с сервера (МСК).
- Тогглер капитализации: whitelist `rub:cifra`; ChipRadio/Field для срока; overflow чипов на мобиле.

### 2026-10-31

- `next` и `eslint-config-next`: 16.3.8 → 16.4.3 (патч октябрьских advisory, в т.ч. CVE-2026-94482).
- UI-kit калькулятора **принят** (Switch…RangeField, Tooltip); следующий шаг — сборка калькулятора вклада.
- RangeField: валюта в одном value с суммой; Backspace по ₽/пробелу → удаление цифры (`reconcileAmountDigits`).
- Tooltip: hover / click (Popover), крестик, `--tooltip-bg`; helpers `amountFormat`, `formatPeriod`; стенд `/ui`.

### 2026-10-22

- Популярные продукты на главной ФЛ и ЮЛ: `CardLink`, картинки, сетка с 1200 px.
- Hover карточки в тёмной теме красит текст в `--text-dark`.
- У корпоративного баннера описание-список. Контейнер держит 1200 px контента, padding снаружи.

### 2026-10-21

- Button приведён к макету DS: размеры large / medium / small с брейкпоинтом 768, цвета dark и error, hover-оверлеи, loading-спиннер.
- Hover кнопки снова плавный: оверлей проявляется за 0.3s.
- CTA в HeroBanner идут через Button: в JSON `color` вместо `className`, `action: blank` открывает новую вкладку, на зелёных баннерах кнопка белая.

### 2026-10-15

- Hero пересобран: `Hero` → `HeroBanner` / `HeroSlider` / `HeroInform` (Swiper, sync inform, autoplay, progress).
- Контент hero главной: 11 слайдов + desktop-ассеты.
- Добавлены Cursor rules/skills (`hero-swiper`, `git-pr-prep`, `prod-content-migrate`, `focused-agent-chat`).
- Заведён этот roadmap как SOT.

## Как обновлять (для агента)

После завершения задачи в чате:

1. Поставь статусы `done` / `wip` / `todo` в таблицах.
2. Перепиши **Next** (1–3 пункта, конкретные).
3. Добавь 1–5 буллетов в **Changelog** с датой.
4. Обнови строку «Обновлено: YYYY-MM-DD» вверху.
5. Не раздувай файл историей переписок — только факты и следующие шаги.
