import { L } from "@/platform/locale";

export const units = [
  {
    name: L("Значения и типы", "Values and types", "Мәндер мен типтер"),
    explanation: L(
      "Проследи, где вычисление даёт целое число, а где — дробное. Результат может зависеть от типов операндов ещё до присваивания.",
      "Trace where the expression produces an integer or a fraction. Operand types can determine the result before assignment.",
      "Өрнек бүтін не бөлшек мән беретінін анықта. Нәтиже меншіктеуден бұрын операнд типтеріне тәуелді болуы мүмкін.",
    ),
    exercise: L(
      "Предскажи вывод для чисел 9 и 4. Измени пример так, чтобы сохранить дробную часть.",
      "Predict the output for 9 and 4. Change the example to keep the fraction.",
      "9 және 4 үшін нәтижені болжа. Бөлшек бөлігін сақтау үшін мысалды өзгерт.",
    ),
  },
  {
    name: L(
      "Условия и границы",
      "Conditions and boundaries",
      "Шарттар мен шекаралар",
    ),
    explanation: L(
      "Порядок проверок важен. Если условия пересекаются, выполнится первая подходящая ветка. Сначала разбери значение на самой границе.",
      "Branch order matters. When conditions overlap, the first matching branch wins. Trace the exact boundary first.",
      "Шарттардың реті маңызды. Бірнеше шарт сәйкес болса, алғашқы тармақ орындалады. Алдымен шекаралық мәнді тексер.",
    ),
    exercise: L(
      "Проверь значения 59, 60 и 90. Добавь статус «отлично» от 90 баллов и сохрани поведение на границе 60.",
      "Check 59, 60 and 90. Add an excellent rating from 90 while preserving the behavior at 60.",
      "59, 60 және 90 мәндерін тексер. 90-нан бастап «өте жақсы» күйін қос және 60 шекарасын сақта.",
    ),
  },
  {
    name: L(
      "Коллекции и подсчёт",
      "Collections and counting",
      "Жинақтар мен санау",
    ),
    explanation: L(
      "Счётчик начинается с нуля и растёт только при выполнении условия. Для пустого списка результат должен быть нулём.",
      "Start the counter at zero and increment it only when the condition holds. An empty list should return zero.",
      "Санауыш нөлден басталып, шарт орындалғанда ғана артады. Бос тізім үшін нәтиже нөл болуы тиіс.",
    ),
    exercise: L(
      "Проследи счётчик на [-1, 0, 3, 3]. Затем измени условие так, чтобы считать только строго положительные числа.",
      "Trace the count for [-1, 0, 3, 3]. Then change the condition to count only strictly positive numbers.",
      "[-1, 0, 3, 3] тізімін қадамдап сана. Содан соң тек оң сандар саналатындай шартты өзгерт.",
    ),
  },
] as const;

