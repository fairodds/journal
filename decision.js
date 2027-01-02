/* ===== «Решение» и «Нелогичный кф» (добавлено 26.11.26; калькулятор голов: вето на ТМ, сигнал на ТБ; вкладка «✅ Решения» — 01.12.26;
   05.12.26: матмодель только с той же парой категорий, ОЗ-Да убран из решений) =====
   Подключается в index.html одной строкой после блока языков.
   Работает поверх DATA, COLS, VIEWS, render() основной страницы.
   ИЗМЕНЕНО 13.12.26: «Проверка по дню» — по дню недели Израиля (_dn0), как и раньше:
   tz.js показывает время в выбранном часовом поясе, а расчёт от пояса не зависит. */
(function(){
'use strict';

/* ---------- переводы ---------- */
Object.assign(TXD, {
  'Решение': ['Рішення', 'Decision'],
  'Подсказка по базе, не совет ставить': ['Підказка за базою, не порада ставити', 'A hint from the database, not advice to bet'],
  'Закрыть': ['Закрити', 'Close'],
  "Итог по тоталу": ["Підсумок за тоталом", "Total summary"],
  "Итог по тоталу:": ["Підсумок за тоталом:", "Total summary:"],
  "направление": ["напрям", "direction"],
  "Направление": ["Напрям", "Direction"],
  "среднее 5 пробивок": ["середнє 5 пробивок", "average of 5 checks"],
  "среднее 5 пробивок по НБА": ["середнє 5 пробивок по НБА", "average of 5 checks, NBA only"],
  "среднее 5 пробивок без НБА": ["середнє 5 пробивок без НБА", "average of 5 checks, without NBA"],
  "мало матчей": ["мало матчів", "too few matches"],
  "без НБА": ["без НБА", "without NBA"],
  "Внизу «Решения»: средний тотал по пяти пробивкам рядом с линией бука. Считается, только когда в каждой пробивке есть не меньше 5 матчей. НБА считается только по матчам НБА, остальной баскетбол — без НБА. На «ДА» и «НЕТ» не влияет.": ["Унизу «Рішення»: середній тотал за п’ятьма пробивками поруч із лінією бука. Рахується, лише коли в кожній пробивці є щонайменше 5 матчів. НБА рахується лише за матчами НБА, решта баскетболу — без НБА. На «ТАК» і «НІ» не впливає.", "At the bottom of «Decision»: the average total over the five checks next to the bookmaker’s line. It is counted only when every check has at least 5 matches. NBA is counted on NBA matches only, other basketball without NBA. It does not affect «YES» or «NO»."],
  "Среднее выше линии — ТБ, ниже — ТМ. Зелёным — когда расхождение большое: в футболе среднее 3.0 и выше, в НБА 5 очков и больше, в остальном баскетболе ниже линии на 3 очка и больше. Калькулятор голов считает по-другому, поэтому иногда с итогом расходится.": ["Середнє вище за лінію — ТБ, нижче — ТМ. Зеленим — коли розбіжність велика: у футболі середнє 3.0 і вище, у НБА 5 очок і більше, у решті баскетболу нижче за лінію на 3 очки і більше. Калькулятор голів рахує інакше, тому іноді з підсумком розходиться.", "Average above the line — over, below — under. Green means a big gap: in football an average of 3.0 or more, in the NBA 5 points or more, in other basketball 3 points or more below the line. The goals calculator works differently, so it sometimes disagrees with the summary."],
  'НБА': ['НБА', 'NBA'],
  '🧩 Нелогичный кф': ['🧩 Нелогічний кф', '🧩 Illogical odds'],
  'Нелогичный кф': ['Нелогічний кф', 'Illogical odds'],
  'Итог': ['Підсумок', 'Result'],
  'Вид': ['Вид', 'Sport'],
  'ДА': ['ТАК', 'YES'], 'НЕТ': ['НІ', 'NO'],
  'возврат': ['повернення', 'refund'], 'зашло ✓': ['зайшло ✓', 'won ✓'], 'не зашло ✕': ['не зайшло ✕', 'lost ✕'],
  'Дополнительные:': ['Додаткові:', 'Additional:'],
  'обязательная': ["обов'язкова", 'required'], 'дополнительная': ['додаткова', 'additional'],
  'матч.': ['матч.', 'm.'], '— мало матчей': ['— мало матчів', '— too few matches'],
  'Рынок': ['Ринок', 'Market'], 'кф': ['кф', 'odds'], 'Зашло': ['Зайшло', 'Won'],
  'На усмотрение — в решении не учитывается': ['На розсуд — у рішенні не враховується', 'Optional — not counted in the decision'],
  'Ожидаемый тотал:': ['Очікуваний тотал:', 'Expected total:'], 'линия': ['лінія', 'line'],
  'Четверти:': ['Чверті:', 'Quarters:'], 'Голов в среднем:': ['Голів у середньому:', 'Avg goals:'],
  '1ч': ['1ч', 'Q1'], '2ч': ['2ч', 'Q2'], '3ч': ['3ч', 'Q3'], '4ч': ['4ч', 'Q4'],
  'Коридор + категория + маржа': ['Коридор + категорія + маржа', 'Corridor + category + margin'],
  'Матмодель + маржа': ['Матмодель + маржа', 'Math model + margin'],
  'Коридор + чемпионат': ['Коридор + чемпіонат', 'Corridor + league'],
  'Категория + весы': ['Категорія + ваги', 'Category + scales'],
  'Тотал + маржа': ['Тотал + маржа', 'Total + margin'],
  'точный коридор + пара + маржа': ['точний коридор + пара + маржа', 'exact corridor + pair + margin'],
  'без маржи': ['без маржі', 'no margin'],
  'шире коридор ±12%': ['ширший коридор ±12%', 'wider corridor ±12%'],
  'только П1/П2 ±20%': ['лише П1/П2 ±20%', '1/2 only ±20%'],
  'ещё шире ±25%': ['ще ширше ±25%', 'even wider ±25%'],
  'полная матмодель + маржа': ['повна матмодель + маржа', 'full math model + margin'],
  'без ОЗ': ['без ОЗ', 'no BTTS'], 'без ОЗ и ТМ/ТБ': ['без ОЗ і ТМ/ТБ', 'no BTTS and U/O'],
  'матмодель (П1, П2, фора, Ф1, Ф2) + маржа': ['матмодель (П1, П2, фора, Ф1, Ф2) + маржа', 'math model (1, 2, handicap, AH1, AH2) + margin'],
  'без кф фор': ['без кф фор', 'no handicap odds'],
  'точный коридор + чемпионат': ['точний коридор + чемпіонат', 'exact corridor + league'],
  'коридор ±12% + чемпионат': ['коридор ±12% + чемпіонат', 'corridor ±12% + league'],
  'только П1/П2 ±20% + чемпионат': ['лише П1/П2 ±20% + чемпіонат', '1/2 only ±20% + league'],
  'коридор ±25% + чемпионат': ['коридор ±25% + чемпіонат', 'corridor ±25% + league'],
  'пара + весы ±2%': ['пара + ваги ±2%', 'pair + scales ±2%'],
  'пара + направление линии': ['пара + напрямок лінії', 'pair + line direction'],
  'соотношение сил + направление': ['співвідношення сил + напрямок', 'strength ratio + direction'],
  'кф ТМ/ТБ2.5 + маржа ±0.5': ['кф ТМ/ТБ2.5 + маржа ±0.5', 'U/O2.5 odds + margin ±0.5'],
  'кф ТМ/ТБ2.5 + маржа ±1': ['кф ТМ/ТБ2.5 + маржа ±1', 'U/O2.5 odds + margin ±1'],
  'кф ТМ/ТБ2.5 ±5% + маржа ±1': ['кф ТМ/ТБ2.5 ±5% + маржа ±1', 'U/O2.5 odds ±5% + margin ±1'],
  'линия тотала ±1 + маржа ±0.5': ['лінія тоталу ±1 + маржа ±0.5', 'total line ±1 + margin ±0.5'],
  'линия ±3 + маржа ±0.5': ['лінія ±3 + маржа ±0.5', 'line ±3 + margin ±0.5'],
  'линия ±3 + маржа ±1': ['лінія ±3 + маржа ±1', 'line ±3 + margin ±1'],
  'Тоже в плюсе:': ['Теж у плюсі:', 'Also in profit:'],
  'Калькулятор голов': ['Калькулятор голів', 'Goals calculator'],
  '✅ Решения': ['✅ Рішення', '✅ Decisions'],
  'Итог дня': ['Підсумок дня', 'Day total'], 'Вчера, сегодня, завтра': ['Учора, сьогодні, завтра', 'Yesterday, today, tomorrow'],
  'сыграно': ['зіграно', 'played'], 'зашло': ['зайшло', 'won'], 'итог': ['підсумок', 'total'],
  'Решения': ['Рішення', 'Decisions'], 'Калькулятор ТБ': ['Калькулятор ТБ', 'Calculator Over'], 'Решения считаются…': ['Рішення рахуються…', 'Calculating decisions…'],
  'Вкладка «✅ Решения»': ['Вкладка «✅ Рішення»', 'The «✅ Decisions» tab'],
  'Все матчи футбола и баскетбола за вчера, сегодня и завтра, где «Решение» даёт «ДА», и футбольные матчи с сигналом калькулятора на ТБ (🧮). Прогноз с кф, итог (✓ и прибыль по кф или ✕ −1) и кнопка «Решение» с пробивками. Над таблицей — итог по выбранному дню отдельно для решений и для калькулятора.':
    ['Усі матчі футболу й баскетболу за вчора, сьогодні й завтра, де «Рішення» дає «ТАК», і футбольні матчі із сигналом калькулятора на ТБ (🧮). Прогноз із кф, підсумок (✓ і прибуток за кф або ✕ −1) і кнопка «Рішення» з пробивками. Над таблицею — підсумок за вибраний день окремо для рішень і для калькулятора.',
     'All football and basketball matches for yesterday, today and tomorrow where «Decision» says «YES», and football matches with a calculator Over signal (🧮). The pick with odds, the outcome (✓ and profit at the odds or ✕ −1) and the «Decision» button with the checks. Above the table — the total for the chosen day, separately for decisions and for the calculator.'],
  'Вид': ['Вид', 'Sport'],
  'ТМ — обязательная, ТБ — отдельный сигнал': ['ТМ — обов’язкова, ТБ — окремий сигнал', 'Under — required, Over — separate signal'],
  'Калькулятор:': ['Калькулятор:', 'Calculator:'],
  'ТМ в решение не идёт': ['ТМ у рішення не йде', 'Under is left out of the decision'],
  'ожидаемый счёт': ['очікуваний рахунок', 'expected score'], 'тотал': ['тотал', 'total'],
  'бук': ['бук', 'book'], 'наш': ['наш', 'ours'], 'разн.': ['різн.', 'diff.'],
  'Калькулятор загружается…': ['Калькулятор завантажується…', 'Calculator is loading…'],
  'Калькулятор не загрузился': ['Калькулятор не завантажився', 'Calculator failed to load'],
  'Этой лиги нет в калькуляторе': ['Цієї ліги немає в калькуляторі', 'This league is not in the calculator'],
  'Команды нет в калькуляторе (новичок лиги)': ['Команди немає в калькуляторі (новачок ліги)', 'Team is not in the calculator (new to the league)'],
  '⚠ У одной из команд меньше 3 сезонов в лиге — ТМ в решение не идёт, сигнала на ТБ нет.': ['⚠ В однієї з команд менше 3 сезонів у лізі — ТМ у рішення не йде, сигналу на ТБ немає.', '⚠ One of the teams has fewer than 3 seasons in the league — Under is left out, no Over signal.'],
  'ТБ: ✓ — бук выше нашего кф, это отдельный сигнал калькулятора (строка 🧮 выше); в решение не вмешивается. ТМ: ✕ — бук ниже нашего, рынок снят; «—» — не мешает.': ['ТБ: ✓ — бук вище за наш кф, це окремий сигнал калькулятора (рядок 🧮 вище); у рішення не втручається. ТМ: ✕ — бук нижче за наш, ринок знято; «—» — не заважає.', 'Over: ✓ — book above our odds, a separate calculator signal (🧮 line above); does not interfere with the decision. Under: ✕ — book below ours, market dropped; «—» — no objection.'],
  'Только футбол. На ТМ2.5 и ТМ3 — обязательная пробивка, только против: если кф бука ниже честного кф калькулятора, рынок снят; если команды нет в калькуляторе или у неё меньше 3 сезонов в лиге — ТМ тоже в решение не идёт. На ТБ2.5 и ТБ3 — отдельный сигнал: если кф бука выше честного, в блоке «Тотал + маржа» строка «🧮 Калькулятор»; в решение пробивок не вмешивается. На П1, Х, П2 и ОЗ не влияет.':
    ['Лише футбол. На ТМ2.5 і ТМ3 — обов’язкова пробивка, лише проти: якщо кф бука нижчий за чесний кф калькулятора, ринок знято; якщо команди немає в калькуляторі або в неї менше 3 сезонів у лізі — ТМ теж у рішення не йде. На ТБ2.5 і ТБ3 — окремий сигнал: якщо кф бука вищий за чесний, у блоці «Тотал + маржа» рядок «🧮 Калькулятор»; у рішення пробивок не втручається. На П1, Х, П2 і ОЗ не впливає.',
     'Football only. On Under 2.5 and Under 3 it is a required check that can only veto: if the book’s odds are below the calculator’s fair odds, the market is dropped; if a team is not in the calculator or has fewer than 3 seasons in the league, Under is left out too. On Over 2.5 and Over 3 it is a separate signal: if the book’s odds are above fair, a «🧮 Calculator» line appears in the «Total + margin» block; it does not interfere with the checks’ decision. It does not affect 1, X, 2 or BTTS.'],
  'худший ROI': ['найгірший ROI', 'worst ROI'],
  'Проверка по паре': ['Перевірка за парою', 'Pair check'],
  '✕ — рынок отсеян: та же пара в минусе': ['✕ — ринок відсіяно: та сама пара в мінусі', '✕ — market dropped: same pair is in loss'],
  '— меньше 3, не применяется': ['— менше 3, не застосовується', '— fewer than 3, not applied'],
  'Тоже в плюсе': ['Теж у плюсі', 'Also in profit'],
  'Если в обеих обязательных пробивках в плюсе несколько рынков, в «ДА» идёт тот, у которого лучше худший из двух ROI. Остальные показаны строкой «Тоже в плюсе».':
    ['Якщо в обох обов’язкових пробивках у плюсі кілька ринків, у «ТАК» іде той, у якого кращий найгірший із двох ROI. Решта показані рядком «Теж у плюсі».',
     'If several markets are in profit in both required checks, «YES» goes to the one with the better worst of the two ROIs. The rest are shown in the «Also in profit» line.'],
  'В «Матмодели + маржа» отдельно проверяются матчи с той же парой категорий: хозяева – гости, Г — гранд, С — середняк, А — аутсайдер (например, С–А). Если таких матчей не меньше 3 и рынок там в минусе, он отсеивается (помечен ✕). Плюс — зелёным, минус — красным.':
    ['У «Матмоделі + маржа» окремо перевіряються матчі з тією самою парою категорій: господарі – гості, Г — гранд, С — середняк, А — аутсайдер (наприклад, С–А). Якщо таких матчів не менше 3 і ринок там у мінусі, його відсіяно (позначено ✕). Плюс — зеленим, мінус — червоним.',
     'In «Math model + margin» matches with the same category pair are checked separately: home – away, G — grand, M — middle, O — outsider (e.g. M–O). If there are at least 3 such matches and the market is in loss there, it is dropped (marked ✕). Profit is green, loss is red.'],
  'Проверка по дню': ['Перевірка за днем', 'Day check'],
  'пн': ['пн', 'Mon'], 'вт': ['вт', 'Tue'], 'ср': ['ср', 'Wed'], 'чт': ['чт', 'Thu'], 'пт': ['пт', 'Fri'], 'сб': ['сб', 'Sat'], 'вс': ['нд', 'Sun'],
  'Г': ['Г', 'G'], 'С': ['С', 'M'], 'А': ['А', 'O'],
  /* «Как читать» */
  'Кнопка «Решение»': ['Кнопка «Рішення»', 'The «Decision» button'],
  'Итог': ['Підсумок', 'Result'],
  'Пробивки 1 и 2': ['Пробивки 1 і 2', 'Checks 1 and 2'],
  'Категория в матмодели': ['Категорія в матмоделі', 'Category in the math model'],
  'Матмодель берёт только матчи с той же парой категорий, что и сегодняшний матч (хозяева – гости). Рынок «Обе забьют» в решения не входит.': ['Матмодель бере лише матчі з тією самою парою категорій, що й сьогоднішній матч (господарі – гості). Ринок «Обидві заб’ють» у рішення не входить.', 'The math model only takes matches with the same category pair as today’s match (home – away). The «Both teams to score» market is not part of decisions.'],
  'Пробивки 3–5': ['Пробивки 3–5', 'Checks 3–5'],
  'Шаг и матчи': ['Крок і матчі', 'Step and matches'],
  'Таблица': ['Таблиця', 'Table'],
  'Тотал': ['Тотал', 'Total'],
  'Сыгранные': ['Зіграні', 'Played'],
  'Сверху — итог. «ДА — рынок и кф»: обе обязательные пробивки нашли не меньше 5 похожих матчей, и этот рынок в обеих в плюсе. «НЕТ» — ставки нет.':
    ['Угорі — підсумок. «ТАК — ринок і кф»: обидві обов’язкові пробивки знайшли не менше 5 схожих матчів, і цей ринок в обох у плюсі. «НІ» — ставки немає.',
     'At the top is the outcome. «YES — market and odds»: both required checks found at least 5 similar matches and this market is in profit in both. «NO» — no bet.'],
  'Обязательные: «Коридор + категория + маржа» и «Матмодель + маржа». Решение принимают только они.':
    ['Обов’язкові: «Коридор + категорія + маржа» і «Матмодель + маржа». Рішення ухвалюють лише вони.',
     'Required: «Corridor + category + margin» and «Math model + margin». Only they make the decision.'],
  'Дополнительные: «Коридор + чемпионат», «Категория + весы» и «Тотал + маржа» (только тоталы). Это уточнение на ваше усмотрение, в решение не входят.':
    ['Додаткові: «Коридор + чемпіонат», «Категорія + ваги» і «Тотал + маржа» (лише тотали). Це уточнення на ваш розсуд, у рішення не входять.',
     'Additional: «Corridor + league», «Category + scales» and «Total + margin» (totals only). A refinement at your discretion, not part of the decision.'],
  'Серая строка под названием — на каком шаге остановился поиск и сколько матчей нашлось. Если похожих матчей меньше 5, условия по шагам расширяются; бледная карточка — матчей всё равно мало.':
    ['Сірий рядок під назвою — на якому кроці зупинився пошук і скільки матчів знайшлося. Якщо схожих матчів менше 5, умови по кроках розширюються; бліда картка — матчів однаково мало.',
     'The grey line under the title — at which step the search stopped and how many matches were found. With fewer than 5 similar matches the conditions widen step by step; a faded card means there are still too few.'],
  'Рынок, кф сегодня, «Зашло» — сколько выиграло из скольких, ROI — сколько дал бы этот кф на найденных матчах. Зелёный — плюс, красный — минус.':
    ['Ринок, кф сьогодні, «Зайшло» — скільки виграло зі скількох, ROI — скільки дав би цей кф на знайдених матчах. Зелений — плюс, червоний — мінус.',
     'Market, today’s odds, «Won» — how many won out of how many, ROI — what these odds would have returned on the matches found. Green — profit, red — loss.'],
  'В футболе — сколько голов в среднем в найденных матчах; в баскетболе — ожидаемый тотал (рядом линия бука) и средние очки по четвертям.':
    ['У футболі — скільки голів у середньому в знайдених матчах; у баскетболі — очікуваний тотал (поруч лінія бука) і середні очки по чвертях.',
     'In football — average goals in the matches found; in basketball — expected total (next to the bookmaker’s line) and average points per quarter.'],
  'Для сыгранного матча считаются только матчи, сыгранные раньше него, и показан итог. База пока небольшая — смотрите на число матчей рядом с каждым результатом. Это статистика, а не гарантия.':
    ['Для зіграного матчу рахуються лише матчі, зіграні раніше за нього, і показано підсумок. База поки невелика — дивіться на кількість матчів біля кожного результату. Це статистика, а не гарантія.',
     'For a played match only matches played before it are counted, and the outcome is shown. The base is still small — look at the number of matches next to each result. This is statistics, not a guarantee.'],
  'Метка 🧩': ['Мітка 🧩', 'The 🧩 mark'],
  'Весы': ['Ваги', 'Scales'],
  'Когда метки нет': ['Коли мітки немає', 'When there is no mark'],
  'Вкладка': ['Вкладка', 'Tab'],
  'Место в таблице не соответствует кф: бук делает фаворитом команду, которая стоит в таблице ниже соперника минимум на 2 места и при этом не сильнее его по категории. Рядом — за кого бук: П1 или П2. Порога по кф нет — насколько перекос сильный, решаете сами.':
    ['Місце в таблиці не відповідає кф: бук робить фаворитом команду, яка стоїть у таблиці нижче за суперника щонайменше на 2 місця і при цьому не сильніша за нього за категорією. Поруч — за кого бук: П1 або П2. Порогу за кф немає — наскільки перекіс сильний, вирішуєте самі.',
     'The table position does not match the odds: the bookmaker makes the favourite a team that is at least 2 places lower in the table and not stronger by category. Next to it — whom the bookmaker backs: 1 or 2. There is no odds threshold — you decide how strong the skew is.'],
  'Это не ставка против бука: бук, похоже, знает больше (травмы, составы), и мы смотрим в его сторону. Если весы уходят от фаворита бука (бук сам отступает), матч пропускаем.':
    ['Це не ставка проти бука: бук, схоже, знає більше (травми, склади), і ми дивимось у його бік. Якщо ваги йдуть від фаворита бука (бук сам відступає), матч пропускаємо.',
     'It is not a bet against the bookmaker: he seems to know more (injuries, line-ups), and we look his way. If the scales move away from the bookmaker’s favourite (he backs off), the match is skipped.'],
  'Если кф П1 и П2 почти равны (разница меньше 0.15), если в таблице ещё нет мест и в еврокубках — места из разных лиг не сравниваются.':
    ['Якщо кф П1 і П2 майже рівні (різниця менше 0.15), якщо в таблиці ще немає місць і в єврокубках — місця з різних ліг не порівнюються.',
     'If the 1 and 2 odds are almost equal (difference under 0.15), if the table has no positions yet, and in European cups — places from different leagues are not compared.'],
  'Вкладка «🧩 Нелогичный кф» показывает такие матчи футбола и баскетбола вместе. Колонка «Итог»: ✓ и прибыль по кф фаворита бука или ✕ −1.':
    ['Вкладка «🧩 Нелогічний кф» показує такі матчі футболу й баскетболу разом. Колонка «Підсумок»: ✓ і прибуток за кф фаворита бука або ✕ −1.',
     'The «🧩 Illogical odds» tab shows such football and basketball matches together. The «Result» column: ✓ and profit at the bookmaker’s favourite odds, or ✕ −1.']
});

/* ---------- общие помощники ---------- */
const RKW = {'гранд':0, 'середняк':1, 'аутсайдер':2};
const LG0 = r => (r._o ? r._o.ch : r.ch);
const EC = r => /UEFA|Лига чемпионов|Лига Европы|Лига конференций/i.test(LG0(r));
const pos = v => { const n = parseInt(v, 10); return isNaN(n) ? null : n; };
const sp = r => r.sp === 'b' ? 'b' : 'f';
const inBase = r => r.sp === 'b' || (r.sp === 'f' && !!r.el);
const QTR = r => { if (r.sp !== 'b' || !r.h1) return null; const q = String(r.h1).split(/,\s*/).map(x => { const m = x.match(/(\d+)\s*[-:]\s*(\d+)/); return m ? +m[1] + +m[2] : null; }); return q.length >= 4 && q.slice(0, 4).every(x => x != null) ? q.slice(0, 4) : null; };

/* ---------- 🧩 нелогичный кф ---------- */
function ILL(r){
  if (!inBase(r) || r.p1 == null || r.p2 == null || EC(r)) return null;
  const cH = RKW[r.ch_], cA = RKW[r.ca]; if (cH == null || cA == null) return null;
  if (Math.abs(r.p1 - r.p2) < 0.15) return null;
  const h = r.p1 < r.p2, cF = h ? cH : cA, cO = h ? cA : cH;
  const pF = pos(h ? r.ph : r.pa), pO = pos(h ? r.pa : r.ph); if (pF == null || pO == null) return null;
  const s = SHIFT(r), away = s != null && s !== 0 && Math.sign(s) !== (h ? 1 : -1);
  return cF >= cO && pF >= pO + 2 && !away ? (h ? 'П1' : 'П2') : null;
}
function ILLRES(r){
  const side = ILL(r), g = goals(r); if (!side || !g) return null;
  const k = side === 'П1' ? r.p1 : r.p2, ok = side === 'П1' ? g[0] > g[1] : g[1] > g[0];
  return ok ? {w:true, t:'✓ +' + (k - 1).toFixed(2)} : {w:false, t:'✕ −1'};
}

/* ---------- пробивки ---------- */
const MKD = {f:[['p1','П1'],['x','Х'],['p2','П2'],['tm','ТМ2.5'],['tb','ТБ2.5'],['tm3','ТМ3'],['tb3','ТБ3']],   // ОЗ-Нет убран 01.12.26, ОЗ-Да — 05.12.26
             b:[['p1','П1'],['p2','П2'],['bf1','Ф1'],['bf2','Ф2'],['btb','ТБ'],['btm','ТМ']]};
const TOT = new Set(['tm','tb','tm3','tb3','btb','btm']);
const REQ = [0, 1];   // обязательные: коридор + категория + маржа, матмодель + маржа
const tenth = (a, b) => a != null && b != null && Math.floor(a * 10 + 1e-6) === Math.floor(b * 10 + 1e-6);
const near = (a, b, k) => a != null && b != null && Math.abs(a - b) <= b * k;
const fl = (a, b) => a != null && b != null && Math.floor(a) === Math.floor(b);
const pair = (r, m) => r.ch_ === m.ch_ && r.ca === m.ca;
const CL = {'гранд':'Г', 'середняк':'С', 'аутсайдер':'А'};
const PL = m => CL[m.ch_] && CL[m.ca] ? ` ${S(CL[m.ch_])}–${S(CL[m.ca])}` : '';   // пара категорий: хозяева–гости
const rel = r => { const a = RKW[r.ch_], b = RKW[r.ca]; return a == null || b == null ? '?' : a < b ? 's' : a > b ? 'w' : 'e'; };
const dir = v => Math.sign(v || 0);
const mgN = (r, m, d) => r.mg != null && m.mg != null && Math.abs(r.mg - m.mg) <= d;
function ladders(s, m){
  const mg1 = r => mgN(r, m, 1), lg = r => LG0(r) === LG0(m);
  const P1 = s === 'f' ? [
    ['точный коридор + пара + маржа', r => tenth(r.p1, m.p1) && tenth(r.x, m.x) && tenth(r.p2, m.p2) && pair(r, m) && mg1(r)],
    ['без маржи', r => tenth(r.p1, m.p1) && tenth(r.x, m.x) && tenth(r.p2, m.p2) && pair(r, m)],
    ['шире коридор ±12%', r => near(r.p1, m.p1, .12) && near(r.x, m.x, .12) && near(r.p2, m.p2, .12) && pair(r, m)],
    ['только П1/П2 ±20%', r => near(r.p1, m.p1, .2) && near(r.p2, m.p2, .2) && pair(r, m)]] : [
    ['точный коридор + пара + маржа', r => tenth(r.p1, m.p1) && tenth(r.p2, m.p2) && pair(r, m) && mg1(r)],
    ['без маржи', r => tenth(r.p1, m.p1) && tenth(r.p2, m.p2) && pair(r, m)],
    ['шире коридор ±12%', r => near(r.p1, m.p1, .12) && near(r.p2, m.p2, .12) && pair(r, m)],
    ['ещё шире ±25%', r => near(r.p1, m.p1, .25) && near(r.p2, m.p2, .25) && pair(r, m)]];
  const mmF = (r, oz, tt) => fl(r.p1, m.p1) && fl(r.x, m.x) && fl(r.p2, m.p2) && (!tt || (fl(r.tm, m.tm) && fl(r.tb, m.tb) && fl(r.tm3, m.tm3))) && (!oz || fl(r.oz, m.oz));
  const flB = r => r.bfl != null && m.bfl != null && Math.trunc(r.bfl) === Math.trunc(m.bfl);
  /* 05.12.26: матмодель берёт только матчи с той же парой категорий (хозяева–гости).
     Проверка на базе сайта (каждый матч — только по сыгранным раньше): без пары −11.5% на 634 «ДА», с парой −6.2% на 354. */
  const P2 = s === 'f' ? [
    ['полная матмодель + маржа', r => mmF(r, 1, 1) && mg1(r) && pair(r, m)],
    ['без ОЗ', r => mmF(r, 0, 1) && mg1(r) && pair(r, m)],
    ['без ОЗ и ТМ/ТБ', r => mmF(r, 0, 0) && mg1(r) && pair(r, m)],
    ['без маржи', r => mmF(r, 0, 0) && pair(r, m)]] : [
    ['матмодель (П1, П2, фора, Ф1, Ф2) + маржа', r => fl(r.p1, m.p1) && fl(r.p2, m.p2) && flB(r) && fl(r.bf1, m.bf1) && fl(r.bf2, m.bf2) && mg1(r) && pair(r, m)],
    ['без кф фор', r => fl(r.p1, m.p1) && fl(r.p2, m.p2) && flB(r) && mg1(r) && pair(r, m)],
    ['без маржи', r => fl(r.p1, m.p1) && fl(r.p2, m.p2) && flB(r) && pair(r, m)]];
  const P5 = s === 'f' ? [
    ['точный коридор + чемпионат', r => lg(r) && tenth(r.p1, m.p1) && tenth(r.x, m.x) && tenth(r.p2, m.p2)],
    ['коридор ±12% + чемпионат', r => lg(r) && near(r.p1, m.p1, .12) && near(r.x, m.x, .12) && near(r.p2, m.p2, .12)],
    ['только П1/П2 ±20% + чемпионат', r => lg(r) && near(r.p1, m.p1, .2) && near(r.p2, m.p2, .2)]] : [
    ['точный коридор + чемпионат', r => lg(r) && tenth(r.p1, m.p1) && tenth(r.p2, m.p2)],
    ['коридор ±12% + чемпионат', r => lg(r) && near(r.p1, m.p1, .12) && near(r.p2, m.p2, .12)],
    ['коридор ±25% + чемпионат', r => lg(r) && near(r.p1, m.p1, .25) && near(r.p2, m.p2, .25)]];
  const sm = SHIFT(m) || 0, d = dir(sm);
  const P3 = [
    ['пара + весы ±2%', r => pair(r, m) && dir(SHIFT(r)) === d && Math.abs((SHIFT(r) || 0) - sm) <= 2],
    ['пара + направление линии', r => pair(r, m) && dir(SHIFT(r)) === d],
    ['соотношение сил + направление', r => rel(r) === rel(m) && rel(m) !== '?' && dir(SHIFT(r)) === d]];
  const P4 = s === 'f' ? [
    ['кф ТМ/ТБ2.5 + маржа ±0.5', r => tenth(r.tm, m.tm) && tenth(r.tb, m.tb) && mgN(r, m, .5)],
    ['кф ТМ/ТБ2.5 + маржа ±1', r => tenth(r.tm, m.tm) && tenth(r.tb, m.tb) && mg1(r)],
    ['кф ТМ/ТБ2.5 ±5% + маржа ±1', r => near(r.tm, m.tm, .05) && near(r.tb, m.tb, .05) && mg1(r)]] : [
    ['линия тотала ±1 + маржа ±0.5', r => r.btl != null && m.btl != null && Math.abs(r.btl - m.btl) <= 1 && mgN(r, m, .5)],
    ['линия ±3 + маржа ±0.5', r => r.btl != null && m.btl != null && Math.abs(r.btl - m.btl) <= 3 && mgN(r, m, .5)],
    ['линия ±3 + маржа ±1', r => r.btl != null && m.btl != null && Math.abs(r.btl - m.btl) <= 3 && mg1(r)]];
  return [['Коридор + категория + маржа', P1], ['Матмодель + маржа', P2], ['Коридор + чемпионат', P5], ['Категория + весы', P3], ['Тотал + маржа', P4]];
}
function won(s, mk, r){
  const g = goals(r), a = g[0], b = g[1], t = a + b;
  if (s === 'f') return {p1:a > b, x:a === b, p2:b > a, tm:t < 2.5, tb:t > 2.5, tm3:t === 3 ? null : t < 3, tb3:t === 3 ? null : t > 3, oz:a > 0 && b > 0, ozn:!(a > 0 && b > 0)}[mk];
  if (mk === 'p1') return a > b; if (mk === 'p2') return b > a;
  if (mk === 'bf1' || mk === 'bf2'){ if (r.bfl == null) return undefined; const v = a + r.bfl - b; return v === 0 ? null : mk === 'bf1' ? v > 0 : v < 0; }
  if (r.btl == null) return undefined; return t === r.btl ? null : mk === 'btb' ? t > r.btl : t < r.btl;
}
function stats(s, m, rows){
  const o = {};
  for (const [mk] of MKD[s]){ const k = m[mk]; if (!k) continue; let w = 0, n = 0;
    for (const r of rows){ const x = won(s, mk, r); if (x == null) continue; n++; if (x) w++; }
    o[mk] = {w, n, roi: n ? (w * (k - 1) - (n - w)) / n * 100 : null}; }
  return o;
}
function probe(s, m){
  const hist = DATA.filter(r => inBase(r) && sp(r) === s && r !== m && goals(r) && r.ts < m.ts);
  return ladders(s, m).map(([name, steps], i) => {
    let rows = [], step = steps[steps.length - 1][0], ok = false;
    for (const [lab, f] of steps){ rows = hist.filter(f); step = lab; if (rows.length >= 5){ ok = true; break; } }
    const st = stats(s, m, rows);
    if (i === 1){ const same = rows.filter(r => pair(r, m)); st._pairN = same.length; if (same.length >= 3) st._pair = stats(s, m, same);
      if (m._dn0 || m.dn){ const sd = rows.filter(r => (r._dn0 || r.dn) === (m._dn0 || m.dn)); st._dayN = sd.length; if (sd.length >= 3) st._day = stats(s, m, sd); } }
    return {name, step, rows, ok, st, req: REQ.includes(i)};
  });
}
/* все рынки, прошедшие обе обязательные пробивки; главный — с лучшим худшим ROI,
   остальные идут в v.also (27.11.26: «Тоже в плюсе») */
function verdict(s, m, P){
  const PP = REQ.map(i => P[i]), all = [];
  if (PP.some(p => !p.ok)) return null;
  for (const [mk, lab] of MKD[s]){ if (!m[mk]) continue; let mn = 1e9, good = true;
    for (const p of PP){ const x = p.st[mk]; if (!x || x.n < 3){ good = false; continue; }
      if (x.roi <= 0) good = false; mn = Math.min(mn, x.roi);
      if (pairCut(p, mk)) good = false; }
    if (good && s === 'f' && CALCK.has(mk) && !calcOK(m, mk)) good = false;   // калькулятор — вето на ТМ2.5 / ТМ3
    if (good) all.push({mk, lab, mn, k:m[mk]}); }
  if (!all.length) return null;
  all.sort((a, b) => b.mn - a.mn);
  const best = all[0]; best.also = all.slice(1);
  return best;
}
/* проверка по паре в матмодели: ≥3 матча той же пары и рынок там в минусе → рынок отсеян */
function pairCut(p, mk){ const x = p.st._pair && p.st._pair[mk]; return !!(x && x.n >= 3 && x.roi < 0); }
const pct = v => v == null ? '—' : (v > 0 ? '+' : '') + Math.round(v) + '%';
const pc = v => v == null ? '' : v > 0 ? 'p' : 'n';
const avg = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : null;
const S = t => `<span>${t}</span>`;   // отдельный текстовый узел — так его переводит блок языков
/* ДОБАВЛЕНО 01.01.27 (Игорь): «Итог по тоталу» — отдельная строка, на ДА/НЕТ не влияет.
   Футбол: среднее 5 пробивок, 3.0+ → ТБ2.5. НБА: среднее 5 пробивок только по матчам НБА, отрыв от линии 5+ → ТБ/ТМ.
   Остальной баскетбол: среднее 5 пробивок по базе без НБА, ниже линии на 3+ → ТМ. Каждая пробивка — от 5 матчей. */
const NBA = r => LG0(r) === 'НБА';
/* матчи каждой из 5 пробивок для тотала: НБА — только по НБА, остальной баскетбол — без НБА; футбол — все */
function totRows(m){
  const s = sp(m), hist = DATA.filter(r => inBase(r) && sp(r) === s && r !== m && goals(r) && r.ts < m.ts && (s === 'f' || NBA(r) === NBA(m)));
  return ladders(s, m).map(([, steps]) => { let rows = [];
    for (const [, f] of steps){ rows = hist.filter(f); if (rows.length >= 5) break; }
    return rows; });
}
const TOTG = r => goals(r)[0] + goals(r)[1];
function totalSum(m, tr){
  const s = sp(m), eu = s === 'b' && !NBA(m), line = s === 'f' ? 2.5 : m.btl;
  if (line == null || (s === 'f' && (!m.tm || !m.tb))) return null;
  tr = tr || totRows(m);
  if (tr.some(a => a.length < 5)) return {s, line, few:true};
  const e = avg(tr.map(a => avg(a.map(TOTG)))), z = e - line;
  // 01.01.27 (Игорь): направление показываем всегда — выше линии ТБ, ниже ТМ; зелёным — по порогам: футбол 3.0+, НБА 5+, остальные ниже на 3+
  let mk = !z ? null : s === 'f' ? (z > 0 ? 'tb' : 'tm') : z > 0 ? 'btb' : 'btm';
  if (mk && !m[mk]) mk = null;
  const str = !!mk && (s === 'f' ? z >= .5 : eu ? z <= -3 : Math.abs(z) >= 5);
  return {s, line, e, mk, str, lab:eu ? 'среднее 5 пробивок без НБА' : s === 'b' ? 'среднее 5 пробивок по НБА' : 'среднее 5 пробивок'};
}
function totalRow(m, g, tr){
  const q = totalSum(m, tr); if (!q) return '';
  let h = `<div class="dts${q.str ? ' on' : ''}"><b>${S('Итог по тоталу:')}</b> `;
  if (q.few) return h + `${S('мало матчей')}</div>`;
  h += `${S(q.lab)} <b class="dtn">${q.e.toFixed(q.s === 'f' ? 2 : 1)}</b> · ${S('линия')} <b class="dtn">${q.line}</b>`;
  if (!q.mk) return h + '</div>';
  h += ' → ';
  if (!q.str) return h + `${S('направление')} <b class="dtk">${S(MKD[q.s].find(a => a[0] === q.mk)[1])}</b></div>`;
  const x = g ? won(q.s, q.mk, m) : undefined;
  return h + `<b class="dtk">${S(MKD[q.s].find(a => a[0] === q.mk)[1])} ${m[q.mk].toFixed(2)}</b>${g ? ' · ' + S(x == null ? 'возврат' : x ? 'зашло ✓' : 'не зашло ✕') : ''}</div>`;
}
function panel(m){
  const s = sp(m), P = probe(s, m), v = verdict(s, m, P), g = goals(m), TR = totRows(m);
  let h = '<div class="dverd">';
  h += v ? `<span class="dbig dyes">${S('ДА')} — ${S(v.lab)} ${v.k.toFixed(2)}</span>` : `<span class="dbig dno">${S('НЕТ')}</span>`;
  if (g){ const x = v ? won(s, v.mk, m) : undefined; h += `<span class="dres">${S('Счёт')} ${g[0]}:${g[1]}${v ? ' · ' + S(x == null ? 'возврат' : x ? 'зашло ✓' : 'не зашло ✕') : ''}</span>`; }
  if (v) h += `<span class="dhn">${S('Подсказка по базе, не совет ставить')}</span>`;   // ДОБАВЛЕНО 01.01.27 (Игорь): «Решение» — подсказка, расчёт не менялся
  if (v && v.also.length) h += `<span class="dres">${S('Тоже в плюсе:')} ${v.also.map(a => `${S(a.lab)} ${a.k.toFixed(2)} (${S('худший ROI')} <b class="p">${pct(a.mn)}</b>)`).join(' · ')}</span>`;
  if (v){ const ex = P.filter(p => !p.req && !(p.name === 'Тотал + маржа' && !TOT.has(v.mk))).map(p => { const x = p.st[v.mk]; return `${S(p.name)}: ${x && x.n ? `<b class="${pc(x.roi)}">${pct(x.roi)}</b> (${x.w}/${x.n})` : '—'}`; }).join(' · ');
    if (ex) h += `<span class="dres">${S('Дополнительные:')} ${ex}</span>`; }
  h += '</div><div class="dgrid">';
  for (const [pi, p] of P.entries()){
    h += `<div class="dpb${p.ok ? '' : ' dhint'}"><h4>${S(p.name)} <span class="dcat">${S(p.req ? 'обязательная' : 'дополнительная')}</span></h4>`;
    h += `<div class="dstep">${S(p.step)} · ${p.rows.length} ${S('матч.')}${p.ok ? '' : ' ' + S('— мало матчей')}</div>`;
    h += `<table><tr><th>${S('Рынок')}</th><th>${S('кф')}</th><th>${S('Зашло')}</th><th>ROI</th></tr>`;
    for (const [mk, lab] of MKD[s]){ const x = p.st[mk]; if (!x) continue; if (p.name === 'Тотал + маржа' && !TOT.has(mk)) continue;
      h += `<tr><td>${S(lab)}</td><td>${m[mk].toFixed(2)}</td><td>${x.w}/${x.n}</td><td class="${pc(x.roi)}">${pct(x.roi)}</td></tr>`; }
    h += '</table>';
    if (p.st._pairN != null){
      if (p.st._pair){
        const ls = MKD[s].filter(([mk]) => p.st._pair[mk] && p.st._pair[mk].n && !(p.name === 'Тотал + маржа' && !TOT.has(mk)))
          .map(([mk, lab]) => { const x = p.st._pair[mk], cut = pairCut(p, mk);
            return `${S(lab)} <b class="${pc(x.roi)}">${pct(x.roi)}</b> (${x.w}/${x.n})${cut ? ' ✕' : ''}`; }).join(' · ');
        h += `<div class="dtot">${S('Проверка по паре')}${PL(m)} · ${p.st._pairN} ${S('матч.')}: ${ls}<br><span class="dstep">${S('✕ — рынок отсеян: та же пара в минусе')}</span></div>`;
      } else h += `<div class="dstep">${S('Проверка по паре')}${PL(m)} · ${p.st._pairN} ${S('матч.')} ${S('— меньше 3, не применяется')}</div>`;
    }
    if (p.st._dayN != null){   // проверка по дню недели — только для сведения (27.11.26)
      if (p.st._day){
        const ls = MKD[s].filter(([mk]) => p.st._day[mk] && p.st._day[mk].n)
          .map(([mk, lab]) => { const x = p.st._day[mk]; return `${S(lab)} <b class="${pc(x.roi)}">${pct(x.roi)}</b> (${x.w}/${x.n})`; }).join(' · ');
        h += `<div class="dtot">${S('Проверка по дню')} ${S(m._dn0 || m.dn)} · ${p.st._dayN} ${S('матч.')}: ${ls}</div>`;
      } else h += `<div class="dstep">${S('Проверка по дню')} ${S(m._dn0 || m.dn)} · ${p.st._dayN} ${S('матч.')} ${S('— меньше 3, не применяется')}</div>`;
    }
    if (!p.req) h += `<div class="dstep">${S('На усмотрение — в решении не учитывается')}</div>`;
    if (p.rows.length){
      if (s === 'b'){ const T = TR[pi], few = T.length < 5, qs = few ? [] : T.map(QTR).filter(Boolean);   // 01.01.27: НБА отдельно от остальных
        h += `<div class="dtot">${S('Ожидаемый тотал:')} ${few ? S('мало матчей') : `<b>${avg(T.map(TOTG)).toFixed(1)}</b>`} (${S('линия')} ${m.btl == null ? '—' : m.btl}) · ${T.length} ${S('матч.')} ${S(NBA(m) ? 'НБА' : 'без НБА')}`;
        if (qs.length) h += `<br>${S('Четверти:')} ${[0,1,2,3].map(k => `${S((k + 1) + 'ч')} ${avg(qs.map(q => q[k])).toFixed(1)}`).join(' · ')} (${qs.length} ${S('матч.')})`;
        h += '</div>'; }
      else h += `<div class="dtot">${S('Голов в среднем:')} <b>${avg(p.rows.map(r => goals(r)[0] + goals(r)[1])).toFixed(2)}</b></div>`;
    }
    if (p.name === 'Тотал + маржа' && s === 'f') h += calcBox(m);   // калькулятор — в конце блока тотала
    h += '</div>';
  }
  return h + '</div>' + totalRow(m, g, TR);
}

/* ---------- калькулятор голов (01.12.26) ----------
   Честный кф калькулятора (calc/data1–3.json, та же формула, что на странице калькулятора).
   ТМ2.5 / ТМ3 — обязательная пробивка, только против: рынок снят, если кф бука ниже честного (✕),
     если команды/лиги нет в калькуляторе или у команды меньше 3 сезонов (⚠).
   ТБ2.5 / ТБ3 — отдельный сигнал, в решение не вмешивается: если кф бука выше честного,
     в блоке «Тотал + маржа» строка «🧮 Калькулятор: ТБ…» (и при «НЕТ» тоже). При ⚠ сигнала нет.
   П1/Х/П2 и ОЗ калькулятор не касается. */
let CALC = null;
const CALCP = Promise.all([1, 2, 3].map(i => fetch('/calc/data' + i + '.json', {cache:'no-cache'}).then(r => r.json())))
  .then(ps => { CALC = {}; ps.forEach(p => Object.assign(CALC, p)); }).catch(() => { CALC = false; });
const CALCK = new Set(['tb','tb3','tm','tm3']);
/* вето калькулятора на «меньше»: true — пропускает, false — снимает (ТБ не трогает) */
function calcOK(m, mk){
  if (mk === 'tb' || mk === 'tb3') return true;
  const c = calcFor(m); if (c.err || c.few) return false;
  return !(m[mk] < c.f[mk]);
}
/* отдельный сигнал калькулятора на «больше» — строка в блоке «Тотал + маржа» */
function calcSignal(m){
  const c = calcFor(m); if (c.err || c.few) return '';
  const ls = [['tb','ТБ2.5'],['tb3','ТБ3']].filter(([k]) => m[k] && m[k] > c.f[k])
    .map(([k, lab]) => `${S(lab)} ${m[k].toFixed(2)} (${S('наш')} ${c.f[k].toFixed(2)})`);
  return ls.length ? `<div class="dres dsig">🧮 ${S('Калькулятор:')} ${ls.join(' · ')}</div>` : '';
}
const CLG = {'Англия. Премьер-лига':'Англия Премьер-лига','Англия. Чемпионшип':'Англия Чемпион-лига','Англия. Лига 1':'Англия Лига 1',
 'Испания':'Испания Примера дивизион','Испания. Сегунда':'Испания Сегунда дивизион','Италия':'Италия Серия A','Италия. Серия Б':'Италия Серия B',
 'Германия':'Германия Бундеслига 1','Германия. 2. Бундеслига':'Германия 2-я бундеслига','Франция. Лига 1':'Франция Лига 1','Франция. Лига 2':'Франция Лига 2',
 'Бразилия. Серия А':'Бразилия Серия A','Бразилия Серия B':'Бразилия Серия B','Нидерланды':'Нидерланды Эредивизи','Нидерланды. Эрсте Дивизие':'Нидерланды Эрсте дивизие',
 'Турция':'Турция Суперлига','Турция. TFF 1. Лиг':'Турция 1-я лига','Бельгия':'Бельгия 1-й дивизион A','Румыния':'Румыния Лига 1','Португалия':'Португалия Примейра-лига',
 'Польша':'Польша Экстракласа','Чехия':'Чехия 1-я лига','Норвегия':'Норвегия Элитсериен','Швеция':'Швеция Аллсвенскан','Болгария':'Болгария 1-я лига','Греция':'Греция Суперлига',
 'Южная Корея К Лига 1':'Республика Корея К лига 1','Южная Корея К Лига 2':'Республика Корея К лига 2','Шотландия':'Шотландия Премьер-лига','Израиль':'Израиль Премьер-лига',
 'Дания':'Дания Суперлига','Дания 2 лига':'Дания 1-й дивизион','Австрия':'Австрия Бундеслига','Венгрия':'Венгрия NB I','Хорватия':'Хорватия HNL','Австралия. А-Лига':'Австралия A-лига',
 'Швейцария':'Швейцария Суперлига','Швейцария. Суперлига':'Швейцария Суперлига','Сербия':'Сербия Суперлига','Словакия':'Словакия Фортуна лига','Словения':'Словения 1-я лига',
 'Армения':'Армения Премьер-лига','Египет':'Египет Премьер-лига','Китай':'Китай Суперлига'};
const cn = t => String(t || '').toLowerCase().replace(/ё/g, 'е').replace(/э/g, 'е').replace(/[^а-яa-z0-9]/g, '');
const CTA = {'Спортинг':'Спортинг Лиссабон', 'Данди':'ФК Данди', 'Эстрела':'Эштрела Амадора', 'Мольде':'Молде'};   // где по названию не угадать
const big = t => { const o = new Set(); for (let i = 0; i < t.length - 1; i++) o.add(t.slice(i, i + 2)); return o; };
const dice = (a, b) => { const A = big(a), B = big(b); if (!A.size || !B.size) return 0; let k = 0; A.forEach(x => { if (B.has(x)) k++; }); return 2 * k / (A.size + B.size); };
function cTeam(name, T){
  const ru = typeof toRu === 'function' ? toRu(name) : name; if (CTA[ru] && T[CTA[ru]]) return CTA[ru];
  const n = cn(ru), ks = Object.keys(T).map(t => [t, cn(t)]);
  const ex = ks.find(([, k]) => k === n); if (ex) return ex[0];
  const sub = ks.filter(([, k]) => n.length >= 4 && k.length >= 4 && (k.includes(n) || n.includes(k)));
  if (sub.length === 1) return sub[0][0];
  if (sub.length > 1) return null;   // несколько похожих (Спортинг, Брюгге…) — не гадаем
  let best = null, bs = 0; for (const [t, k] of ks){ const d = dice(n, k); if (d > bs){ bs = d; best = t; } }
  return bs >= 0.8 ? best : null;
}
const poi = (l, k) => { let p = Math.exp(-l); for (let i = 1; i <= k; i++) p *= l / i; return p; };
const cdf = (l, k) => { let s = 0; for (let i = 0; i <= k; i++) s += poi(l, i); return s; };
function calcFor(m){
  if (!CALC) return CALC === false ? {err:'Калькулятор не загрузился'} : {err:'Калькулятор загружается…'};
  const lgRu = typeof toRu === 'function' ? toRu(LG0(m)) : LG0(m), lg = CLG[lgRu];
  if (!lg || !CALC[lg]) return {err:'Этой лиги нет в калькуляторе'};
  const {L, T} = CALC[lg], hn = cTeam(m.h, T), an = cTeam(m.a, T);
  if (!hn || !an || hn === an) return {err:'Команды нет в калькуляторе (новичок лиги)'};
  const H = T[hn], A = T[an], lh = H.gh * A.ca / L.g_h, la = A.ga * H.ch / L.g_a, lt = lh + la;
  const p3 = poi(lt, 3), u25 = cdf(lt, 2);
  return {hn, an, few: H.s < 3 || A.s < 3, lh, la, lt, f:{tb:1 / (1 - u25), tm:1 / u25, tb3:(1 - p3) / (1 - cdf(lt, 3)), tm3:(1 - p3) / u25}};
}
function calcBox(m){
  const c = calcFor(m);
  const head = `<b>${S('Калькулятор голов')}</b> <span class="dcat">${S('ТМ — обязательная, ТБ — отдельный сигнал')}</span>`;
  if (c.err) return `<div class="dtot dcalc">${head}<div class="dstep">${S(c.err)} — ${S('ТМ в решение не идёт')}</div></div>`;
  const rows = [['tb','ТБ2.5',1],['tb3','ТБ3',1],['tm','ТМ2.5',0],['tm3','ТМ3',0]].filter(([k]) => m[k]).map(([k, lab, over]) => {
    const bk = m[k], fr = c.f[k], edge = (bk / fr - 1) * 100, plus = bk > fr;
    const mark = over ? (plus ? '<b class="p">✓</b>' : '<b class="n">✕</b>') : (plus ? '—' : '<b class="n">✕</b>');
    return `<tr><td>${S(lab)}</td><td>${bk.toFixed(2)}</td><td>${fr.toFixed(2)}</td><td class="${pc(edge)}">${pct(edge)}</td><td>${mark}</td></tr>`; }).join('');
  return `<div class="dtot dcalc">${head}${calcSignal(m)}<div class="dstep">${S('ожидаемый счёт')} ${c.lh.toFixed(2)} : ${c.la.toFixed(2)} · ${S('тотал')} ${c.lt.toFixed(2)}</div>
<table><tr><th>${S('Рынок')}</th><th>${S('бук')}</th><th>${S('наш')}</th><th>${S('разн.')}</th><th></th></tr>${rows}</table>
${c.few ? `<div class="dstep">${S('⚠ У одной из команд меньше 3 сезонов в лиге — ТМ в решение не идёт, сигнала на ТБ нет.')}</div>` : ''}<div class="dstep">${S('ТБ: ✓ — бук выше нашего кф, это отдельный сигнал калькулятора (строка 🧮 выше); в решение не вмешивается. ТМ: ✕ — бук ниже нашего, рынок снят; «—» — не мешает.')}</div></div>`;
}

/* ---------- стили ---------- */
document.head.insertAdjacentHTML('beforeend', `<style>
.dbtn{font:600 12.5px var(--f-ui);padding:5px 10px;border-radius:6px;border:0;background:var(--hit);color:#fff;cursor:pointer;white-space:nowrap}
.dbtn:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
.ilg{display:inline-block;font:600 11.5px var(--f-ui);padding:1px 7px;border-radius:9px;background:#efe9fb;color:#5b3fa6;white-space:nowrap}
.dsh{position:fixed;inset:0;z-index:20;display:flex;align-items:flex-end;justify-content:center;background:rgba(0,0,0,.45)}
.dbox{background:var(--bg);width:min(1100px,100%);max-height:92vh;overflow-y:auto;border-radius:14px 14px 0 0;padding-bottom:env(safe-area-inset-bottom,0px)}
.dhead{position:sticky;top:0;z-index:1;background:var(--brand);color:var(--head-ink);display:flex;gap:10px;align-items:center;justify-content:space-between;padding:10px 14px}
.dhead b{font-size:15px;line-height:1.3}.dhead small{display:block;font-size:12px;opacity:.75;font-weight:400}
.dx{border:1px solid rgba(255,255,255,.25);background:transparent;color:var(--head-ink);border-radius:8px;min-width:44px;min-height:44px;font-size:20px;cursor:pointer}
.dbody{padding:12px 14px 18px}
.dverd{display:flex;flex-wrap:wrap;gap:6px 12px;align-items:baseline;margin-bottom:10px}
.dbig{font-size:clamp(22px,4vw,30px);font-weight:700;line-height:1.1}.dyes{color:var(--hit)}.dno{color:var(--muted)}
.dhn{flex:1 1 100%;font-size:13px;opacity:.8}
.dres{font-size:13px;padding:3px 8px;border-radius:6px;background:var(--panel);border:1px solid var(--line)}
.dres b.p,.dpb td.p,.dtot b.p{color:var(--hit);font-weight:600}.dres b.n,.dpb td.n,.dtot b.n{color:var(--miss);font-weight:600}
.dts{margin:12px 0 0;padding:9px 12px;border-radius:8px;background:var(--panel);border:1px solid var(--line);font-size:14px;line-height:1.5}
.dts.on .dtk{color:var(--hit)}.dts.on{border-color:var(--hit);border-left-width:5px}.dtn{font-family:var(--f-num)}.dtk{font-size:17px;white-space:nowrap}
.dgrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,250px),1fr));gap:10px}
.dpb{background:var(--panel);border:1px solid var(--line);border-radius:8px;padding:10px;overflow-x:auto}.dpb.dhint>*:not(.dcalc){opacity:.55}
.dpb h4{margin:0 0 2px;font-size:14px}.dcat{font-size:11px;font-weight:600;border:1px solid var(--line);border-radius:4px;padding:0 4px;color:var(--muted)}
.dstep{font-size:12px;color:var(--muted);margin-bottom:6px}
.dpb table{width:100%;border-collapse:collapse}.dpb th,.dpb td{position:static;background:none;color:var(--ink);font:500 12.5px var(--f-num);padding:3px 5px;border-bottom:1px solid var(--line);text-align:right}
.dpb th{font:600 12px var(--f-ui);color:var(--muted)}.dpb th:first-child,.dpb td:first-child{text-align:left;font-family:var(--f-ui)}
.dtot{margin-top:8px;font-size:13px}
.dsc{color:var(--muted);font-weight:600}.dsum{margin-right:10px;font-size:14px;line-height:1.6}.dsum b.p,.dw{color:var(--good,#1a7f37)}.dsum b.n,.dl{color:var(--bad,#c62828)}
.dcalc{border-top:1px solid var(--line);padding-top:8px}.dcalc table{margin:4px 0}.dsig{display:inline-block;margin:6px 0 2px}
@media (min-width:760px){.dsh{align-items:center}.dbox{border-radius:14px}}
</style>`);

/* ---------- шторка ---------- */
document.body.insertAdjacentHTML('beforeend', '<div class="dsh" id="dsh" hidden role="dialog" aria-modal="true" aria-labelledby="dsht"><div class="dbox"><div class="dhead"><b id="dsht"></b><button type="button" class="dx" id="dsx" aria-label="Закрыть">×</button></div><div class="dbody" id="dsb"></div></div></div>');
let OPEN = null;
function show(r){
  OPEN = r;
  el('dsht').innerHTML = `${esc(r.h)} — ${esc(r.a)}<small>${esc(r.ch)} · ${esc(String(r.dt).replace(/^(\d\d\.\d\d)\.\d\d/, '$1'))}</small>`;
  el('dsb').innerHTML = panel(r);
  if (CALC === null) CALCP.then(() => { if (OPEN === r && !el('dsh').hidden) el('dsb').innerHTML = panel(r); });   // калькулятор догрузился — пересчитать
  el('dsh').hidden = false; document.body.style.overflow = 'hidden'; el('dsx').focus();
}
function hide(){
  el('dsh').hidden = true; document.body.style.overflow = '';
  const b = OPEN && document.querySelector(`.dbtn[data-i="${OPEN._i}"]`); OPEN = null; if (b) b.focus();
}
el('dsx').onclick = hide;
el('dsh').addEventListener('click', e => { if (e.target.id === 'dsh') hide(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !el('dsh').hidden) hide(); });

/* ---------- колонки и вкладка ---------- */
VIEWS.push(['ilg', '🧩 Нелогичный кф', r => !!ILL(r)]);
{ const i = VIEWS.findIndex(v => v[0] === 'lr'), j = VIEWS.findIndex(v => v[0] === 'rxf');   // «📚 Правила лиг» — сразу после «Расхождение футбол» (01.12.26)
  if (i > j + 1 && j >= 0) VIEWS.splice(j + 1, 0, VIEWS.splice(i, 1)[0]); }

/* ---------- вкладка «✅ Решения» (01.12.26): все матчи с «ДА» за вчера, сегодня и завтра ---------- */
const VC = new Map();   // кэш решений: _i → решение или null
function VERD(r){
  if (!((r.sp === 'f' && r.el) || r.sp === 'b')) return null;
  const d = dayDiff(r.dt); if (d < -1 || d > 1) return null;
  if (CALC === null && r.sp !== 'b') return null;   // футбол ждёт калькулятор (вето на ТМ)
  if (VC.has(r._i)) return VC.get(r._i);
  const s = sp(r), v = verdict(s, r, probe(s, r)); VC.set(r._i, v); return v;
}
/* сигнал калькулятора на «больше» (футбол): ТБ2.5, а если по нему нет — ТБ3 */
function SIG(r){
  if (r.sp !== 'f' || !r.el || CALC === null) return null;
  const d = dayDiff(r.dt); if (d < -1 || d > 1) return null;
  const c = calcFor(r); if (c.err || c.few) return null;
  for (const [mk, lab] of [['tb','ТБ2.5'],['tb3','ТБ3']]) if (r[mk] && r[mk] > c.f[mk]) return {mk, lab, k:r[mk], f:c.f[mk]};
  return null;
}
const RES1 = (s, mk, k, r) => { const x = won(s, mk, r);
  return x == null ? {w:null, t:'↺ 0', p:0} : x ? {w:true, t:'✓ +' + (k - 1).toFixed(2), p:k - 1} : {w:false, t:'✕ −1', p:-1}; };
function VRES(r){ const v = VERD(r); return v && goals(r) ? RES1(sp(r), v.mk, v.k, r) : null; }
function SRES(r){ const g = SIG(r); return g && goals(r) ? RES1('f', g.mk, g.k, r) : null; }
VIEWS.push(['dcs', '✅ Решения', r => { if (!VERD(r) && !SIG(r)) return false; if (view !== 'dcs') return true;
  const d = dayDiff(r.dt); return DQ === 't' ? d === 0 : true; }]);
CALCP.then(() => { VC.clear(); buildTabs(); if (view === 'dcs') render(); });
const KEEP = ['dn', 'ch', 'dt', 'sc', 'pair', 'kc', 'kr', 'kp', 'p1', 'x', 'p2'];
for (const c of COLS){
  if (c.only){ if (c.k === 'scl') c.only = c.only.concat('ilg', 'dcs'); continue; }
  if (!KEEP.includes(c.k)) c.hide = (c.hide || []).concat('ilg');
  if (!['dn', 'ch', 'dt', 'sc', 'pair', 'kc'].includes(c.k)) c.hide = (c.hide || []).concat('dcs');
}
const iScl = COLS.findIndex(c => c.k === 'scl');
COLS.splice(iScl + 1, 0, {k:'ilk', only:['ilg'], l:'Нелогичный кф', t:'txt ilc', sep:true, get: r => ILL(r) || ''});
COLS.splice(COLS.findIndex(c => c.k === 'ch'), 0, {k:'spi', only:['ilg', 'dcs'], l:'Вид', t:'txt', nofilter:true, get: r => r.sp === 'b' ? '🏀' : '⚽'});
COLS.push({k:'ires', only:['ilg'], l:'Итог', t:'txt ires', sep:true, nofilter:true, get: r => { const x = ILLRES(r); return x ? x.t : (goals(r) ? '' : '…'); }});
COLS.push({k:'dsv', only:['dcs'], l:'Прогноз', t:'txt dsv', sep:true, nofilter:true, get: r => { const v = VERD(r), g = SIG(r);
  return [v ? v.lab + ' ' + v.k.toFixed(2) : '', g ? '🧮 ' + g.lab + ' ' + g.k.toFixed(2) : ''].filter(Boolean).join(' | '); }});
COLS.push({k:'dsr', only:['dcs'], l:'Итог', t:'txt dsr', nofilter:true, get: r => { if (!goals(r)) return '…';
  return [VERD(r) ? VRES(r) : null, SIG(r) ? SRES(r) : null].filter(Boolean).map(x => x.t).join(' | '); }});
COLS.push({k:'dec', only:['fea', 'bsk', 'dcs'], l:'Решение', t:'txt dec', sep:true, nofilter:true, get: () => ''});

/* после каждой отрисовки: кнопки «Решение», метки 🧩, цвет итога */
const _render = render;
render = function(){
  _render.apply(this, arguments);
  const tb = el('tbl').tBodies[0]; if (!tb) return;
  tb.querySelectorAll('tr[data-pin]').forEach(tr => {
    const r = DATA[+tr.dataset.pin]; if (!r) return;
    const d = tr.querySelector('td.dec'); if (d) d.innerHTML = `<button type="button" class="dbtn" data-i="${r._i}">Решение</button>`;
    const c = tr.querySelector('td.ilc'); if (c){ const s = ILL(r); c.innerHTML = s ? `<span class="ilg">🧩 ${s}</span>` : ''; }
    const x = tr.querySelector('td.ires'); if (x){ const o = ILLRES(r); if (o) x.classList.add(o.w ? 'won' : 'lost'); }
    const dr = tr.querySelector('td.dsr'); if (dr) dr.innerHTML = dr.textContent.split(' | ').map(t => `<div class="${t.startsWith('✓') ? 'dw' : t.startsWith('✕') ? 'dl' : ''}">${t}</div>`).join('');
    const dv = tr.querySelector('td.dsv'); if (dv) dv.innerHTML = dv.textContent.split(' | ').map(t => t.startsWith('🧮') ? `<div class="dsc">${t}</div>` : `<div><b>${t}</b></div>`).join('');
  });
  if (view === 'dcs'){   // итог по выбранному дню — над таблицей, отдельно решения и калькулятор
    const fn = VIEWS.find(v => v[0] === 'dcs')[2];
    const rows = DATA.filter(fn).filter(r => { if (DQ === 'all') return true; const d = dayDiff(r.dt); return DQ === 't' ? d === 0 : DQ === 'm' ? d === 1 : d === -1; });
    const part = (lab, F, R) => { const rr = rows.filter(F), pl = rr.map(R).filter(Boolean), w = pl.filter(x => x.w).length, sum = pl.reduce((a, x) => a + x.p, 0);
      return `${lab}: ${rr.length} · ${S('сыграно')} ${pl.length} · ${S('зашло')} ${w} · ${S('итог')} <b class="${sum > 0 ? 'p' : sum < 0 ? 'n' : ''}">${sum > 0 ? '+' : ''}${sum.toFixed(2)}</b>`; };
    const sm = el('sum'); let b = el('dsum'); if (!b){ b = document.createElement('span'); b.id = 'dsum'; b.className = 'dsum'; sm.prepend(b); }
    b.innerHTML = CALC === null ? S('Решения считаются…') : `${S(DQ === 'all' ? 'Вчера, сегодня, завтра' : 'Итог дня')}<br>✅ ${part(S('Решения'), VERD, VRES)}<br>🧮 ${part(S('Калькулятор ТБ'), SIG, SRES)}`;
  } else { const b = el('dsum'); if (b) b.remove(); }
  applyLangDom();
};
el('tbl').tBodies[0].addEventListener('click', e => {
  const b = e.target.closest('button.dbtn'); if (!b) return;
  e.stopPropagation(); const r = DATA[+b.dataset.i]; if (r) show(r);
});

/* ---------- «Как читать»: два раздела ---------- */
(function(){
  const a = document.querySelector('#v-about article.about'); if (!a) return;
  const ref = a.querySelector('a[href*="chesnyi_koef_basketball"]');
  const before = ref ? ref.closest('p').previousElementSibling : null;
  const html = `<h3>Кнопка «Решение»</h3>
<dl>
  <dt>Итог</dt><dd>Сверху — итог. «ДА — рынок и кф»: обе обязательные пробивки нашли не меньше 5 похожих матчей, и этот рынок в обеих в плюсе. «НЕТ» — ставки нет.</dd>
  <dt>Пробивки 1 и 2</dt><dd>Обязательные: «Коридор + категория + маржа» и «Матмодель + маржа». Решение принимают только они.</dd>
  <dt>Категория в матмодели</dt><dd>Матмодель берёт только матчи с той же парой категорий, что и сегодняшний матч (хозяева – гости). Рынок «Обе забьют» в решения не входит.</dd>
  <dt>Тоже в плюсе</dt><dd>Если в обеих обязательных пробивках в плюсе несколько рынков, в «ДА» идёт тот, у которого лучше худший из двух ROI. Остальные показаны строкой «Тоже в плюсе».</dd>
  <dt>Проверка по паре</dt><dd>В «Матмодели + маржа» отдельно проверяются матчи с той же парой категорий: хозяева – гости, Г — гранд, С — середняк, А — аутсайдер (например, С–А). Если таких матчей не меньше 3 и рынок там в минусе, он отсеивается (помечен ✕). Плюс — зелёным, минус — красным.</dd>
  <dt>Калькулятор голов</dt><dd>Только футбол. На ТМ2.5 и ТМ3 — обязательная пробивка, только против: если кф бука ниже честного кф калькулятора, рынок снят; если команды нет в калькуляторе или у неё меньше 3 сезонов в лиге — ТМ тоже в решение не идёт. На ТБ2.5 и ТБ3 — отдельный сигнал: если кф бука выше честного, в блоке «Тотал + маржа» строка «🧮 Калькулятор»; в решение пробивок не вмешивается. На П1, Х, П2 и ОЗ не влияет.</dd>
  <dt>Пробивки 3–5</dt><dd>Дополнительные: «Коридор + чемпионат», «Категория + весы» и «Тотал + маржа» (только тоталы). Это уточнение на ваше усмотрение, в решение не входят.</dd>
  <dt>Шаг и матчи</dt><dd>Серая строка под названием — на каком шаге остановился поиск и сколько матчей нашлось. Если похожих матчей меньше 5, условия по шагам расширяются; бледная карточка — матчей всё равно мало.</dd>
  <dt>Таблица</dt><dd>Рынок, кф сегодня, «Зашло» — сколько выиграло из скольких, ROI — сколько дал бы этот кф на найденных матчах. Зелёный — плюс, красный — минус.</dd>
  <dt>Тотал</dt><dd>В футболе — сколько голов в среднем в найденных матчах; в баскетболе — ожидаемый тотал (рядом линия бука) и средние очки по четвертям.</dd>
  <dt>Итог по тоталу</dt><dd>Внизу «Решения»: средний тотал по пяти пробивкам рядом с линией бука. Считается, только когда в каждой пробивке есть не меньше 5 матчей. НБА считается только по матчам НБА, остальной баскетбол — без НБА. На «ДА» и «НЕТ» не влияет.</dd>
  <dt>Направление</dt><dd>Среднее выше линии — ТБ, ниже — ТМ. Зелёным — когда расхождение большое: в футболе среднее 3.0 и выше, в НБА 5 очков и больше, в остальном баскетболе ниже линии на 3 очка и больше. Калькулятор голов считает по-другому, поэтому иногда с итогом расходится.</dd>
  <dt>Вкладка «✅ Решения»</dt><dd>Все матчи футбола и баскетбола за вчера, сегодня и завтра, где «Решение» даёт «ДА», и футбольные матчи с сигналом калькулятора на ТБ (🧮). Прогноз с кф, итог (✓ и прибыль по кф или ✕ −1) и кнопка «Решение» с пробивками. Над таблицей — итог по выбранному дню отдельно для решений и для калькулятора.</dd>
  <dt>Сыгранные</dt><dd>Для сыгранного матча считаются только матчи, сыгранные раньше него, и показан итог. База пока небольшая — смотрите на число матчей рядом с каждым результатом. Это статистика, а не гарантия.</dd>
</dl>
<h3>🧩 Нелогичный кф</h3>
<dl>
  <dt>Метка 🧩</dt><dd>Место в таблице не соответствует кф: бук делает фаворитом команду, которая стоит в таблице ниже соперника минимум на 2 места и при этом не сильнее его по категории. Рядом — за кого бук: П1 или П2. Порога по кф нет — насколько перекос сильный, решаете сами.</dd>
  <dt>Весы</dt><dd>Это не ставка против бука: бук, похоже, знает больше (травмы, составы), и мы смотрим в его сторону. Если весы уходят от фаворита бука (бук сам отступает), матч пропускаем.</dd>
  <dt>Когда метки нет</dt><dd>Если кф П1 и П2 почти равны (разница меньше 0.15), если в таблице ещё нет мест и в еврокубках — места из разных лиг не сравниваются.</dd>
  <dt>Вкладка</dt><dd>Вкладка «🧩 Нелогичный кф» показывает такие матчи футбола и баскетбола вместе. Колонка «Итог»: ✓ и прибыль по кф фаворита бука или ✕ −1.</dd>
</dl>`;
  if (before) before.insertAdjacentHTML('beforebegin', html); else a.insertAdjacentHTML('beforeend', html);
})();

if (typeof DATA !== 'undefined' && DATA.length){ buildTabs(); render(); }
applyLangDom();
})();
