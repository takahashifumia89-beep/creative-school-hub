import type { Course, Text3 } from "./curriculum";
import type { LessonMaterial, LessonSource } from "./lesson-types";
import { M, Q, T, sources } from "./lesson-builder";

type Topic = [Text3, Text3];
type Track = [string, Text3, LessonSource, Topic[]];
const tracks: Track[] = [
  [
    "layout",
    T("Композиция и сетки", "Composition and grids", "Композиция және тор"),
    sources.hierarchy,
    [
      [
        T("Асимметрия", "Asymmetry", "Асимметрия"),
        T(
          "Уравновесьте крупное фото справа двумя малыми блоками слева.",
          "Balance a large image on the right with two smaller blocks on the left.",
          "Оң жақтағы үлкен суретті сол жақтағы екі кіші блокпен теңестіріңіз.",
        ),
      ],
      [
        T("Зрительный маршрут", "Reading order", "Оқу бағыты"),
        T(
          "Расположите заголовок, фото и дату так, чтобы их читали именно в этом порядке.",
          "Place the headline, image, and date so readers notice them in that order.",
          "Тақырып, сурет және күнді дәл осы ретпен оқылатындай орналастырыңыз.",
        ),
      ],
      [
        T("Модульная сетка", "Modular grid", "Модульдік тор"),
        T(
          "Разместите четыре карточки на общей сетке с равными межколонниками.",
          "Align four cards to one grid with equal gutters.",
          "Төрт карточканы аралықтары тең бір торға туралаңыз.",
        ),
      ],
      [
        T("Свободное пространство", "Whitespace", "Бос кеңістік"),
        T(
          "Отделите заголовок от края и увеличьте расстояния между смысловыми группами.",
          "Separate the heading from the edge and widen gaps between groups of related content.",
          "Тақырыпты жиектен алшақтатып, мазмұн топтарының аралығын ұлғайтыңыз.",
        ),
      ],
    ],
  ],
  [
    "lettering",
    T("Типографика в макете", "Typography for layouts", "Макет типографиясы"),
    sources.type,
    [
      [
        T("Шрифтовая пара", "Font pairing", "Қаріп жұбы"),
        T(
          "Сочетайте выразительный заголовок с простым текстовым шрифтом и проверьте кириллицу.",
          "Pair a distinctive headline with a plain body font and check Cyrillic coverage.",
          "Айқын тақырып қарпін қарапайым мәтін қарпімен үйлестіріп, кириллицаны тексеріңіз.",
        ),
      ],
      [
        T("Длина строки", "Line length", "Жол ұзындығы"),
        T(
          "Сделайте две колонки одинакового текста разной ширины и сравните лёгкость чтения.",
          "Set the same text in two widths and compare how easily you can read it.",
          "Бір мәтінді екі түрлі енде орналастырып, оқу ыңғайын салыстырыңыз.",
        ),
      ],
      [
        T("Интерлиньяж", "Line height", "Жол аралығы"),
        T(
          "Увеличьте интерлиньяж плотного абзаца, сохранив прежний размер букв.",
          "Increase the line height of a dense paragraph while keeping the type size constant.",
          "Әріп өлшемін сақтап, тығыз абзацтың жол аралығын үлкейтіңіз.",
        ),
      ],
      [
        T("Текст поверх фото", "Type over photos", "Сурет үстіндегі мәтін"),
        T(
          "Переместите текст на спокойный участок фотографии и сравните его на светлом и тёмном фоне.",
          "Move type to a quiet region of the photo and compare it against light and dark backgrounds.",
          "Мәтінді суреттің тыныш бөлігіне жылжытып, ашық және күңгірт фонда салыстырыңыз.",
        ),
      ],
    ],
  ],
  [
    "color-systems",
    T("Палитры и контраст", "Palettes and contrast", "Палитра және контраст"),
    sources.contrast,
    [
      [
        T("Роли цвета", "Color roles", "Түс рөлдері"),
        T(
          "Назначьте отдельные цвета фону, тексту и единственному основному действию.",
          "Assign distinct roles to the background, text, and one primary action.",
          "Фонға, мәтінге және бір негізгі әрекетке бөлек түс тағайындаңыз.",
        ),
      ],
      [
        T("Читаемый контраст", "Readable contrast", "Оқылатын контраст"),
        T(
          "Проверьте обычный текст на контраст 4,5:1 и скорректируйте близкие оттенки.",
          "Check ordinary text against a 4.5:1 contrast ratio and adjust similar shades.",
          "Кәдімгі мәтінді 4,5:1 контрастына тексеріп, жақын реңктерді түзетіңіз.",
        ),
      ],
      [
        T("Смысл без цвета", "Meaning without color", "Түссіз мағына"),
        T(
          "Добавьте текстовые метки к красному и зелёному статусам и проверьте их в сером.",
          "Add labels to red and green statuses and compare them in grayscale.",
          "Қызыл және жасыл күйлерге мәтіндік белгі қойып, сұр түсте тексеріңіз.",
        ),
      ],
      [
        T("Тёмная тема", "Dark theme", "Қараңғы тақырып"),
        T(
          "Сделайте тёмную версию карточки, настроив отдельно фон, поверхность и цвет текста.",
          "Make a dark card by adjusting the base, surface, and text colors separately.",
          "Фон, бет және мәтін түстерін бөлек өзгертіп, күңгірт карточка жасаңыз.",
        ),
      ],
    ],
  ],
  [
    "identity-kit",
    T("Айдентика и логотипы", "Identity and logos", "Айдентика және логотип"),
    sources.hierarchy,
    [
      [
        T("Силуэт знака", "Mark silhouette", "Таңба силуэті"),
        T(
          "Нарисуйте знак из двух простых фигур и проверьте силуэт без внутренних деталей.",
          "Make a mark from two shapes and check the silhouette with interior details removed.",
          "Екі қарапайым пішіннен таңба жасап, ішкі бөлшексіз силуэтті тексеріңіз.",
        ),
      ],
      [
        T("Монохром", "Monochrome", "Монохром"),
        T(
          "Сделайте логотип в одном цвете и проверьте узнаваемость на белом и чёрном фоне.",
          "Build a one-color logo and check its recognition on black and white.",
          "Бір түсті логотип жасап, ақ және қара фонда танылуын тексеріңіз.",
        ),
      ],
      [
        T("Охранное поле", "Clear space", "Қорғаныс аралығы"),
        T(
          "Возьмите размер одного элемента знака за модуль отступа и примените его вокруг логотипа.",
          "Use one feature of the mark as a spacing unit and apply it around the logo.",
          "Таңбаның бір элементін өлшем етіп, оны логотип айналасына қолданыңыз.",
        ),
      ],
      [
        T("Набор носителей", "Brand applications", "Бренд тасымалдағыштары"),
        T(
          "Перенесите один визуальный язык на квадратный аватар и прямоугольную афишу.",
          "Transfer one visual language to a square avatar and a rectangular poster.",
          "Бір визуалды тілді шаршы аватар мен тікбұрышты афишаға бейімдеңіз.",
        ),
      ],
    ],
  ],
  [
    "ui-components",
    T(
      "Интерфейсы и компоненты",
      "Interfaces and components",
      "Интерфейстер және компоненттер",
    ),
    sources.prototypes,
    [
      [
        T("Главное действие", "Primary action", "Негізгі әрекет"),
        T(
          "Сделайте одно основное действие в карточке заметнее второстепенных ссылок.",
          "Make one primary action more prominent than secondary links in a card.",
          "Карточкадағы бір негізгі әрекетті қосымша сілтемелерден айқын етіңіз.",
        ),
      ],
      [
        T("Состояния кнопки", "Button states", "Батырма күйлері"),
        T(
          "Нарисуйте обычное состояние, фокус и недоступность, сохраняя одинаковый размер кнопки.",
          "Draw normal, focus, and disabled states while keeping the button size fixed.",
          "Өлшемді сақтап, батырманың кәдімгі, фокусталған және қолжетімсіз күйін салыңыз.",
        ),
      ],
      [
        T("Пустой экран", "Empty state", "Бос экран"),
        T(
          "Для пустого списка объясните причину и покажите одно естественное следующее действие.",
          "For an empty list, explain the state and offer one natural next action.",
          "Бос тізімнің себебін түсіндіріп, бір келесі әрекет ұсыныңыз.",
        ),
      ],
      [
        T("Ошибка формы", "Form error", "Форма қатесі"),
        T(
          "Под проблемным полем назовите причину ошибки и подскажите формат исправления.",
          "Name the problem under the field and show the format needed to fix it.",
          "Өріс астында қатенің себебін және түзету пішімін көрсетіңіз.",
        ),
      ],
    ],
  ],
  [
    "poster-lab",
    T(
      "Афиши и редакционный дизайн",
      "Posters and editorial design",
      "Афиша және редакциялық дизайн",
    ),
    sources.type,
    [
      [
        T("Афиша события", "Event poster", "Іс-шара афишасы"),
        T(
          "Разведите название события, место и дату по трём уровням заметности.",
          "Set the event title, venue, and date at three levels of emphasis.",
          "Іс-шара атауы, орны және күнін үш айқындық деңгейінде көрсетіңіз.",
        ),
      ],
      [
        T("Обложка", "Cover design", "Мұқаба дизайны"),
        T(
          "Подберите кадр так, чтобы он оставлял место для заголовка без перекрытия лица.",
          "Choose a crop that leaves room for the headline without covering a face.",
          "Тақырыпқа орын қалдыратын және бетті жаппайтын кадрды таңдаңыз.",
        ),
      ],
      [
        T("Карточка для соцсети", "Social card", "Әлеуметтік желі карточкасы"),
        T(
          "Увеличьте ключевую фразу и проверьте, что она читается в маленькой миниатюре.",
          "Enlarge the key phrase and check that it remains readable as a small thumbnail.",
          "Негізгі тіркесті үлкейтіп, шағын нобайда оқылуын тексеріңіз.",
        ),
      ],
      [
        T("Серия с единым стилем", "Visual series", "Бірізді топтама"),
        T(
          "Сделайте три карточки с разными темами и одинаковой сеткой заголовков.",
          "Create three cards with different topics and the same headline grid.",
          "Үш түрлі тақырыпқа тақырып торы бірдей карточкалар жасаңыз.",
        ),
      ],
    ],
  ],
  [
    "accessibility-lab",
    T("Доступный дизайн", "Accessible design", "Қолжетімді дизайн"),
    sources.focus,
    [
      [
        T("Видимый фокус", "Visible focus", "Көрінетін фокус"),
        T(
          "Нарисуйте контур фокуса, который остаётся различимым и на светлом, и на тёмном фоне.",
          "Draw a focus outline that remains visible on light and dark backgrounds.",
          "Ашық және күңгірт фонда көрінетін фокус жиегін салыңыз.",
        ),
      ],
      [
        T("Подписи полей", "Field labels", "Өріс белгілері"),
        T(
          "Покажите постоянную подпись над полем, чтобы она не исчезала при вводе.",
          "Place a persistent label above the field so it remains visible when typing.",
          "Енгізгенде жоғалмайтын тұрақты белгіні өрістің үстіне қойыңыз.",
        ),
      ],
      [
        T("Кликабельные области", "Touch targets", "Басу аймақтары"),
        T(
          "Увеличьте зоны маленьких иконок и оставьте между ними место для точного нажатия.",
          "Enlarge small icon hit areas and leave space between them for accurate taps.",
          "Шағын белгішелердің басу аймағын кеңейтіп, араларына бос орын қалдырыңыз.",
        ),
      ],
      [
        T("Масштабирование", "Scaling", "Масштабтау"),
        T(
          "Сузьте макет и увеличьте текст, проверяя отсутствие обрезанных заголовков.",
          "Narrow your layout and enlarge text, checking that headings do not clip.",
          "Макетті тарылтып, мәтінді үлкейтіңіз және тақырыптардың қиылмауын тексеріңіз.",
        ),
      ],
    ],
  ],
  [
    "presenting-design",
    T(
      "Презентация дизайн-проекта",
      "Presenting a design project",
      "Дизайн жобасын таныстыру",
    ),
    sources.portfolio,
    [
      [
        T("Контекст задачи", "Project context", "Жоба мәнмәтіні"),
        T(
          "Напишите, для кого работа, какую задачу она решает и что было ограничением.",
          "State who the work serves, what it solves, and what constrained it.",
          "Жұмыс кімге арналғанын, міндетін және шектеулерін жазыңыз.",
        ),
      ],
      [
        T(
          "Сравнение вариантов",
          "Comparing variations",
          "Нұсқаларды салыстыру",
        ),
        T(
          "Поставьте два варианта рядом на одинаковом масштабе и подпишите отличия.",
          "Place two variants at the same scale and label the differences.",
          "Екі нұсқаны бір масштабта қатар қойып, айырмашылықтарын белгілеңіз.",
        ),
      ],
      [
        T("Доказательство решения", "Evidence for decisions", "Шешім негізі"),
        T(
          "Выберите одно улучшение и покажите конкретный фрагмент до и после.",
          "Choose one improvement and show a specific before-and-after detail.",
          "Бір жақсартуды таңдап, оның алдындағы және кейінгі нақты бөлігін көрсетіңіз.",
        ),
      ],
      [
        T("Подготовка экспорта", "Preparing export", "Экспортты дайындау"),
        T(
          "Проверьте итоговый PNG в его реальном размере и сохраните редактируемый исходник отдельно.",
          "Inspect the final PNG at actual size and save the editable original separately.",
          "Соңғы PNG-ді нақты өлшемде тексеріп, өңделетін түпнұсқаны бөлек сақтаңыз.",
        ),
      ],
    ],
  ],
];
const method = T(
  "Сделайте контрольный вариант и измените ровно один параметр. Сравнение получится полезным, если масштаб и содержание в двух версиях совпадают.",
  "Keep a control version and change just one parameter. The comparison is useful when scale and content match in both versions.",
  "Бақылау нұсқасын сақтап, бір ғана параметрді өзгертіңіз. Екі нұсқада масштаб пен мазмұн бірдей болса, салыстыру пайдалы болады.",
);
const check = T(
  "Проверьте итог на маленьком размере и сохраните оба варианта для сравнения.",
  "Inspect the result at a small size and save both versions for comparison.",
  "Нәтижені кіші өлшемде тексеріп, салыстыру үшін екі нұсқаны сақтаңыз.",
);
const deliver = T(
  "Два макета и короткое объяснение выбора.",
  "Two layouts and a short explanation of your choice.",
  "Екі макет және таңдауды қысқаша түсіндіру.",
);
export const designMaterials: Record<string, LessonMaterial> = {};
export const designCourses: Course[] = tracks.map(
  ([id, title, source, topics]) => ({
    id: `design-${id}`,
    title,
    lessons: topics.map(([name, task], i) => {
      const lessonId = `design-${id}-${i + 1}`;
      const questions = [
        Q(
          T(
            "Какое действие соответствует теме урока?",
            "Which action matches this lesson?",
            "Сабақ тақырыбына қай әрекет сай?",
          ),
          [
            task,
            T(
              "Поменять всё одновременно.",
              "Change everything at once.",
              "Бәрін бірден өзгерту.",
            ),
            T(
              "Скопировать чужую работу.",
              "Copy someone else's work.",
              "Басқаның жұмысын көшіру.",
            ),
          ],
          0,
          task,
        ),
        Q(
          T(
            "Как сравнить варианты?",
            "How should variants be compared?",
            "Нұсқаларды қалай салыстырамыз?",
          ),
          [
            T(
              "В разном масштабе.",
              "At different scales.",
              "Әртүрлі масштабта.",
            ),
            T(
              "На одном масштабе и с тем же содержанием.",
              "At the same scale with the same content.",
              "Масштабы мен мазмұны бірдей етіп.",
            ),
            T("По имени файла.", "By filename.", "Файл атауына қарап."),
          ],
          1,
          method,
        ),
        Q(
          T(
            "Что сохранить для разбора?",
            "What should you keep for review?",
            "Талдау үшін нені сақтаймыз?",
          ),
          [
            T("Только заголовок.", "Only the title.", "Тек тақырыпты."),
            T(
              "Только итоговый файл.",
              "Only the final file.",
              "Тек соңғы файлды.",
            ),
            deliver,
          ],
          2,
          check,
        ),
      ];
      const intro = task.map(
        (line, j) => line + " " + method[j],
      ) as unknown as Text3;
      designMaterials[lessonId] = M({
        goal: task,
        principle: intro,
        method,
        example: task,
        steps: [method, check],
        result: deliver,
        practice: task,
        actions: [method, check],
        deliverable: deliver,
        checks: [task, check],
        questions,
        sources: [source],
        minutes: 25,
      });
      return {
        id: lessonId,
        title: name,
        body: intro,
        task,
        minutes: 25,
        questions,
      };
    }),
  }),
);