export const tracks = [
  {
    name: "Java",
    source: "dev.java Learn",
    url: "https://dev.java/learn/",
    code: [
      "System.out.println(7 / 2);\nSystem.out.println(7 / 2.0);",
      'int score = 60;\nif (score >= 60) {\n    System.out.println("Pass");\n} else {\n    System.out.println("Retry");\n}',
      "int[] values = {-1, 0, 3, 3};\nint count = 0;\nfor (int n : values) {\n    if (n >= 0) count++;\n}\nSystem.out.println(count);",
    ],
  },
  {
    name: "JavaScript",
    source: "Eloquent JavaScript",
    url: "https://eloquentjavascript.net/",
    code: [
      "console.log(7 / 2);\nconsole.log(Math.trunc(7 / 2));",
      'const score = 60;\nif (score >= 60) {\n  console.log("Pass");\n} else {\n  console.log("Retry");\n}',
      "const values = [-1, 0, 3, 3];\nlet count = 0;\nfor (const n of values) {\n  if (n >= 0) count++;\n}\nconsole.log(count);",
    ],
  },
  {
    name: "C#",
    source: "Microsoft Learn",
    url: "https://learn.microsoft.com/en-us/dotnet/csharp/",
    code: [
      "Console.WriteLine(7 / 2);\nConsole.WriteLine(7 / 2.0);",
      'int score = 60;\nif (score >= 60) {\n    Console.WriteLine("Pass");\n} else {\n    Console.WriteLine("Retry");\n}',
      "int[] values = { -1, 0, 3, 3 };\nint count = 0;\nforeach (int n in values) {\n    if (n >= 0) count++;\n}\nConsole.WriteLine(count);",
    ],
  },
  {
    name: "Kotlin",
    source: "Kotlin documentation",
    url: "https://kotlinlang.org/docs/getting-started.html",
    code: [
      "println(7 / 2)\nprintln(7 / 2.0)",
      'val score = 60\nval status = if (score >= 60) "Pass" else "Retry"\nprintln(status)',
      "val values = listOf(-1, 0, 3, 3)\nval count = values.count { it >= 0 }\nprintln(count)",
    ],
  },
  {
    name: "Swift",
    source: "The Swift Programming Language",
    url: "https://docs.swift.org/swift-book/documentation/the-swift-programming-language/",
    code: [
      "print(7 / 2)\nprint(Double(7) / 2)",
      'let score = 60\nif score >= 60 {\n    print("Pass")\n} else {\n    print("Retry")\n}',
      "let values = [-1, 0, 3, 3]\nlet count = values.filter { $0 >= 0 }.count\nprint(count)",
    ],
  },
  {
    name: "Ruby",
    source: "Ruby documentation",
    url: "https://www.ruby-lang.org/en/documentation/",
    code: [
      "puts 7 / 2\nputs 7.fdiv(2)",
      'score = 60\nif score >= 60\n  puts "Pass"\nelse\n  puts "Retry"\nend',
      "values = [-1, 0, 3, 3]\nputs values.count { |n| n >= 0 }",
    ],
  },
  {
    name: "C++",
    source: "LearnCpp",
    url: "https://www.learncpp.com/",
    code: [
      'std::cout << 7 / 2 << "\\n";\nstd::cout << 7 / 2.0 << "\\n";',
      'int score = 60;\nif (score >= 60) {\n    std::cout << "Pass\\n";\n} else {\n    std::cout << "Retry\\n";\n}',
      'std::vector<int> values{-1, 0, 3, 3};\nint count = 0;\nfor (int n : values) {\n    if (n >= 0) ++count;\n}\nstd::cout << count << "\\n";',
    ],
  },
] as const;

export const skills = [
  L("Чтение кода", "Code tracing", "Кодты талдау"),
  L("Проверка границ", "Boundary testing", "Шекараларды тексеру"),
  L("Выбор алгоритма", "Algorithm choice", "Алгоритм таңдау"),
] as const;

