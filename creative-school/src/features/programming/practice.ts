import { L } from "@/platform/locale";

export const exercises = [
  {
    name: L("Сумма положительных", "Sum of positives", "Оң сандар қосындысы"),
    brief: L(
      "Верни сумму строго положительных чисел. Пустой список даёт 0.",
      "Return the sum of strictly positive values. An empty list gives 0.",
      "Тек оң сандардың қосындысын қайтар. Бос тізім үшін 0.",
    ),
    cases: [
      { args: [[-2, 0, 3, 5]], expected: 8 },
      { args: [[]], expected: 0 },
      { args: [[-5, -1]], expected: 0 },
      { args: [[4, 4, 4]], expected: 12 },
    ],
  },
  {
    name: L(
      "Максимум без ловушек",
      "Maximum without traps",
      "Максимумды дұрыс табу",
    ),
    brief: L(
      "Найди наибольшее число. Для пустого списка верни null.",
      "Find the largest number. Return null for an empty list.",
      "Ең үлкен санды тап. Бос тізім үшін null қайтар.",
    ),
    cases: [
      { args: [[4, 10, 3]], expected: 10 },
      { args: [[-8, -3, -12]], expected: -3 },
      { args: [[7]], expected: 7 },
      { args: [[]], expected: null },
    ],
  },
  {
    name: L(
      "Индекс первого совпадения",
      "First matching index",
      "Алғашқы сәйкестік индексі",
    ),
    brief: L(
      "В отсортированном массиве найди первое вхождение target. Верни индекс с нуля или −1, если цели нет. Попробуй двоичный поиск с движением левой границы.",
      "In a sorted array, find the first occurrence of target. Return its zero-based index or −1 if absent. Try a binary search that narrows the left boundary.",
      "Сұрыпталған массивтен target мәнінің алғашқы индексін тап. Индекс 0-ден басталады. Мән жоқ болса, −1 қайтар. Сол шекараны іздейтін екілік іздеуді қолданып көр.",
    ),
    cases: [
      { args: [[1, 3, 3, 7], 3], expected: 1 },
      { args: [[2, 2, 2], 2], expected: 0 },
      { args: [[1, 5, 9], 9], expected: 2 },
      { args: [[1, 5, 9], 8], expected: -1 },
      { args: [[], 1], expected: -1 },
    ],
  },
] as const;
