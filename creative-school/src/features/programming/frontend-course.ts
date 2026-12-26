export type FileName =
  "index.html" | "style.css" | "main.js" | "main.ts" | "App.jsx" | "App.tsx";
export type Files = Partial<Record<FileName, string>>;
type Lesson = [
  title: string,
  explanation: string,
  task: string,
  example: string,
];
type Course = { id: string; title: string; file: FileName; lessons: Lesson[] };

const markup =
  '<main><h1>Творческая студия</h1><p>Практика и проекты</p><div class="grid"><article>Дизайн</article><article>3D</article><article>Видео</article></div></main>';
export const cssMarkup = markup;
export const courses: Course[] = [
  {
    id: "html",
    title: "HTML",
    file: "index.html",
    lessons: [
      [
        "Структура страницы",
        "Заголовки задают иерархию. h1 описывает тему всей страницы, h2 — её раздел.",
        "Добавьте два раздела с h2 и абзацами.",
        "<main><h1>Моё портфолио</h1><section><h2>Работы</h2><p>Первый проект</p></section></main>",
      ],
      [
        "Ссылки и навигация",
        "Ссылка с href, начинающимся с #, ведёт к элементу с таким id.",
        "Добавьте переход к разделу «Контакты».",
        '<nav><a href="#works">Работы</a></nav><section id="works"><h1>Работы</h1></section>',
      ],
      [
        "Списки",
        "ul подходит для набора элементов, ol — для последовательности шагов.",
        "Соберите список инструментов и порядок работы.",
        "<h1>Мой процесс</h1><ol><li>Собрать идеи</li><li>Сделать эскиз</li></ol>",
      ],
      [
        "Семантика",
        "Article подходит для самостоятельного материала, section группирует общий раздел.",
        "Разметьте две карточки проектов с заголовками.",
        "<main><h1>Проекты</h1><article><h2>Афиша</h2><p>Графический дизайн</p></article></main>",
      ],
      [
        "Формы и подписи",
        "Label связывает название поля с вводом через for и id. Required включает проверку обязательного поля.",
        "Добавьте поле email и подпись к нему.",
        '<form><label for="name">Имя</label> <input id="name" required><button type="button">Готово</button></form>',
      ],
      [
        "Раскрывающиеся блоки",
        "Details хранит скрытое содержимое, а summary остаётся интерактивным заголовком.",
        "Добавьте второй вопрос и проверьте открытие с клавиатуры.",
        "<details><summary>Что изучать сначала?</summary><p>Начните с HTML и CSS.</p></details>",
      ],
      [
        "Таблицы данных",
        "Caption описывает таблицу, а th со scope связывает заголовок с колонкой.",
        "Добавьте колонку с длительностью и ещё одну строку.",
        '<table><caption>План обучения</caption><tr><th scope="col">Тема</th><th scope="col">Уровень</th></tr><tr><td>HTML</td><td>Базовый</td></tr></table>',
      ],
      [
        "Мини-проект: портфолио",
        "Объедините навигацию, смысловые блоки и заголовки в одну страницу.",
        "Добавьте раздел о себе, три проекта и FAQ.",
        markup,
      ],
    ],
  },
  {
    id: "css",
    title: "CSS",
    file: "style.css",
    lessons: [
      [
        "Селекторы и каскад",
        "Селектор выбирает элементы. При равной специфичности побеждает более позднее правило.",
        "Измените цвет только заголовка и карточек.",
        "h1 { color: #553a93; } article { color: #173b35; }",
      ],
      [
        "Блочная модель",
        "Padding создаёт внутренний отступ, margin — внешний. Border-box включает рамку и отступы в ширину.",
        "Сделайте карточки шириной 180px и с одинаковыми отступами.",
        "article { box-sizing:border-box; padding:16px; margin:8px; border:2px solid #654; }",
      ],
      [
        "Типографика",
        "Удобочитаемость зависит от размера текста, длины строки и межстрочного интервала.",
        "Сделайте заголовок крупнее, ограничьте ширину абзаца.",
        "h1 { font-size:2rem; } p { max-width:45ch; line-height:1.6; }",
      ],
      [
        "Flexbox",
        "Flex раскладывает элементы по одной оси. Gap управляет промежутками без дополнительных полей.",
        "Добавьте перенос и выровняйте карточки.",
        ".grid { display:flex; gap:12px; flex-wrap:wrap; } article { padding:16px; background:#f0eafa; }",
      ],
      [
        "Grid",
        "Grid позволяет задать колонки и строки. Единица fr делит свободное пространство.",
        "Сделайте две колонки, затем попробуйте три.",
        ".grid { display:grid; grid-template-columns:repeat(2,1fr); gap:12px; } article { padding:16px; background:#e0efe5; }",
      ],
      [
        "Адаптивность",
        "Медиазапрос применяет правило при заданной ширине области просмотра.",
        "Сделайте одну колонку на узком экране и измените ширину окна.",
        ".grid { display:grid; grid-template-columns:repeat(3,1fr); gap:12px; } @media(max-width:420px){ .grid { grid-template-columns:1fr; } }",
      ],
      [
        "Переменные и состояния",
        "CSS-переменная хранит значение темы. Псевдокласс hover реагирует на указатель.",
        "Добавьте переменную радиуса и состояние hover для карточек.",
        ":root { --accent:#cfec74; } article { background:var(--accent); padding:12px; } article:hover { background:#f1e1ff; }",
      ],
      [
        "Мини-проект: сетка работ",
        "Auto-fit заполняет ряд доступным числом колонок, ограниченных minmax.",
        "Соберите гибкую сетку, добавьте отступы и оформите всю страницу.",
        ".grid { display:grid; grid-template-columns:repeat(auto-fit,minmax(min(100%,140px),1fr)); gap:12px; } article { padding:16px; border-radius:12px; background:#eee9fa; }",
      ],
    ],
  },
  {
    id: "js",
    title: "JavaScript",
    file: "main.js",
    lessons: [
      [
        "Переменные и DOM",
        "Const привязывает значение к имени. TextContent выводит текст на страницу.",
        "Измените имя и добавьте приветствие.",
        'const name = "Алия"; document.querySelector("#output").textContent = "Привет, " + name;',
      ],
      [
        "События",
        "Обработчик события запускается при действии пользователя. Добавьте обработчик к кнопке.",
        "Обновите надпись по нажатию.",
        'document.querySelector("button").addEventListener("click", () => { document.querySelector("#output").textContent = "Готово"; });',
      ],
      [
        "Функции",
        "Функция принимает параметры и возвращает результат. Аргументы можно менять независимо от логики.",
        "Вычислите длительность трёх уроков.",
        'function total(lessons, minutes) { return lessons * minutes; } document.querySelector("#output").textContent = total(3, 15) + " минут";',
      ],
      [
        "Массивы и map",
        "Map превращает каждый элемент массива в новое значение.",
        "Добавьте курс и оформите список.",
        'const topics = ["HTML", "CSS", "React"]; document.querySelector("#output").textContent = topics.map((topic, i) => (i + 1) + ". " + topic).join(" · ");',
      ],
      [
        "Объекты и фильтры",
        "Filter возвращает элементы, прошедшие условие, сохраняя исходный массив.",
        "Измените условие и выведите только готовые проекты.",
        'const work = [{name:"Логотип", done:true}, {name:"Афиша", done:false}]; document.querySelector("#output").textContent = work.filter(item => item.done).map(item => item.name).join(", ");',
      ],
      [
        "Создание элементов",
        "CreateElement создаёт узел. Append помещает его в документ, а textContent безопасно вставляет текст.",
        "Создайте отдельный элемент для каждого проекта.",
        'for (const name of ["Сцена", "Афиша"]) { const item = document.createElement("p"); item.textContent = name; document.querySelector("#output").append(item); }',
      ],
      [
        "Асинхронная работа",
        "Await приостанавливает async-функцию до завершения Promise. Интерфейс в это время может отвечать на действия.",
        "Покажите промежуточный статус и результат через секунду.",
        'const output = document.querySelector("#output"); async function run() { output.textContent = "Загрузка…"; await new Promise(resolve => setTimeout(resolve, 700)); output.textContent = "Готово"; } run();',
      ],
      [
        "Мини-проект: счётчик",
        "Состояние может храниться в переменной, а функция отображения синхронизирует его с DOM.",
        "Добавьте шаг 2 и ограничьте счётчик десятью.",
        'let count = 0; const output = document.querySelector("#output"); function render() { output.textContent = count; } document.querySelector("button").onclick = () => { count++; render(); }; render();',
      ],
    ],
  },
  {
    id: "ts",
    title: "TypeScript",
    file: "main.ts",
    lessons: [
      [
        "Типы значений",
        "Аннотация описывает ожидаемый тип. Перед запуском типы стираются.",
        "Добавьте число и выведите его рядом с названием.",
        'const course: string = "TypeScript"; const minutes: number = 20; document.querySelector("#output")!.textContent = course + " · " + minutes + " мин";',
      ],
      [
        "Типы функций",
        "Типы параметров и результата задают контракт функции.",
        "Напишите функцию, вычисляющую процент прохождения.",
        'function percentage(done: number, total: number): number { return total ? Math.round(done / total * 100) : 0; } document.querySelector("#output")!.textContent = percentage(3, 8) + "%";',
      ],
      [
        "Объекты и интерфейсы",
        "Интерфейс перечисляет поля объекта. Знак ? означает необязательное поле.",
        "Добавьте необязательное описание проекта.",
        'interface Project { title: string; category?: string } const project: Project = {title:"Афиша"}; document.querySelector("#output")!.textContent = project.category ?? project.title;',
      ],
      [
        "Объединения",
        "Union перечисляет допустимые варианты. Сужение уточняет тип внутри ветки.",
        "Добавьте статус archived и подпись для него.",
        'type Status = "draft" | "published"; function label(status: Status) { return status === "draft" ? "Черновик" : "Опубликовано"; } document.querySelector("#output")!.textContent = label("draft");',
      ],
      [
        "Дженерики",
        "Параметр T связывает тип входных данных с возвращаемым значением.",
        "Вызовите функцию с числами и с названиями проектов.",
        'function first<T>(items: T[]): T | undefined { return items[0]; } document.querySelector("#output")!.textContent = first(["Афиша", "Лого"]) ?? "Пусто";',
      ],
      [
        "Типизация DOM",
        "Поиск элемента может вернуть null. Уточните тип и обработайте случай отсутствия.",
        "Добавьте безопасный обработчик кнопки.",
        'const button = document.querySelector<HTMLButtonElement>("button"); button?.addEventListener("click", () => { button.textContent = "Нажато"; });',
      ],
      [
        "Размеченные объединения",
        "Общее поле kind помогает узнать, какие поля есть у варианта.",
        "Добавьте вариант video с длительностью.",
        'type Asset = {kind:"photo"; width:number} | {kind:"model"; polygons:number}; function details(a: Asset) { return a.kind === "photo" ? a.width + " px" : a.polygons + " полигонов"; } document.querySelector("#output")!.textContent = details({kind:"model",polygons:48});',
      ],
      [
        "Мини-проект: список проектов",
        "Тип массива проверяет форму каждого элемента, а функции фильтрации сохраняют его тип.",
        "Добавьте проект и выведите только опубликованные работы.",
        'type Project = {title:string; public:boolean}; const list: Project[] = [{title:"Афиша",public:true},{title:"Эскиз",public:false}]; document.querySelector("#output")!.textContent = list.filter(p=>p.public).map(p=>p.title).join(", ");',
      ],
    ],
  },
  {
    id: "jsx",
    title: "React / JSX",
    file: "App.jsx",
    lessons: [
      [
        "Первый компонент",
        "Компонент — функция, возвращающая JSX. Имя компонента начинается с заглавной буквы.",
        "Добавьте второй компонент и используйте его в App.",
        "export default function App() { return <main><h1>Моя студия</h1><p>Учусь React</p></main>; }",
      ],
      [
        "Props",
        "Props передают данные от родителя к дочернему компоненту.",
        "Выведите две карточки с разными названиями.",
        'function Card({title}) { return <article><h2>{title}</h2></article>; } export default function App() { return <Card title="Обложка" />; }',
      ],
      [
        "Списки и key",
        "Key связывает элемент списка с данными между обновлениями. Используйте стабильные идентификаторы.",
        "Добавьте проект со своим id.",
        'const works = [{id:"poster",title:"Афиша"},{id:"logo",title:"Логотип"}]; export default function App() { return <ul>{works.map(work => <li key={work.id}>{work.title}</li>)}</ul>; }',
      ],
      [
        "Состояние и события",
        "UseState хранит значение между рендерами. Передайте обработчик в onClick.",
        "Добавьте сброс и увеличение на два.",
        'import {useState} from "react"; export default function App() { const [count, setCount] = useState(0); return <button onClick={() => setCount(n => n + 1)}>Работы: {count}</button>; }',
      ],
      [
        "Условный интерфейс",
        "Используйте условие для разных состояний, например списка и пустого экрана.",
        "Добавьте состояние загрузки.",
        "export default function App() { const works = []; return works.length ? <p>Есть работы</p> : <p>Добавьте первую работу</p>; }",
      ],
      [
        "Управляемый ввод",
        "React получает значение поля из state, а onChange обновляет это состояние.",
        "Добавьте счётчик символов и ограничение ввода.",
        'import {useState} from "react"; export default function App() { const [name,setName] = useState(""); return <main><label>Проект <input value={name} onChange={e=>setName(e.target.value)} /></label><p>{name}</p></main>; }',
      ],
      [
        "Композиция с children",
        "Children передаёт вложенный JSX. Так оформление можно использовать с разным содержимым.",
        "Вставьте две панели, в одной используйте кнопку.",
        'function Panel({children}) { return <section style={{padding:16,background:"#eee8fb"}}>{children}</section>; } export default function App() { return <Panel><h2>Мои проекты</h2><p>Первый макет</p></Panel>; }',
      ],
      [
        "Мини-проект: поиск",
        "Фильтр можно вычислять при рендере на основе строки поиска, не дублируя результат в state.",
        "Добавьте список работ и сообщение при отсутствии результата.",
        'import {useState} from "react"; const items = ["Логотип","Афиша","Видео"]; export default function App() { const [q,setQ] = useState(""); const matched = items.filter(x=>x.toLowerCase().includes(q.toLowerCase())); return <><input aria-label="Поиск" value={q} onChange={e=>setQ(e.target.value)} /><ul>{matched.map(x=><li key={x}>{x}</li>)}</ul></>; }',
      ],
    ],
  },
  {
    id: "tsx",
    title: "React / TSX",
    file: "App.tsx",
    lessons: [
      [
        "Компонент с типами",
        "TSX объединяет JSX и TypeScript. Размечайте тип данных, которые отображаете.",
        "Добавьте типизированное число работ и выведите его.",
        'export default function App() { const title: string = "Творческая студия"; return <h1>{title}</h1>; }',
      ],
      [
        "Типизация пропсов",
        "Тип Props задаёт обязательные и необязательные параметры компонента.",
        "Добавьте необязательную категорию.",
        'type Props = {title: string; minutes?: number}; function Lesson({title, minutes = 15}: Props) { return <p>{title} · {minutes} мин</p>; } export default function App() { return <Lesson title="JSX" />; }',
      ],
      [
        "Типы событий",
        "ChangeEvent уточняет тип элемента, который вызвал событие.",
        "Добавьте поле и отобразите его значение.",
        'import {useState, type ChangeEvent} from "react"; export default function App() { const [value,setValue] = useState(""); function change(e: ChangeEvent<HTMLInputElement>) { setValue(e.currentTarget.value); } return <><input aria-label="Название" value={value} onChange={change} /><p>{value}</p></>; }',
      ],
      [
        "Типизация состояния",
        "UseState с параметром типа полезен, когда начальное значение не описывает все допустимые состояния.",
        "Добавьте статус ready и кнопку смены статуса.",
        'import {useState} from "react"; type Status = "draft" | "ready"; export default function App() { const [status,setStatus] = useState<Status>("draft"); return <button onClick={()=>setStatus("ready")}>{status}</button>; }',
      ],
      [
        "Колбэки между компонентами",
        "Проп функции задаёт тип параметра, который дочерний компонент передаст родителю.",
        "Добавьте вторую кнопку с другим названием.",
        'import {useState} from "react"; type Props = {name:string; onPick:(value:string)=>void}; function Choice({name,onPick}: Props) { return <button onClick={()=>onPick(name)}>{name}</button>; } export default function App() { const [name,setName] = useState(""); return <><Choice name="Фото" onPick={setName} /><p>{name}</p></>; }',
      ],
      [
        "Компонент с дженериком",
        "Дженерик позволяет списку работать с разными данными, сохраняя тип рендера строки.",
        "Используйте компонент для массива объектов.",
        'import type {ReactNode} from "react"; function List<T>({items, row}: {items:T[]; row:(item:T)=>ReactNode}) { return <ul>{items.map((item,i)=><li key={i}>{row(item)}</li>)}</ul>; } export default function App() { return <List items={["HTML","CSS"]} row={name=><strong>{name}</strong>} />; }',
      ],
      [
        "Состояния загрузки",
        "Размеченное объединение отделяет ожидание, ошибку и готовый результат.",
        "Добавьте состояние ошибки с текстом сообщения.",
        'type View = {kind:"loading"} | {kind:"ready"; count:number}; function Result({view}: {view:View}) { return view.kind === "loading" ? <p>Загрузка…</p> : <p>Работы: {view.count}</p>; } export default function App() { return <Result view={{kind:"ready",count:3}} />; }',
      ],
      [
        "Мини-проект: карточки портфолио",
        "Объедините типизированные данные, состояние фильтра и компонент карточки.",
        "Добавьте категорию и кнопку сброса фильтра.",
        'import {useState} from "react"; type Work = {id:string; title:string; type:"design"|"video"}; const works: Work[] = [{id:"1",title:"Афиша",type:"design"},{id:"2",title:"Ролик",type:"video"}]; function Card({work}:{work:Work}) { return <article>{work.title} · {work.type}</article>; } export default function App() { const [onlyDesign,setOnlyDesign] = useState(false); return <><button onClick={()=>setOnlyDesign(v=>!v)}>{onlyDesign ? "Все работы" : "Только дизайн"}</button>{works.filter(w=>!onlyDesign || w.type==="design").map(work=><Card key={work.id} work={work} />)}</>; }',
      ],
    ],
  },
];