export const questions = [
  {
    skill: 0,
    prompt: L(
      "Каким будет total?",
      "What will total be?",
      "total мәні қандай болады?",
    ),
    code: "let total = 0;\nfor (const n of [2, 0, 5]) {\n  if (n === 0) continue;\n  total += n * 2;\n}",
    choices: ["7", "14", "4"],
    correct: 1,
    why: L(
      "Ноль пропускается. Остальные числа удваиваются: 4 + 10.",
      "Zero is skipped. The other values are doubled: 4 + 10.",
      "Нөл өткізіледі. Қалған сандар екі еселенеді: 4 + 10.",
    ),
  },
  {
    skill: 0,
    prompt: L(
      "Каким станет массив a?",
      "What is array a after this code?",
      "Кодтан кейін a массиві қандай?",
    ),
    code: "const a = [2, 4];\nconst b = a;\nb[0] = 9;",
    choices: ["[2, 4]", "[9, 2, 4]", "[9, 4]"],
    correct: 2,
    why: L(
      "Обе переменные ссылаются на один массив.",
      "Both variables refer to the same array.",
      "Екі айнымалы да бір массивке сілтейді.",
    ),
  },
  {
    skill: 0,
    prompt: L(
      "Сколько раз выполнится тело цикла?",
      "How many times does the loop body execute?",
      "Цикл денесі неше рет орындалады?",
    ),
    code: "for (let i = 1; i < 9; i *= 2) { /* … */ }",
    choices: ["4", "3", "8"],
    correct: 0,
    why: L(
      "Значения i: 1, 2, 4, 8. Следующее значение 16 уже не подходит.",
      "i is 1, 2, 4, 8. The next value, 16, fails the condition.",
      "i мәндері: 1, 2, 4, 8. Келесі 16 мәні шартқа сай емес.",
    ),
  },
  {
    skill: 1,
    prompt: L(
      "Правило: зачёт с 60 баллов. Какая пара выявит ошибку score > 60?",
      "A score of 60 passes. Which pair exposes the bug score > 60?",
      "60 ұпайдан өтеді. score > 60 қатесін қай жұп табады?",
    ),
    choices: ["0, 100", "59, 60", "61, 62"],
    correct: 1,
    why: L(
      "Ровно 60 должно пройти. Условие > 60 отвергает этот случай.",
      "Exactly 60 should pass. The condition > 60 rejects it.",
      "Дәл 60 өтуі керек. > 60 шарты оны өткізбейді.",
    ),
  },
  {
    skill: 1,
    prompt: L(
      "Какой ввод выявит ошибку, если максимум начинается с нуля?",
      "Which input exposes a maximum finder initialized to zero?",
      "Максимумды нөлден бастау қатесін қай кіріс табады?",
    ),
    choices: ["[4, 7]", "[0, 0]", "[-8, -3]"],
    correct: 2,
    why: L(
      "Оба числа отрицательные. Правильный максимум −3, а ноль в массиве отсутствует.",
      "Both values are negative. The maximum is −3 and zero is absent.",
      "Екі мән де теріс. Максимум −3, тізімде нөл жоқ.",
    ),
  },
  {
    skill: 1,
    prompt: L(
      "Поиск должен вернуть индекс первого совпадения. Какой случай проверяет это требование?",
      "Search must return the first matching index. Which case checks that requirement?",
      "Іздеу бірінші сәйкестік индексін қайтарады. Қай жағдай осыны тексереді?",
    ),
    choices: ["[2, 2, 8], target 2", "[2, 5, 8], target 5", "[], target 2"],
    correct: 0,
    why: L(
      "У цели два совпадения. Правильный индекс 0, даже если поиск сначала увидел индекс 1.",
      "The target appears twice. The correct index is 0 even if the search finds index 1 first.",
      "Мақсат екі рет кездеседі. Алдымен 1 табылса да, дұрыс индекс 0.",
    ),
  },
  {
    skill: 2,
    prompt: L(
      "В отсортированном списке 1024 элементов. Как проверить наличие числа с минимумом сравнений в худшем случае?",
      "A sorted list has 1,024 items. Which method minimizes worst-case comparisons?",
      "Сұрыпталған тізімде 1024 элемент бар. Ең нашар жағдайда қай әдіс аз салыстырады?",
    ),
    choices: ["Linear search", "Bubble sort", "Binary search"],
    correct: 2,
    why: L(
      "Двоичный поиск отбрасывает половину диапазона на каждом шаге.",
      "Binary search removes half the remaining range at each step.",
      "Екілік іздеу әр қадамда диапазонды екі есе қысқартады.",
    ),
  },
  {
    skill: 2,
    prompt: L(
      "Данные не отсортированы. Нужен один поиск, менять порядок нельзя и индекса нет. Какой метод подходит сразу?",
      "Data is unsorted. You need one lookup, cannot reorder it, and have no index. Which method works directly?",
      "Дерек сұрыпталмаған. Бір рет іздеу керек, ретін өзгертуге болмайды және индекс жоқ. Қай әдіс жарайды?",
    ),
    choices: ["Linear search", "Binary search", "Insertion sort"],
    correct: 0,
    why: L(
      "Линейный поиск проверяет исходные элементы по порядку и сохраняет индексы.",
      "Linear search checks the original items in order, preserving their indices.",
      "Сызықтық іздеу бастапқы элементтерді кезекпен тексереді және индекстерді сақтайды.",
    ),
  },
  {
    skill: 2,
    prompt: L(
      "Как лучше отсортировать почти упорядоченный массив из нескольких десятков элементов?",
      "Which fits a nearly sorted array of a few dozen items?",
      "Бірнеше ондаған элементі бар, дерлік сұрыпталған массивке қай әдіс ыңғайлы?",
    ),
    choices: ["Binary search", "Insertion sort", "Linear search"],
    correct: 1,
    why: L(
      "В сортировке вставками большинство элементов останутся на месте. Для почти готового массива это мало сдвигов.",
      "With insertion sort, most items stay close to their existing positions, requiring few shifts.",
      "Кірістіру сұрыптауында көп элемент орнында қалады, сондықтан жылжыту аз болады.",
    ),
  },
] as const;

