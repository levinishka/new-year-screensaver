export const CONFIG = {
  // Целевая дата Нового года (локальное время компьютера: 1 января 2027, 00:00:00)
  targetDate: new Date(2027, 0, 1, 0, 0, 0, 0),

  // Длительность каждой фоновой сцены и плавного перехода между ними
  sceneDurationMs: 5 * 60 * 1000, // 5 минут
  sceneTransitionMs: 3000,        // 3 секунды

  // Пожелания из файла wishes.txt
  wishIntervalMs: 5 * 60 * 1000,  // раз в 5 минут
  wishDisplayMs: 60 * 1000,       // показывается 1 минуту
  wishInitialDelayMs: 15 * 1000,  // первое приветственное пожелание через 15 секунд после старта

  // Появление барашка внизу экрана
  sheepIntervalMinMs: 150 * 1000, // от 2.5 минут
  sheepIntervalMaxMs: 240 * 1000, // до 4 минут
  sheepInitialDelayMs: 20 * 1000, // первый выход через 20 секунд после старта

  // Прогулка Деда Мороза внизу экрана
  dedMorozIntervalMinMs: 210 * 1000, // от 3.5 минут
  dedMorozIntervalMaxMs: 330 * 1000, // до 5.5 минут
  dedMorozInitialDelayMs: 75 * 1000, // первый выход через 75 секунд после старта

  // Прогулка Снегурочки внизу экрана
  snegurochkaIntervalMinMs: 220 * 1000,
  snegurochkaIntervalMaxMs: 340 * 1000,
  snegurochkaInitialDelayMs: 110 * 1000,

  // Прогулка пингвинёнка внизу экрана
  penguinIntervalMinMs: 170 * 1000,
  penguinIntervalMaxMs: 280 * 1000,
  penguinInitialDelayMs: 40 * 1000,

  // Полёт полярной совы в верхней части экрана
  owlIntervalMinMs: 190 * 1000,
  owlIntervalMaxMs: 310 * 1000,
  owlInitialDelayMs: 90 * 1000,

  // Появление ёлочки или снеговика внизу экрана
  cameoIntervalMinMs: 180 * 1000, // от 3 минут
  cameoIntervalMaxMs: 300 * 1000, // до 5 минут
  cameoDisplayMs: 20 * 1000,      // гостит 20 секунд
  cameoInitialDelayMs: 50 * 1000, // первый гость через 50 секунд после старта

  // Финал перед полуночью
  finaleSeconds: 12,              // за 12 секунд цифры становятся на весь экран
  testFinaleStartSeconds: 15,     // при нажатии T тест начинается с 15 секунд
  midnightBannerDurationMs: 25 * 1000, // сколько держится полноэкранный баннер и усиленный салют в полночь
};
