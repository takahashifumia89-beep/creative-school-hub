import { L } from "@/platform/locale";

// Study guidance for the examples. The reference beside each lesson is the source
// for API and language details.
export const workshopNotes = {
  html: L(
    "Сначала прочитайте разметку без CSS: в каком порядке идут заголовки, элементы и подписи? Проверьте, что каждый id встречается один раз. Ссылки с # должны вести к существующему id, а label — к соответствующему полю. Когда добавляете элемент, проверьте в предпросмотре не только его внешний вид, но и возможность добраться до него клавишей Tab.",
    "Read the markup before styling it: in what order do headings, elements, and labels appear? Check that IDs are unique. A fragment link should point to an existing ID, and a label should refer to the correct field. When you add an element, check both its visual result and whether you can reach it with Tab.",
    "CSS қоспай тұрып, белгілеуді оқыңыз: тақырыптар, элементтер мен белгілер қай ретпен орналасқан? ID мәндерінің бірегейлігін тексеріңіз. # сілтемесі бар ID-ге апаруы, ал label тиісті өріске байланысуы керек. Элемент қосқанда, көрінісін және Tab пернесімен оған жетуді тексеріңіз.",
  ),
  css: L(
    "Откройте index.html и найдите элемент, который выбирает правило из style.css. Если изменения не видны, проверьте имя селектора, порядок правил и ширину предпросмотра. Поменяйте одно свойство, сравните макет и верните исходное значение. Для сетки и отступов проверяйте узкое и широкое расположение, а для интерактивных элементов — состояние с клавиатуры.",
    "Find the element in index.html that the rule in style.css selects. If a change is missing, check selector spelling, rule order, and preview width. Change one property, compare the layout, then restore it. Test grids and spacing in narrow and wide layouts, and keyboard state for interactive elements.",
    "index.html ішінен style.css ережесі таңдайтын элементті табыңыз. Өзгеріс көрінбесе, селекторды, ережелер ретін және алдын ала қарау енін тексеріңіз. Бір қасиетті өзгертіп, макетті салыстырып, мәнді қайтарыңыз. Торды тар және кең көріністе, интерактивті элементтерді пернетақтамен тексеріңіз.",
  ),
  js: L(
    "Разделите пример на данные, действие и вывод. Найдите значение, которое получает функция, строку с вычислением и место, где меняется DOM. Для событий проверьте, появляется ли изменение сразу или только после нажатия. Затем испробуйте пустой ввод, второй щелчок или список без элементов, чтобы увидеть поведение на границе.",
    "Separate the example into data, action, and output. Find the input value, the computation, and the line that updates the DOM. With events, check if the result appears immediately or only after an action. Then try empty input, a second click, or an empty list to see what happens at the boundary.",
    "Үлгіні дерек, әрекет және нәтиже деп бөліңіз. Кіріс мәнін, есептеу жолын және DOM жаңаратын жерді табыңыз. Оқиғада нәтиже бірден бе әлде әрекеттен кейін пайда бола ма, тексеріңіз. Бос енгізуді, екінші басуды немесе бос тізімді қолданып көріңіз.",
  ),
  ts: L(
    "Найдите типы и отделите их от кода, который реально меняет интерфейс. Аннотация проверяет ожидания в полноценном TypeScript-проекте, но сама не изменяет значения в браузере. В предпросмотре транспиляция позволяет запустить пример, а проверки типов в редакторах проекта обычно выполняет tsc. Для необязательного поля отдельно проверьте объект с этим полем и без него.",
    "Identify the types separately from the code that changes the interface. An annotation describes expectations in a TypeScript project and does not change browser values. This preview transpiles the example; a full project can check types with tsc. Try optional fields with and without a value.",
    "Түрлерді интерфейсті өзгертетін кодтан ажыратыңыз. Аннотация TypeScript жобасында күтілетін түрді сипаттайды және браузер мәнін өзгертпейді. Мұнда үлгі орындалатын JavaScript-ке түрленеді, ал толық жобада tsc түрлерді тексереді. Міндетті емес өрісті мәнімен және мәнсіз тексеріңіз.",
  ),
  jsx: L(
    "Найдите компонент, который экспортируется как default: именно его монтирует предпросмотр. Затем разберите входные props, JSX и обработчики. Для состояния предскажите, что отобразится до действия и после двух повторов. Для списков используйте ключ из данных, чтобы элементы сохраняли связь с правильной записью.",
    "Find the default-exported component; the preview mounts that component. Identify the props, JSX, and event handlers. For state, predict the output before an action and after two repeats. In lists, use a key drawn from the data so each element stays associated with its record.",
    "default арқылы экспортталған компонентті табыңыз: алдын ала қарау сол компонентті іске қосады. Props, JSX және өңдегіштерді ажыратыңыз. Күй үшін әрекетке дейін және екі рет қайталағаннан кейін нәтижені болжаңыз. Тізімдегі элементті жазбасымен байланыстыру үшін деректегі кілтті қолданыңыз.",
  ),
  tsx: L(
    "Начните с типа Props, события или состояния в текущем примере. Перечислите допустимые значения и проверьте, что для каждого JSX выводит ожидаемое состояние. Если передаёте колбэк, сравните его параметры с местом вызова. В браузерном предпросмотре можно проверить поведение, а полный контроль типов делайте через tsc в локальном проекте.",
    "Start with the prop, event, or state type in the current example. List the allowed values and check that JSX displays the expected state for each. If a callback is passed, compare its parameters with the call site. The browser preview tests behavior; use tsc in a local project for full type checking.",
    "Ағымдағы үлгідегі пропс, оқиға немесе күй түрінен бастаңыз. Рұқсат етілетін мәндерді атап, JSX әрқайсына күтілетін күйді көрсететінін тексеріңіз. Кері шақыру берілсе, параметрлерін шақыру орнымен салыстырыңыз. Браузерде әрекетті, жергілікті жобада tsc арқылы түрлерді тексеріңіз.",
  ),
};