const extra: Record<string, Lesson[]> = {
  html: [
    [
      "Изображения и alt",
      "",
      "Опишите изображение в alt и добавьте подпись.",
      '<figure><img width="120" height="80" alt="Зелёный круг" src="data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 120 80%27%3E%3Ccircle cx=%2760%27 cy=%2740%27 r=%2732%27 fill=%27seagreen%27/%3E%3C/svg%3E"><figcaption>Форма и цвет</figcaption></figure>',
    ],
    [
      "Ограничения ввода",
      "",
      "Добавьте минимальную длину и попробуйте некорректные значения.",
      '<label>Имя <input required id="name"></label> <button onclick="document.querySelector(\'#name\').reportValidity()">Проверить поле</button>',
    ],
  ],
  css: [
    [
      "Фокус с клавиатуры",
      "",
      "Добавьте в index.html ссылку или кнопку и измените её обводку при фокусе.",
      "a:focus-visible, button:focus-visible { outline: 3px solid #673ab7; outline-offset: 4px; }",
    ],
    [
      "Плавные переходы",
      "",
      "Измените длительность и добавьте правило для prefers-reduced-motion.",
      "article { padding:16px; background:#ecdefa; transition:background-color .25s; } article:hover { background:#d9ed9c; }",
    ],
  ],
  js: [
    [
      "Ввод в форме",
      "",
      "Покажите количество введённых символов.",
      'const input=document.createElement("input"); input.setAttribute("aria-label","Название"); document.body.prepend(input); input.addEventListener("input", () => { document.querySelector("#output").textContent = input.value; });',
    ],
    [
      "Данные JSON",
      "",
      "Добавьте второй элемент и обработайте ошибку при неверном JSON.",
      'const raw = \'[{"title":"Афиша"}]\'; const works = JSON.parse(raw); document.querySelector("#output").textContent = works.map(work => work.title).join(", ");',
    ],
  ],
  ts: [
    [
      "Необязательные поля",
      "",
      "Добавьте значение по умолчанию для отсутствующего описания.",
      'type Work = {title:string; description?:string}; const work: Work = {title:"Афиша"}; document.querySelector("#output")!.textContent = work.description ?? work.title;',
    ],
    [
      "Вспомогательные типы",
      "",
      "Выберите нужные поля карточки с помощью Pick.",
      'type Work = {id:string; title:string; content:string}; type Card = Pick<Work, "title">; const card: Card={title:"Логотип"}; document.querySelector("#output")!.textContent=card.title;',
    ],
  ],
  jsx: [
    [
      "Обновление массивов",
      "",
      "Добавьте кнопку удаления без изменения исходного массива.",
      'import {useState} from "react"; export default function App(){ const [items,setItems]=useState(["Афиша"]); return <><p>{items.join(", ")}</p><button onClick={()=>setItems([...items,"Эскиз"])}>Добавить</button></>; }',
    ],
    [
      "Общее состояние",
      "",
      "Сделайте так, чтобы две кнопки меняли одно и то же значение.",
      'import {useState} from "react"; function Step({add}) { return <button onClick={add}>+1</button>; } export default function App(){ const [n,setN]=useState(0); return <><p>{n}</p><Step add={()=>setN(n+1)} /></>; }',
    ],
  ],
  tsx: [
    [
      "Типизированные refs",
      "",
      "Передайте фокус полю при нажатии на кнопку.",
      'import {useRef} from "react"; export default function App(){ const field=useRef<HTMLInputElement>(null); return <><input ref={field} aria-label="Проект" /><button onClick={()=>field.current?.focus()}>Фокус</button></>; }',
    ],
    [
      "Типы действий редьюсера",
      "",
      "Добавьте типизированное действие сброса.",
      'import {useReducer} from "react"; type Action={type:"increment"; amount:number}; function reducer(count:number,action:Action){return count+action.amount;} export default function App(){ const [count,dispatch]=useReducer(reducer,0); return <button onClick={()=>dispatch({type:"increment",amount:1})}>{count}</button>; }',
    ],
  ],
};
for (const course of courses) course.lessons.push(...extra[course.id]);