export const trackNotes = [
  [
    L(
      "Java делит int на int с усечением к нулю. Литерал 2.0 расширяет операцию до double.",
      "Java truncates int divided by int toward zero. The 2.0 literal promotes the operation to double.",
      "Java int / int нәтижесін нөлге қарай қысқартады. 2.0 литералы амал типін double-ға өзгертеді.",
    ),
    L(
      "В if Java требуется boolean. Число 60 само по себе условием служить не может.",
      "Java requires a boolean in if. The number 60 alone cannot be used as a condition.",
      "Java тіліндегі if үшін boolean қажет. 60 саны өздігінен шарт бола алмайды.",
    ),
    L(
      "Цикл for-each перебирает значения. Используй обычный цикл с индексом, если нужен номер элемента.",
      "For-each iterates over values. Use an indexed loop when you also need each position.",
      "For-each мәндерді қарайды. Элементтің орны қажет болса, индексті циклді қолдан.",
    ),
  ],
  [
    L(
      "Обычные числа в JavaScript имеют тип Number. Усечение здесь происходит только из-за Math.trunc.",
      "Ordinary JavaScript numbers have type Number. Here, only Math.trunc causes truncation.",
      "JavaScript-тегі кәдімгі сандардың типі Number. Мұнда қысқартуды тек Math.trunc жасайды.",
    ),
    L(
      "Если балл пришёл из поля ввода, сначала явно преобразуй его в число и проверь, что оно конечное.",
      "If the score came from an input, explicitly convert it to a number and check that it is finite.",
      "Ұпай енгізу өрісінен келсе, оны санға анық түрлендіріп, ақырлы екенін тексер.",
    ),
    L(
      "for…of даёт значения. for…in перебирает ключи и для такого подсчёта не подходит.",
      "for…of gives values. for…in iterates over keys and is unsuitable for this counter.",
      "for…of мәндерді береді. for…in кілттерді қарайды, сондықтан бұл санауға жарамайды.",
    ),
  ],
  [
    L(
      "В C# запись double result = 7 / 2 сохранит 3.0. Преобразуй операнд до деления.",
      "In C#, double result = 7 / 2 stores 3.0. Convert an operand before the division.",
      "C# тілінде double result = 7 / 2 нәтижесі 3.0. Бөлуден бұрын операндты түрлендір.",
    ),
    L(
      "Для нескольких интервалов используй if / else if, начиная с самого высокого порога.",
      "For several ranges, use if / else if starting from the highest threshold.",
      "Бірнеше аралық үшін if / else if қолданып, ең жоғары шектен баста.",
    ),
    L(
      "foreach напрямую даёт очередное значение. Массив имеет фиксированный размер; для роста нужен другой тип коллекции.",
      "foreach gives each value directly. Arrays have a fixed size; use another collection when size must grow.",
      "foreach кезекті мәнді тікелей береді. Массив өлшемі тұрақты; өсу керек болса, басқа жинақ қолдан.",
    ),
  ],
  [
    L(
      "Kotlin выводит тип выражения из операндов. В первом вызове оба операнда Int, во втором второй операнд Double.",
      "Kotlin infers expression types from operands. The first call uses two Int values; the second has a Double operand.",
      "Kotlin өрнек типін операндтардан шығарады. Бірінші шақыруда екі Int, екіншісінде Double операнды бар.",
    ),
    L(
      "В Kotlin if может вернуть строку. При присваивании нужны обе ветки, чтобы значение было определено при любом балле.",
      "Kotlin if can return a string. In an assignment, both branches supply a value for every score.",
      "Kotlin тілінде if жол қайтара алады. Меншіктеу кезінде әр ұпайға мән беру үшін екі тармақ та керек.",
    ),
    L(
      "count с предикатом напрямую возвращает число совпадений. it — текущий элемент.",
      "count with a predicate returns the number of matches. it denotes the current element.",
      "Шарты бар count сәйкестіктер санын қайтарады. it — ағымдағы элемент.",
    ),
  ],
  [
    L(
      "Swift обычно требует явного преобразования переменной Int в Double для арифметики с дробями.",
      "Swift usually requires explicit conversion from an Int variable to Double for fractional arithmetic.",
      "Swift бөлшек арифметикасы үшін Int айнымалысын Double-ға айқын түрлендіруді талап етеді.",
    ),
    L(
      "Вокруг условия Swift скобки не обязательны, а фигурные скобки вокруг тела обязательны.",
      "Swift does not require parentheses around the condition, but does require braces around the body.",
      "Swift шарттың айналасында жай жақшаны талап етпейді, ал денеге фигуралы жақша қажет.",
    ),
    L(
      "filter собирает новый массив, а count возвращает его длину. Для большого потока можно обновлять счётчик в цикле.",
      "filter builds a new array and count gives its size. A loop can maintain a counter for large streams.",
      "filter жаңа массив жинайды, count өлшемін береді. Үлкен ағын үшін санауышы бар циклді қолдануға болады.",
    ),
  ],
  [
    L(
      "В Ruby fdiv явно выполняет дробное деление. Сравни его с целочисленным / на отрицательном числе.",
      "Ruby fdiv explicitly performs floating-point division. Compare it with integer / using a negative value.",
      "Ruby-де fdiv бөлшек бөлуді орындайды. Оны теріс санмен бүтін / амалымен салыстыр.",
    ),
    L(
      "В Ruby дополнительные ветки пишутся elsif. Один end закрывает всю конструкцию.",
      "Ruby uses elsif for additional branches. A single end closes the entire conditional.",
      "Ruby қосымша тармақты elsif деп жазады. Бір end бүкіл шартты жабады.",
    ),
    L(
      "Блок count вызывается для каждого значения. Элемент считается, если блок возвращает истинное значение.",
      "The count block runs for each value. An item is counted when the block returns a truthy value.",
      "count блогы әр мәнге шақырылады. Блок ақиқат мән қайтарса, элемент саналады.",
    ),
  ],
  [
    L(
      "В C++ деление двух int происходит до передачи результата в std::cout. Один дробный операнд меняет тип вычисления.",
      "C++ divides two int values before passing the result to std::cout. A floating-point operand changes the calculation type.",
      "C++ std::cout-қа бермей тұрып екі int-ті бөледі. Бөлшек операнд есептеу типін өзгертеді.",
    ),
    L(
      "Здесь ветки печатают текст. Если вместо этого сохранять статус в переменную, присвой её в каждой ветке.",
      "These branches print text. If you store the status in a variable instead, assign it in every branch.",
      "Бұл тармақтар мәтін шығарады. Күйді айнымалыға сақтасаң, әр тармақта мән тағайында.",
    ),
    L(
      "Диапазонный for подходит для std::vector. В примере используются заголовки <vector> и <iostream>.",
      "Range-based for works with std::vector. This example uses the <vector> and <iostream> headers.",
      "Диапазондық for std::vector үшін жарайды. Мысалға <vector> және <iostream> тақырыптары қажет.",
    ),
  ],
] as const;
