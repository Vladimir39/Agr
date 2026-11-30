/* Прототип агрегатора: контент и строки интерфейса в одном месте.
   Все названия отелей, ресторанов, гидов и поставщиков вымышленные.
   Реальные места региона используются только как географические объекты (допущение).
   Часы, цены и расстояния — примеры для прототипа, а не справочные данные. */

window.PROTO = {};

/* ---------- Строки интерфейса (ключи i18n) ---------- */
PROTO.t = {
  'app.name': 'Всё для поездки',
  'nav.favorites': 'Избранное',
  'search.placeholder': 'Место, экскурсия, отель или событие',
  'search.submit': 'Найти',
  'source.own': 'Бронь здесь',
  'source.partner': 'На сайте партнёра',
  'source.info': 'Справка',
  'source.own.long': 'Бронирование и оплата здесь',
  'source.partner.long': 'Переход на сайт партнёра',
  'source.info.long': 'Только информация',
  'cta.book': 'Забронировать',
  'cta.partner': 'Перейти к партнёру',
  'cta.route': 'Как добраться',
  'cta.open': 'Открыть',
  'fav.add': 'Добавить в избранное',
  'fav.remove': 'Убрать из избранного',
  'fav.added': 'Добавлено в избранное',
  'fav.removed': 'Убрано из избранного',
  'fav.open': 'Открыть',
  'results.count.one': 'предложение',
  'results.count.few': 'предложения',
  'results.count.many': 'предложений',
  'results.empty.title': 'Ничего не нашлось',
  'results.empty.own': 'В этой категории пока нельзя забронировать прямо здесь. Предложения партнёров на месте: снимите фильтр, чтобы их увидеть.',
  'results.empty.query': 'По запросу «{q}» ничего нет. Попробуйте другое слово или откройте категорию.',
  'results.empty.reset': 'Показать все предложения',
  'results.all': 'Все предложения',
  'results.query': 'Поиск: «{q}»',
  'map.stub': 'Схема-заглушка, не настоящая карта',
  'per.person': 'за человека',
  'per.night': 'за ночь',
  'per.day': 'за сутки',
  'per.trip': 'за поездку',
  'price.from': 'от',
  'order.prefix': '№',
};

/* ---------- Иконки (SVG-спрайт, штрих 1.8) ---------- */
PROTO.icons = {
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  heart: '<path d="M19.5 12.6 12 20l-7.5-7.4A4.8 4.8 0 0 1 12 6.4a4.8 4.8 0 0 1 7.5 6.2Z"/>',
  map: '<path d="M9 4 3.5 6v14L9 18l6 2 5.5-2V4L15 6 9 4Z"/><path d="M9 4v14M15 6v14"/>',
  list: '<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r=".6"/><circle cx="4.5" cy="12" r=".6"/><circle cx="4.5" cy="18" r=".6"/>',
  back: '<path d="M19 12H5m6-6-6 6 6 6"/>',
  external: '<path d="M8 16 17 7M9 7h8v8"/>',
  arrow: '<path d="M5 12h14m-6-6 6 6-6 6"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  checkCircle: '<circle cx="12" cy="12" r="9"/><path d="m8 12.5 2.8 2.8L16.5 9.5"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5.5M12 7.6v.1"/>',
  calendar: '<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  users: '<circle cx="9" cy="8.5" r="3.5"/><path d="M2.8 19.5a6.3 6.3 0 0 1 12.4 0"/><path d="M15.5 5.3a3.5 3.5 0 0 1 0 6.4M18 14.2a6.3 6.3 0 0 1 3.2 5.3"/>',
  pin: '<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11Z"/><circle cx="12" cy="10" r="2.4"/>',
  tours: '<path d="M5 21V4"/><path d="M5 4.5c4-2 7 2 11.5 0V13c-4.5 2-7.5-2-11.5 0"/>',
  events: '<path d="M4 8.5V6a1.5 1.5 0 0 1 1.5-1.5h13A1.5 1.5 0 0 1 20 6v2.5a2.5 2.5 0 0 0 0 5V16a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 16v-2.5a2.5 2.5 0 0 0 0-5Z"/><path d="M14 4.5v13" stroke-dasharray="2 2.2"/>',
  stay: '<path d="M3 19.5v-12M3 15h18v4.5M21 15v-3.5a3 3 0 0 0-3-3h-7V15"/><circle cx="7" cy="11.2" r="1.8"/>',
  transport: '<rect x="5" y="3.5" width="14" height="14" rx="3"/><path d="M5 11h14M8.5 20.5l1.5-3M15.5 20.5l-1.5-3"/><circle cx="8.6" cy="14.3" r=".6"/><circle cx="15.4" cy="14.3" r=".6"/>',
  cars: '<path d="M5 16.5V12l2-5h10l2 5v4.5"/><path d="M3.5 16.5h17v2h-17zM5 12h14"/><circle cx="8" cy="18.7" r="1.3"/><circle cx="16" cy="18.7" r="1.3"/>',
  food: '<path d="M7 3v8M4.5 3v5a2.5 2.5 0 0 0 5 0V3M7 11v10"/><path d="M17 21V3c-2.2 1.2-3.3 3.6-3.3 7v3.5H17"/>',
  sights: '<path d="M3 20.5h18M5 20.5V10M19 20.5V10M9 20.5V10M15 20.5V10M3.5 10h17L12 4 3.5 10Z"/>',
  minus: '<path d="M6 12h12"/>',
  plus: '<path d="M12 6v12M6 12h12"/>',
  x: '<path d="m6 6 12 12M18 6 6 18"/>',
  locate: '<circle cx="12" cy="12" r="3"/><path d="M12 2.5V5M12 19v2.5M2.5 12H5M19 12h2.5"/><circle cx="12" cy="12" r="7"/>',
  shield: '<path d="M12 3 5 6v5.5c0 4.2 2.9 7.8 7 9.5 4.1-1.7 7-5.3 7-9.5V6l-7-3Z"/><path d="m9 12 2.2 2.2L15.5 10"/>',
  sliders: '<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>',
  compass: '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5 5-2Z"/>',
  ruble: '<path d="M8 20V4h5.5a4 4 0 0 1 0 8H6M6 16h9"/>',
  lang: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.7 5.6 3.7 9s-1.2 6.4-3.7 9c-2.5-2.6-3.7-5.6-3.7-9S9.5 5.6 12 3Z"/>',
  wave: '<path d="M2.5 15c2.4 0 2.4-2 4.8-2s2.4 2 4.7 2 2.4-2 4.7-2 2.4 2 4.8 2M2.5 19.5c2.4 0 2.4-2 4.8-2s2.4 2 4.7 2 2.4-2 4.7-2 2.4 2 4.8 2"/><path d="M12 10V3.5M9 6.5l3-3 3 3"/>',
  coffee: '<path d="M4.5 9h12v5a5 5 0 0 1-5 5h-2a5 5 0 0 1-5-5V9ZM16.5 10.5h1.5a2.5 2.5 0 0 1 0 5h-2"/><path d="M8 3.5v2M11 3.5v2M14 3.5v2"/>',
  ticket: '<path d="M4 8.5V6a1.5 1.5 0 0 1 1.5-1.5h13A1.5 1.5 0 0 1 20 6v2.5a2.5 2.5 0 0 0 0 5V16a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 16v-2.5a2.5 2.5 0 0 0 0-5Z"/>',
  train: '<rect x="5.5" y="3" width="13" height="14" rx="3"/><path d="M5.5 10.5h13M9 21l1.5-4M15 21l-1.5-4"/><circle cx="9" cy="13.7" r=".6"/><circle cx="15" cy="13.7" r=".6"/>',
  plane: '<path d="M10.5 13.5 4 12l-1-1.8 8.2-.7L15.5 4c.9-.9 2.6-1.2 3.4-.4.8.8.5 2.5-.4 3.4l-5.5 4.3-.7 8.2-1.8-1-1.5-6.5"/>',
  taxi: '<path d="M5 16.5V12l2-5h10l2 5v4.5"/><path d="M3.5 16.5h17v2h-17zM5 12h14M10 7V4.5h4V7"/>',
};
PROTO.icon = (name, cls = '') =>
  `<svg class="icon ${cls}" viewBox="0 0 24 24" aria-hidden="true">${PROTO.icons[name] || ''}</svg>`;

/* ---------- Категории ---------- */
PROTO.categories = [
  { id: 'tours',     name: 'Экскурсии',              icon: 'tours',     how: ['own'],              lead: 'Пешие, на машине и по морю. Бронь и оплата прямо здесь.' },
  { id: 'events',    name: 'Афиша',                  icon: 'events',    how: ['own', 'partner'],   lead: 'Концерты, фестивали и мастер-классы на ближайшие недели.' },
  { id: 'stay',      name: 'Жильё',                  icon: 'stay',      how: ['own', 'partner'],   lead: 'Гостевые дома от хозяев и отели у партнёров.' },
  { id: 'transport', name: 'Транспорт и такси',      icon: 'transport', how: ['own', 'partner', 'info'], lead: 'Трансферы, такси, билеты и расписания электричек.' },
  { id: 'cars',      name: 'Аренда авто',            icon: 'cars',      how: ['partner'],          lead: 'Машины прокатных компаний, бронь у партнёров.' },
  { id: 'food',      name: 'Рестораны',              icon: 'food',      how: ['info', 'partner'],  lead: 'Где поесть: адреса, часы и бронь столиков у партнёров.' },
  { id: 'sights',    name: 'Достопримеча­тельности',  icon: 'sights',    how: ['info'],             lead: 'Что посмотреть: часы работы, адреса и экскурсии туда.' },
];

/* ---------- Изображения ---------- */
const IMG = 'img/';
PROTO.img = {
  hero: IMG + 'hero.jpg', tour: IMG + 'tour.jpg', villa: IMG + 'villa.jpg',
  room: IMG + 'room.jpg', food: IMG + 'food.jpg', event: IMG + 'event.jpg',
  'cover-s5': IMG + 'cover-s5-living.jpg', 'cover-s5-balcony': IMG + 'cover-s5-balcony.jpg', 'cover-s5-kitchen': IMG + 'cover-s5-kitchen.jpg',
  'cover-s5-bedroom': IMG + 'cover-s5-bedroom.jpg', 'cover-s6': IMG + 'cover-s6-terrace.jpg', 'cover-s6-studio': IMG + 'cover-s6-studio.jpg',
};

/* ---------- Предложения ----------
   type: own | partner | info
   x, y — положение на схеме карты в процентах (viewBox 1000×680) */
PROTO.offers = [
  /* Экскурсии — своя бронь */
  { id: 't1', cat: 'tours', type: 'own', title: 'Куршская коса: дюны, Танцующий лес и высота Эфа', place: 'Зеленоградск', dur: '6 часов', group: 'до 12 человек', lang: 'Русский', price: 2400, unit: 'per.person', img: 'tour', pos: 'center 60%', x: 50, y: 25, guide: 'Анна Лебедева', meet: 'Зеленоградск, у вокзала',
    text: ['Едем на косу на небольшом автобусе и проходим три точки пешком: Танцующий лес с изогнутыми соснами, деревянную тропу через дюны и смотровую площадку на высоте Эфа, откуда видно и море, и залив.', 'По дороге гид рассказывает, как коса появилась и почему её до сих пор укрепляют вручную. Обед в кафе посёлка Рыбачий в стоимость не входит.'],
    route: [[44, 37], [47.5, 31], [50, 25], [55, 18]] },
  { id: 't2', cat: 'tours', type: 'own', title: 'Остров Канта и Рыбная деревня пешком', place: 'Калининград', dur: '2,5 часа', group: 'до 15 человек', lang: 'Русский, английский', price: 1200, unit: 'per.person', img: 'hero', pos: 'center 55%', x: 41, y: 62, guide: 'Илья Сорокин', meet: 'Калининград, Рыбная деревня',
    text: ['Неспешная прогулка по историческому центру: собор на острове, мосты через Преголю и набережная Рыбной деревни.', 'Подходит для первого дня в городе и для поездки с детьми.'] },
  { id: 't3', cat: 'tours', type: 'own', title: 'Светлогорск: курортные виллы и морской променад', place: 'Светлогорск', dur: '3 часа', group: 'до 12 человек', lang: 'Русский', price: 1500, unit: 'per.person', img: 'villa', pos: 'center 45%', x: 30, y: 35, guide: 'Марина Белова', meet: 'Светлогорск, у курортного парка',
    text: ['Архитектура старого курорта: деревянные виллы начала XX века, сосновый парк и спуск к морю.'] },
  { id: 't4', cat: 'tours', type: 'own', title: 'Янтарный берег: пляж и смотровая над карьером', place: 'Янтарный', dur: '4 часа', group: 'до 10 человек', lang: 'Русский', price: 2100, unit: 'per.person', img: 'tour', pos: 'left 40%', x: 14, y: 40, guide: 'Олег Крылов', meet: 'Калининград, Южный вокзал',
    text: ['Поездка на западное побережье: широкий пляж, сосны и смотровая площадка.'] },
  { id: 't5', cat: 'tours', type: 'own', title: 'Вечерний город: форты и городские ворота', place: 'Калининград', dur: '3 часа', group: 'до 8 человек', lang: 'Русский', price: 1800, unit: 'per.person', img: 'hero', pos: 'right 40%', x: 37, y: 58, guide: 'Илья Сорокин', meet: 'Калининград, площадь Победы',
    text: ['Объезжаем на минивэне кольцо укреплений и останавливаемся у трёх городских ворот.'] },

  /* Афиша — своя и партнёрская */
  { id: 'e1', cat: 'events', type: 'own', title: 'Органный вечер: Бах и современники', place: 'Калининград', dur: '6 декабря, 19:00', group: 'места в партере', lang: '', price: 900, unit: 'per.person', img: 'event', pos: 'center 40%', x: 42, y: 64, guide: 'Камерный оркестр «Преголь»', meet: 'Калининград, остров Канта',
    text: ['Полуторачасовая программа органной музыки в старом кирпичном зале. Организатор продаёт билеты здесь.'] },
  { id: 'e2', cat: 'events', type: 'partner', title: 'Зимний джаз на набережной', place: 'Калининград', dur: '13–14 декабря', price: 1500, unit: 'per.person', img: 'food', pos: 'center 85%', x: 43, y: 60, provider: 'Билетный сервис',
    text: ['Два вечера живой музыки в шатре у воды. Билеты продаёт партнёрский билетный сервис.'] },
  { id: 'e3', cat: 'events', type: 'own', title: 'Мастер-класс: украшение из янтаря своими руками', place: 'Зеленоградск', dur: '2 часа', group: 'до 6 человек', price: 1300, unit: 'per.person', img: 'room', pos: 'center 70%', x: 45, y: 38, guide: 'Мастерская «Солнечный камень»', meet: 'Зеленоградск, Курортный проспект',
    text: ['Шлифуем и оправляем кусочек янтаря, украшение забираете с собой.'] },

  /* Жильё — своё и партнёрское */
  { id: 's1', cat: 'stay', type: 'own', title: 'Гостевой дом «Сосны у моря»', place: 'Зеленоградск', dur: '300 м до моря', group: 'до 4 гостей', price: 4800, unit: 'per.night', img: 'villa', pos: 'center 50%', x: 44.5, y: 36, guide: 'Хозяйка Светлана', meet: 'Зеленоградск',
    text: ['Пять номеров в старой вилле, завтрак из местных продуктов, велосипеды для гостей.'] },
  /* Квартиры частных хозяев с бронью здесь и обзором 360° (вымышленные, панорамы — иллюстрации Codex) */
  { id: 's5', cat: 'stay', type: 'own', title: 'Квартира с видом на собор', place: 'Калининград', dur: '5 минут до острова Канта', group: '2 комнаты, до 4 гостей', price: 5200, unit: 'per.night', img: 'cover-s5', pos: 'center 55%', gallery: ['cover-s5-balcony', 'cover-s5-kitchen'], x: 42, y: 61.5, guide: 'Хозяин Дмитрий Каменев', meet: 'Калининград, набережная Преголи',
    text: ['Двухкомнатная квартира в довоенном кирпичном доме на набережной. Из гостиной и с балкона видно реку и собор на острове.', 'Кухня-столовая, спальня с двуспальной кроватью, диван в гостиной раскладывается. Заезд с 14:00, выезд до 12:00.'] },
  { id: 's6', cat: 'stay', type: 'own', title: 'Студия с террасой у дюн', place: 'Зеленоградск', dur: '200 м до моря', group: 'студия, до 2 гостей', price: 3600, unit: 'per.night', img: 'cover-s6', pos: 'center 60%', gallery: ['cover-s6-studio', 'villa'], x: 45.5, y: 35.5, guide: 'Хозяйка Ольга Ветрова', meet: 'Зеленоградск',
    text: ['Студия с отдельным входом и своей деревянной террасой среди сосен. До пляжа по тропе через дюны три минуты.', 'Кухонный уголок, душ, два шезлонга на террасе.'] },

  { id: 's2', cat: 'stay', type: 'partner', title: 'Отель «Балтийская дача»', place: 'Светлогорск', dur: '400 м до моря', group: 'завтрак включён', price: 5900, unit: 'per.night', img: 'room', pos: 'center 50%', x: 29, y: 36.5, provider: 'Сервис бронирования отелей', stars: '4 звезды',
    text: ['Небольшой отель в сосновом парке, в десяти минутах пешком от променада. Номера с видом на парк, завтрак, сауна.', 'Наличие номеров, точная цена и условия отмены показываются на сайте партнёра в момент бронирования.'] },
  { id: 's3', cat: 'stay', type: 'partner', title: 'Апартаменты «Набережная Преголи»', place: 'Калининград', dur: 'центр города', group: 'кухня, до 3 гостей', price: 4200, unit: 'per.night', img: 'hero', pos: 'right 70%', x: 40, y: 60, provider: 'Сервис бронирования отелей',
    text: ['Студии с видом на реку в пяти минутах от Рыбной деревни.'] },
  { id: 's4', cat: 'stay', type: 'own', title: 'Мансарда у Королевских ворот', place: 'Калининград', dur: 'центр города', group: 'до 2 гостей', price: 3900, unit: 'per.night', img: 'room', pos: 'left 50%', x: 42.5, y: 57.5, guide: 'Хозяин Дмитрий', meet: 'Калининград',
    text: ['Светлая мансарда в доме 1930-х годов с окнами во двор.'] },
  /* Транспорт и такси */
  { id: 'tr1', cat: 'transport', type: 'own', title: 'Трансфер из аэропорта в Зеленоградск', place: 'Аэропорт → Зеленоградск', dur: '30 минут', group: 'до 3 пассажиров', price: 1900, unit: 'per.trip', tile: 'taxi', x: 47, y: 48, guide: 'Служба «Балтийский трансфер»', meet: 'Аэропорт, зал прилёта',
    text: ['Водитель встречает с табличкой в зале прилёта. Цена фиксированная и не меняется из-за задержки рейса.'] },
  { id: 'tr2', cat: 'transport', type: 'partner', title: 'Такси по городу и к морю', place: 'Калининград и побережье', dur: 'подача 5–10 минут', price: 250, unit: 'per.trip', tile: 'taxi', x: 39, y: 64, provider: 'Сервис вызова такси',
    text: ['Вызов такси через партнёрский сервис.'] },
  { id: 'tr3', cat: 'transport', type: 'info', title: 'Электрички к морю: расписание', place: 'Калининград → Зеленоградск, Светлогорск', dur: 'каждый час', tile: 'train', x: 38, y: 54,
    text: ['С Северного вокзала до Зеленоградска и Светлогорска. Расписание в прототипе условное.'] },
  { id: 'tr4', cat: 'transport', type: 'partner', title: 'Авиа и ж/д билеты в Калининград', place: 'Из Москвы и Санкт-Петербурга', dur: 'в пути от 2 часов', price: 3500, unit: 'per.person', tile: 'plane', x: 47.5, y: 46, provider: 'Сервис продажи билетов',
    text: ['Подбор билетов на сайте партнёра.'] },

  /* Аренда авто — только партнёры */
  { id: 'c1', cat: 'cars', type: 'partner', title: 'Компактный седан, автомат', place: 'Калининград, выдача в аэропорту', dur: 'от 1 суток', group: '5 мест', price: 2300, unit: 'per.day', tile: 'cars', x: 46, y: 49, provider: 'Сервис проката автомобилей',
    text: ['Прокатная компания-партнёр. Залог и страховка на сайте партнёра.'] },
  { id: 'c2', cat: 'cars', type: 'partner', title: 'Кроссовер для поездки на косу', place: 'Калининград', dur: 'от 2 суток', group: '5 мест', price: 3800, unit: 'per.day', tile: 'cars', x: 41, y: 59, provider: 'Сервис проката автомобилей',
    text: ['Прокатная компания-партнёр.'] },

  /* Рестораны — справка и партнёр */
  { id: 'f1', cat: 'food', type: 'partner', title: 'Ресторан «Коптильня на Преголе»', place: 'Калининград, набережная', dur: 'средний чек 1 800 ₽', price: 1800, unit: 'per.person', img: 'food', pos: 'center 50%', x: 43.5, y: 62.5, provider: 'Сервис бронирования столиков',
    text: ['Балтийская кухня: копчёная рыба, уха, ржаной хлеб. Столик бронируется у партнёра.'] },
  { id: 'f2', cat: 'food', type: 'info', title: 'Кофейня «Марципан и корица»', place: 'Зеленоградск', dur: '08:00–21:00 (пример)', tile: 'coffee', x: 43, y: 37.5,
    text: ['Кофейня у променада. Без брони, просто приходите.'] },

  /* Достопримечательности — справка */
  { id: 'i1', cat: 'sights', type: 'info', title: 'Кафедральный собор на острове Канта', place: 'Калининград, остров Канта', dur: 'вход от 400 ₽ (пример)', img: 'hero', pos: '46% 48%', x: 41.5, y: 63,
    hours: [['Пн–Пт', '10:00–18:00'], ['Сб–Вс', '10:00–19:00'], ['Концерты', 'по афише']],
    address: 'Калининград, остров Канта', tours: ['t2', 't5'],
    text: ['Кирпичный готический собор XIV века на острове посреди Преголи. Внутри музей и органный зал, вокруг тихий парк со скульптурами.', 'Остров соединён с берегами пешеходными мостами, от Рыбной деревни идти пять минут.'] },
  { id: 'i2', cat: 'sights', type: 'info', title: 'Высота Эфа на Куршской косе', place: 'Куршская коса, 42-й км', dur: 'вход в нацпарк по билету (пример)', img: 'tour', pos: 'right 30%', x: 55, y: 18,
    hours: [['Ежедневно', 'светлое время суток']], address: 'Куршская коса, 42-й км', tours: ['t1'],
    text: ['Деревянная тропа через дюны и смотровые площадки над морем и заливом.'] },
  { id: 'i3', cat: 'sights', type: 'info', title: 'Рыбная деревня и маяк', place: 'Калининград, набережная', dur: 'открыто круглосуточно', img: 'hero', pos: '85% 30%', x: 44, y: 61,
    hours: [['Ежедневно', 'круглосуточно']], address: 'Калининград, набережная Преголи', tours: ['t2'],
    text: ['Квартал в стиле старого города с маяком-смотровой и кафе у воды.'] },
];

PROTO.popular = ['t1', 's5', 'i1', 'e1', 's2', 'f1', 's6', 'c1'];
PROTO.byId = (id) => PROTO.offers.find((o) => o.id === id);
PROTO.cat = (id) => PROTO.categories.find((c) => c.id === id);

/* Плитка категорий на главной (паттерн из референса 2026-11-30_categories-tiles):
   порядок, ширина на десктопе (колонки из 12) и объёмный предмет справа снизу.
   Картинки: docs/design/generated/cat-*-v1.png (Codex), вырезаны с фона скриптом scripts/cutout-image.ps1 в img/cat-*.png.
   Настройки предмета: h — высота от высоты плитки, r и b — вынос за правый и нижний край. */
PROTO.catTiles = [
  { id: 'stay',      span: 5, img: 'img/cat-stay.png',      h: 1.08, r: '6%',   b: '-30%' },
  { id: 'tours',     span: 4, img: 'img/cat-tours.png',     h: 1.0,  r: '-6%',  b: '-22%' },
  { id: 'events',    span: 3, img: 'img/cat-events.png',    h: 0.84, r: '2%',   b: '-16%' },
  { id: 'transport', span: 3, img: 'img/cat-transport.png', h: 0.76, r: '-12%', b: '-12%' },
  { id: 'cars',      span: 3, img: 'img/cat-cars.png',      h: 0.84, r: '-14%', b: '-14%' },
  { id: 'food',      span: 3, img: 'img/cat-food.png',      h: 0.86, r: '-10%', b: '-18%' },
  { id: 'sights',    span: 3, img: 'img/cat-sights.png',    h: 0.98, r: '-2%',  b: '-26%' },
];

/* ---------- Стартовая страница: регион и место ----------
   ДОПУЩЕНИЕ (не подтверждено): кроме Калининградской области в списке три региона «скоро»
   только для показа паттерна. Какие регионы и когда открывать — открытый вопрос владельцу.
   Фото: docs/design/generated/city-*-v1.png (Codex), копии в img/city-*.jpg|png. Это иллюстрации, а не фото мест. */
Object.assign(PROTO.t, {
  'start.title': 'Куда едем?',
  'start.regions': 'Регионы',
  'start.soon': 'скоро',
  'start.places': 'Популярные места',
  'start.places.prev': 'Предыдущие места',
  'start.places.next': 'Следующие места',
  'start.all': 'Смотреть всю область',
  'start.map': 'Показать на карте',
  'start.soon.title': '{name} скоро',
  'start.soon.text': 'Собираем жильё, экскурсии и события. Пока работает Калининградская область.',
  'start.soon.back': 'Вернуться к Калининградской области',
  'start.photo.note': 'Фото — иллюстрации для прототипа',
  'city.change': 'Сменить',
  'city.label': 'Место поездки',
  'home.cats.title.to': 'Что нужно для поездки {to}',
});
PROTO.regions = [
  { id: 'kaliningrad-oblast', name: 'Калининградская область', lead: 'Море и сосны, дюны Куршской косы и старый город на Преголе.', img: 'img/city-kosa.jpg', live: true },
  { id: 'spb',     name: 'Санкт-Петербург и область', img: 'img/city-spb.jpg' },
  { id: 'karelia', name: 'Карелия',   img: 'img/city-karelia.jpg' },
  { id: 'kazan',   name: 'Татарстан', img: 'img/city-kazan.jpg' },
];
/* in / to — формы для подписей: «в Светлогорске», «в Светлогорск» */
PROTO.places = [
  { id: 'kaliningrad',  name: 'Калининград',   sub: 'Столица области',          in: 'в Калининграде',  to: 'в Калининград',  img: 'img/city-kaliningrad.jpg',  match: 'Калининград' },
  { id: 'kosa',         name: 'Куршская коса', sub: 'Дюны и национальный парк', in: 'на Куршской косе', to: 'на Куршскую косу', img: 'img/city-kosa.jpg',        match: 'Куршская коса' },
  { id: 'svetlogorsk',  name: 'Светлогорск',   sub: 'Курорт над морем',          in: 'в Светлогорске',  to: 'в Светлогорск',  img: 'img/city-svetlogorsk.jpg',  match: 'Светлогорск' },
  { id: 'zelenogradsk', name: 'Зеленоградск',  sub: 'Променад и пляжи',          in: 'в Зеленоградске', to: 'в Зеленоградск', img: 'img/city-zelenogradsk.jpg', match: 'Зеленоградск' },
  { id: 'yantarny',     name: 'Янтарный',      sub: 'Широкий песчаный пляж',     in: 'в Янтарном',      to: 'в Янтарный',     img: 'img/city-yantarny.jpg',     match: 'Янтарный' },
  { id: 'baltiysk',     name: 'Балтийск',      sub: 'Маяк и старая крепость',    in: 'в Балтийске',     to: 'в Балтийск',     img: 'img/city-baltiysk.jpg',     match: 'Балтийск' },
];
PROTO.regionPlace = { id: 'kaliningrad-oblast', name: 'Калининградская область', in: 'в Калининградской области', to: 'в Калининградскую область' };
PROTO.place = (id) => PROTO.places.find((p) => p.id === id) || (id === PROTO.regionPlace.id ? PROTO.regionPlace : null);

/* =========================================================
   2026-11-30: кабинет пользователя, кабинет поставщика, обзор 360°
   Демо-данные вымышленные. Даты задаются смещением в днях от сегодняшнего дня (day),
   чтобы прототип не устаревал. Суммы комиссии — пример: размер комиссии платформы не решён.
   ========================================================= */
Object.assign(PROTO.icons, {
  user: '<circle cx="12" cy="8.5" r="4"/><path d="M4.5 20.5a7.5 7.5 0 0 1 15 0"/>',
  pano: '<path d="M20.6 10.2c.3.5.4 1 .4 1.5 0 2.5-4 4.6-9 4.6s-9-2.1-9-4.6S7 7.1 12 7.1c1.3 0 2.6.1 3.7.4"/><path d="m13.6 13.8 2 2.4-2.4 2"/><circle cx="12" cy="11.6" r="1.3"/>',
  star: '<path d="m12 3.8 2.5 5.1 5.6.8-4.1 3.9 1 5.6-5-2.6-5 2.6 1-5.6-4.1-3.9 5.6-.8L12 3.8Z"/>',
  grid: '<rect x="3.5" y="3.5" width="7" height="7" rx="2"/><rect x="13.5" y="3.5" width="7" height="7" rx="2"/><rect x="3.5" y="13.5" width="7" height="7" rx="2"/><rect x="13.5" y="13.5" width="7" height="7" rx="2"/>',
  wallet: '<path d="M4 7.5A2.5 2.5 0 0 1 6.5 5H18v3"/><rect x="4" y="8" width="16.5" height="11.5" rx="2.5"/><path d="M15.5 13.7h1.6"/>',
  bubble: '<path d="M20 11.5c0 4-3.6 7-8 7-1.2 0-2.3-.2-3.3-.6L4 19.5l1.3-3.6A6.6 6.6 0 0 1 4 11.5c0-4 3.6-7 8-7s8 3 8 7Z"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2.8v2.4M12 18.8v2.4M21.2 12h-2.4M5.2 12H2.8M18.5 5.5l-1.7 1.7M7.2 16.8l-1.7 1.7M18.5 18.5l-1.7-1.7M7.2 7.2 5.5 5.5"/>',
  logout: '<path d="M14.5 4.5h3A2.5 2.5 0 0 1 20 7v10a2.5 2.5 0 0 1-2.5 2.5h-3"/><path d="M10 16.5 5.5 12 10 7.5M5.5 12H15"/>',
  edit: '<path d="M4.5 19.5h4l10-10a2.8 2.8 0 0 0-4-4l-10 10v4Z"/><path d="m13.5 6.5 4 4"/>',
  upload: '<path d="M12 15.5V4.5M7.5 9 12 4.5 16.5 9"/><path d="M4.5 15v2.5a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V15"/>',
  image: '<rect x="3.5" y="4.5" width="17" height="15" rx="3"/><circle cx="9" cy="10" r="1.8"/><path d="m20.5 16-4.5-4.5-8.5 8"/>',
  trash: '<path d="M4.5 7h15M9.5 7V4.8h5V7M6.5 7l.8 12.2a1.5 1.5 0 0 0 1.5 1.3h6.4a1.5 1.5 0 0 0 1.5-1.3L17.5 7"/>',
  download: '<path d="M12 4.5v11M7.5 11l4.5 4.5 4.5-4.5"/><path d="M4.5 19.5h15"/>',
  chevron: '<path d="m9 5.5 6.5 6.5L9 18.5"/>',
  chevronL: '<path d="M15 5.5 8.5 12l6.5 6.5"/>',
  drag: '<path d="M8 13V6.5a1.5 1.5 0 0 1 3 0V12m0-1.5v-6a1.5 1.5 0 0 1 3 0V12m0-5a1.5 1.5 0 0 1 3 0v5m0-2.5a1.5 1.5 0 0 1 3 0v4.5a7 7 0 0 1-7 7h-1.3a6 6 0 0 1-4.8-2.4L4.6 14.6a1.6 1.6 0 0 1 2.4-2.1L8 13.5"/>',
  mail: '<rect x="3.5" y="5.5" width="17" height="13" rx="2.5"/><path d="m4.5 7 7.5 6 7.5-6"/>',
  eye: '<path d="M2.8 12S6.2 5.5 12 5.5 21.2 12 21.2 12 17.8 18.5 12 18.5 2.8 12 2.8 12Z"/><circle cx="12" cy="12" r="3"/>',
  hourglass: '<path d="M7 3.5h10M7 20.5h10M8 3.5c0 4 4 5.5 4 8.5S8 16.5 8 20.5M16 3.5c0 4-4 5.5-4 8.5s4 4.5 4 8.5"/>',
});

Object.assign(PROTO.t, {
  /* шапка и подвал */
  'nav.account': 'Личный кабинет',
  'nav.partners': 'Для партнёров',
  'footer.note': 'Кликабельный прототип. Названия, цены и часы работы вымышленные, оплата не проводится.',
  'footer.ranking': 'Как формируется выдача',
  'footer.account': 'Личный кабинет',
  'footer.favorites': 'Избранное',
  'footer.partners': 'Кабинет партнёра',

  /* 360° */
  'pano.badge': '360°',
  'pano.open': 'Обзор 360°',
  'pano.room.one': 'комната', 'pano.room.few': 'комнаты', 'pano.room.many': 'комнат',
  'pano.section': 'Обзор 360°',
  'pano.section.sub': 'Осмотритесь в каждой комнате до брони. Тяните мышью или пальцем, колесо — приближение.',
  'pano.hint': 'Тяните, чтобы осмотреться',
  'pano.close': 'Закрыть обзор',
  'pano.zoomIn': 'Приблизить', 'pano.zoomOut': 'Отдалить',
  'pano.prev': 'Предыдущая комната', 'pano.next': 'Следующая комната',
  'pano.roomsLabel': 'Комнаты',
  'pano.note': 'Панорамы — иллюстрации для прототипа',
  'pano.counter': '{i} из {n}',

  /* кабинет пользователя */
  'acc.title': 'Личный кабинет',
  'acc.nav.bookings': 'Мои брони',
  'acc.nav.favorites': 'Избранное',
  'acc.nav.profile': 'Профиль',
  'acc.nav.settings': 'Настройки',
  'acc.logout': 'Выйти',
  'acc.demo': 'Демо-аккаунт, вход не нужен',
  'acc.tab.upcoming': 'Предстоящие',
  'acc.tab.past': 'Прошедшие',
  'acc.status.confirmed': 'Подтверждена',
  'acc.status.pending': 'Ждёт ответа хозяина',
  'acc.status.partner': 'Бронь у партнёра',
  'acc.status.done': 'Завершена',
  'acc.status.cancelled': 'Отменена',
  'acc.act.ticket': 'Билет',
  'acc.act.voucher': 'Ваучер',
  'acc.act.cancel': 'Отменить',
  'acc.act.partner': 'Открыть у партнёра',
  'acc.act.offer': 'Открыть предложение',
  'acc.act.review': 'Оставить отзыв',
  'acc.act.again': 'Забронировать снова',
  'acc.order': 'Заказ',
  'acc.partner.note': 'Бронь, оплата и отмена — на сайте партнёра. Мы сохранили переход, чтобы предложение было под рукой.',
  'acc.pending.note': 'Хозяин подтверждает брони вручную. Ответ придёт по SMS, деньги спишутся только после подтверждения.',
  'acc.free.until': 'Бесплатная отмена до {d}',
  'acc.clicked': 'Переход к партнёру {d}',
  'acc.empty.upcoming.title': 'Предстоящих поездок нет',
  'acc.empty.upcoming.text': 'Забронируйте экскурсию, жильё или трансфер, и бронь появится здесь вместе с билетом.',
  'acc.empty.cta': 'Найти, куда поехать',
  'acc.cancel.title': 'Отменить бронь?',
  'acc.cancel.free': 'Отмена бесплатная: вернём {sum} на карту, с которой платили.',
  'acc.cancel.pending': 'Хозяин ещё не подтвердил бронь, деньги не списаны.',
  'acc.cancel.confirm': 'Отменить бронь',
  'acc.cancel.keep': 'Оставить бронь',
  'acc.cancel.done': 'Бронь отменена. В прототипе деньги не списывались.',
  'acc.cancel.terms': 'Условия отмены — заглушка до решения по оферте.',
  'acc.voucher.show': 'Покажите код на месте',
  'acc.voucher.pdf': 'Скачать PDF',
  'acc.voucher.close': 'Закрыть',
  'acc.voucher.stub': 'В прототипе PDF не создаётся.',
  'acc.review.stub': 'Заглушка: здесь откроется форма отзыва.',
  'acc.reviewed': 'Ваш отзыв: 5 из 5',
  'acc.refund': 'Деньги вернулись на карту {d}',
  'acc.new': 'Новая',
  'acc.fav.sub': 'Те же сердечки, что на карточках. Хранятся в этом браузере.',
  'acc.profile.name': 'Имя и фамилия',
  'acc.profile.phone': 'Телефон',
  'acc.profile.phone.hint': 'На этот номер приходят подтверждения броней',
  'acc.profile.email': 'Электронная почта',
  'acc.profile.email.hint': 'Сюда отправим чеки, билеты и ваучеры',
  'acc.profile.save': 'Сохранить',
  'acc.profile.saved': 'Профиль сохранён',
  'acc.settings.theme': 'Оформление',
  'acc.settings.theme.system': 'Как в системе',
  'acc.settings.theme.light': 'Светлое',
  'acc.settings.theme.dark': 'Тёмное',
  'acc.settings.lang': 'Язык',
  'acc.settings.lang.note': 'Другие языки появятся позже',
  'acc.settings.notify': 'Уведомления',
  'acc.settings.n.sms': 'SMS о бронях и изменениях',
  'acc.settings.n.sms.hint': 'Не выключаются: без них вы не узнаете об отмене',
  'acc.settings.n.remind': 'Напоминание за день до поездки',
  'acc.settings.n.digest': 'Письма с подборками',
  'acc.settings.danger': 'Аккаунт',
  'acc.settings.delete': 'Удалить аккаунт',
  'acc.stub.logout': 'В прототипе выйти нельзя: это демо-аккаунт.',
  'acc.stub.delete': 'Заглушка: удаление аккаунта с подтверждением по SMS.',

  /* кабинет поставщика */
  'sup.title': 'Кабинет партнёра',
  'sup.toSite': 'На сайт',
  'sup.verified': 'Проверен',
  'sup.kind': 'Частный поставщик',
  'sup.nav.dashboard': 'Сводка',
  'sup.nav.offers': 'Предложения',
  'sup.nav.bookings': 'Брони',
  'sup.nav.calendar': 'Календарь',
  'sup.nav.payouts': 'Выплаты',
  'sup.nav.reviews': 'Отзывы',
  'sup.nav.help': 'Помощь партнёрам',
  'sup.add': 'Добавить предложение',
  'sup.dash.waiting': 'Ждут вашего ответа',
  'sup.dash.waiting.sub': 'Гость получит ответ по SMS. Деньги спишутся, когда вы примете бронь.',
  'sup.dash.noWaiting': 'Все брони обработаны. Новые появятся здесь.',
  'sup.dash.upcoming': 'Ближайшие заезды',
  'sup.dash.load': 'Занятость на 14 дней',
  'sup.dash.reviews': 'Новые отзывы',
  'sup.dash.allReviews': 'Все отзывы',
  'sup.dash.allBookings': 'Все брони',
  'sup.kpi.bookings': 'Новые брони',
  'sup.kpi.revenue': 'Оплачено гостями',
  'sup.kpi.payout': 'К выплате',
  'sup.kpi.rating': 'Рейтинг',
  'sup.kpi.period': 'за 30 дней',
  'sup.accept': 'Принять',
  'sup.decline': 'Отклонить',
  'sup.accepted': 'Бронь принята. Гость получит подтверждение.',
  'sup.declined': 'Бронь отклонена. Гость получит уведомление, деньги не списаны.',
  'sup.decline.title': 'Отклонить бронь?',
  'sup.decline.reason': 'Причина (гость её увидит)',
  'sup.decline.r1': 'Даты уже заняты',
  'sup.decline.r2': 'Не подходит число гостей',
  'sup.decline.r3': 'Другое',
  'sup.decline.comment': 'Комментарий для гостя',
  'sup.decline.confirm': 'Отклонить бронь',
  'sup.decline.cancel': 'Не отклонять',
  'sup.legend.busy': 'Бронь',
  'sup.legend.free': 'Свободно',
  'sup.legend.closed': 'Закрыто вами',
  'sup.legend.pending': 'Ждёт ответа',
  'sup.offers.all': 'Все',
  'sup.st.published': 'Опубликовано',
  'sup.st.moderation': 'На модерации',
  'sup.st.fix': 'Нужны правки',
  'sup.st.draft': 'Черновик',
  'sup.col.offer': 'Предложение',
  'sup.col.price': 'Цена за ночь',
  'sup.col.pano': 'Обзор 360°',
  'sup.col.status': 'Статус',
  'sup.col.views': 'Просмотры',
  'sup.col.order': 'Заказ',
  'sup.col.guest': 'Гость',
  'sup.col.dates': 'Даты',
  'sup.col.sum': 'Сумма',
  'sup.edit': 'Изменить',
  'sup.fix': 'Исправить',
  'sup.continue': 'Продолжить',
  'sup.pano.add': 'Добавить',
  'sup.b.waiting': 'Ждут ответа',
  'sup.b.upcoming': 'Предстоящие',
  'sup.b.done': 'Завершённые',
  'sup.b.cancelled': 'Отменённые',
  'sup.b.empty': 'Здесь пока пусто',
  'sup.cal.title': 'Календарь доступности',
  'sup.cal.hint': 'Нажмите на свободный день, чтобы закрыть его для брони. Ещё раз — открыть.',
  'sup.cal.closed': 'День закрыт для брони',
  'sup.cal.opened': 'День снова открыт',
  'sup.cal.rules': 'Правила брони',
  'sup.cal.minNights': 'Минимум ночей',
  'sup.cal.checkin': 'Заезд',
  'sup.cal.checkout': 'Выезд',
  'sup.cal.confirm': 'Подтверждение брони',
  'sup.cal.confirm.manual': 'вручную',
  'sup.cal.prev': 'Предыдущий месяц',
  'sup.cal.next': 'Следующий месяц',
  'sup.pay.next': 'Следующая выплата',
  'sup.pay.turnover': 'Оплачено гостями',
  'sup.pay.fee': 'Комиссия платформы',
  'sup.pay.net': 'К выплате',
  'sup.pay.example': 'пример',
  'sup.pay.note': 'Размер комиссии платформы ещё не утверждён. Все суммы на этой странице — пример.',
  'sup.pay.account': 'Счёт для выплат',
  'sup.pay.change': 'Изменить реквизиты',
  'sup.pay.history': 'История выплат',
  'sup.pay.col.period': 'Период',
  'sup.pay.col.count': 'Броней',
  'sup.pay.col.date': 'Дата',
  'sup.pay.col.status': 'Статус',
  'sup.pay.st.paid': 'Выплачено',
  'sup.pay.st.processing': 'В обработке',
  'sup.pay.st.scheduled': 'Запланировано',
  'sup.rev.reply': 'Ответить',
  'sup.rev.send': 'Опубликовать ответ',
  'sup.rev.yours': 'Ваш ответ',
  'sup.rev.placeholder': 'Поблагодарите гостя или ответьте на замечание. Ответ увидят все.',
  'sup.rev.sent': 'Ответ опубликован',
  'sup.rev.new': 'Без ответа',
  'sup.stub.help': 'Заглушка: справка для партнёров.',
  'sup.stub.edit': 'Заглушка: редактирование открывает тот же мастер с заполненными шагами.',
  'sup.stub.account': 'Заглушка: смена реквизитов с подтверждением по SMS.',

  /* мастер добавления предложения */
  'wiz.title': 'Новое предложение',
  'wiz.draft': 'Черновик сохраняется сам',
  'wiz.back': 'Назад',
  'wiz.next': 'Далее',
  'wiz.exit': 'Сохранить и выйти',
  'wiz.submit': 'Отправить на модерацию',
  'wiz.step': 'Шаг {i} из {n}',
  'wiz.optional': 'можно позже',
  'wiz.done.title': 'Предложение отправлено на модерацию',
  'wiz.done.text': 'Мы проверим описание, фото и панорамы и напишем вам. Пока предложение видно только вам: в разделе «Предложения» со статусом «На модерации».',
  'wiz.done.cta': 'К предложениям',
  'wiz.done.more': 'Добавить ещё одно',
});

/* Панорамы 360° по предложениям. Изображения: docs/design/generated/pano-*-v1.png (Codex),
   шов по краям сглажен скриптом, копии в img/pano-*.jpg. Это иллюстрации, а не фото объектов.
   yaw — куда смотреть при открытии (градусы, 0 — центр картинки). */
PROTO.panos = {
  s5: [
    { id: 'living',  name: 'Гостиная',      img: 'img/pano-s5-living.jpg',  yaw: 0 },
    { id: 'bedroom', name: 'Спальня',       img: 'img/pano-s5-bedroom.jpg', yaw: -90 },
    { id: 'kitchen', name: 'Кухня',         img: 'img/pano-s5-kitchen.jpg', yaw: -20 },
    { id: 'balcony', name: 'Вид с балкона', img: 'img/pano-s5-balcony.jpg', yaw: -95 },
  ],
  s6: [
    { id: 'terrace', name: 'Терраса', img: 'img/pano-s6-terrace.jpg', yaw: -40 },
    { id: 'studio',  name: 'Студия',  img: 'img/pano-s6-studio.jpg',  yaw: -80 },
  ],
};

/* ---------- Кабинет пользователя: демо-брони ----------
   status: confirmed | pending | partner | done | cancelled.
   day — смещение даты от сегодня; n — человек или ночей (как у предложения). */
PROTO.user = { name: 'Мария Иванова', phone: '+7 900 000-00-00', email: 'maria@example.ru', initials: 'МИ' };
PROTO.myBookings = [
  { no: 'К-241806', id: 't1', day: 6,  time: '09:00', n: 2, status: 'confirmed', freeUntil: 5 },
  { no: 'К-242017', id: 'e1', day: 7,  time: '19:00', n: 2, status: 'confirmed', freeUntil: 6 },
  { no: 'К-241933', id: 's5', day: 13, n: 3, guests: 2, status: 'pending' },
  { no: 'П-1129',   id: 's2', day: 20, n: 2, status: 'partner', clicked: -2 },
  { no: 'К-238114', id: 't2', day: -9,  time: '13:00', n: 2, status: 'done' },
  { no: 'К-237920', id: 'tr1', day: -10, time: '10:30', n: 1, status: 'done', reviewed: true },
  { no: 'П-1036',   id: 'c1', day: -11, n: 3, status: 'partner', clicked: -14 },
  { no: 'К-237455', id: 's1', day: -16, n: 2, status: 'cancelled', refundDay: -15 },
];

/* ---------- Кабинет поставщика (демо: частный хозяин двух квартир) ---------- */
PROTO.supplier = {
  name: 'Дмитрий Каменев', initials: 'ДК', rating: '4,8', reviewsCount: 36,
  kpi: { bookings: 14, bookingsNote: 'на 3 больше, чем месяцем раньше', revenue: 72800, payout: 58400 },
  offers: [
    { id: 's5', status: 'published', views: 1284 },
    { id: 's4', status: 'published', views: 642 },
    { id: 'n1', status: 'moderation', title: 'Двухкомнатная у Верхнего озера', place: 'Калининград', price: 4600, img: 'cover-s5-bedroom', panoCount: 3, views: 0 },
    { id: 'n2', status: 'fix', title: 'Комната в доме у парка', place: 'Калининград', price: 2400, img: 'room', pos: 'right 50%', panoCount: 0, views: 0, reason: 'Модератор: добавьте фото санузла и уточните, общая ли кухня.' },
    { id: 'n3', status: 'draft', title: 'Дом у моря на выходные', place: 'Зеленоградск', price: null, img: null, panoCount: 0, views: 0, progress: 'заполнено 3 шага из 7' },
  ],
  /* state: waiting | upcoming | done | cancelled; day — заезд от сегодня; n — ночей */
  bookings: [
    { no: 'К-242101', guest: 'Ирина Кузнецова', guests: 2, offer: 's5', day: 9,  n: 3, state: 'waiting', created: 'сегодня, 09:12' },
    { no: 'К-242088', guest: 'Павел Орлов',     guests: 3, offer: 's4', day: 16, n: 2, state: 'waiting', created: 'вчера, 21:40' },
    { no: 'К-241933', guest: 'Мария Иванова',   guests: 2, offer: 's5', day: 13, n: 3, state: 'waiting', created: 'вчера, 18:05' },
    { no: 'К-241870', guest: 'Алексей Смирнов', guests: 2, offer: 's5', day: 2,  n: 2, state: 'upcoming' },
    { no: 'К-241812', guest: 'Ольга Никитина',  guests: 1, offer: 's4', day: 4,  n: 4, state: 'upcoming' },
    { no: 'К-241790', guest: 'Сергей Волков',   guests: 4, offer: 's5', day: 5,  n: 2, state: 'upcoming' },
    { no: 'К-241544', guest: 'Наталья Белова',  guests: 2, offer: 's4', day: -6, n: 3, state: 'done' },
    { no: 'К-241402', guest: 'Игорь Лебедев',   guests: 2, offer: 's5', day: -12, n: 4, state: 'done' },
    { no: 'К-241377', guest: 'Анна Морозова',   guests: 2, offer: 's4', day: -3, n: 2, state: 'cancelled', why: 'Отменил гость' },
  ],
  /* закрытые хозяином дни (смещения от сегодня) */
  closed: { s5: [0, 1, 19, 20], s4: [10, 11, 12] },
  payouts: [
    { period: 'Вторая половина месяца', count: 6, turnover: 72800, fee: 14400, net: 58400, status: 'scheduled', day: 3 },
    { period: 'Первая половина месяца', count: 5, turnover: 54600, fee: 10800, net: 43800, status: 'processing', day: -1 },
    { period: 'Прошлый месяц, вторая половина', count: 7, turnover: 81200, fee: 16100, net: 65100, status: 'paid', day: -14 },
    { period: 'Прошлый месяц, первая половина', count: 4, turnover: 39000, fee: 7700, net: 31300, status: 'paid', day: -29 },
  ],
  account: 'Счёт •• 4821, банк (пример)',
  reviews: [
    { who: 'Игорь Лебедев', day: -4, offer: 's5', stars: 5, text: 'Вид с балкона именно такой, как на панораме. Квартира чистая, Дмитрий встретил и всё показал.', reply: null },
    { who: 'Наталья Белова', day: -5, offer: 's4', stars: 4, text: 'Уютно и тихо, но в мансарде жарковато днём. Хорошо бы вентилятор.', reply: null },
    { who: 'Кирилл Соколов', day: -18, offer: 's5', stars: 5, text: 'Удобно, что можно было заранее посмотреть все комнаты в 360°. Поехали с ребёнком, места хватило.', reply: 'Спасибо, Кирилл! Приезжайте летом, с балкона видно фестиваль на острове.' },
    { who: 'Елена Фомина', day: -27, offer: 's5', stars: 5, text: 'Отличное место, до острова Канта пять минут пешком.', reply: null },
  ],
  ratingSplit: [[5, 28], [4, 6], [3, 2], [2, 0], [1, 0]],
};

/* ---------- Мастер добавления предложения: шаги и демо-значения ---------- */
PROTO.wizard = {
  steps: [
    { id: 'cat', name: 'Категория' },
    { id: 'about', name: 'Описание' },
    { id: 'photos', name: 'Фото' },
    { id: 'pano', name: 'Обзор 360°', optional: true },
    { id: 'price', name: 'Цена' },
    { id: 'schedule', name: 'Расписание и календарь' },
    { id: 'review', name: 'Проверка' },
  ],
  cats: [
    { id: 'stay', name: 'Жильё', icon: 'stay', text: 'Квартира, дом, комната или гостевой дом' },
    { id: 'tours', name: 'Экскурсия', icon: 'tours', text: 'Пешая, на машине или по воде' },
    { id: 'events', name: 'Событие', icon: 'events', text: 'Концерт, мастер-класс, фестиваль' },
    { id: 'transport', name: 'Трансфер', icon: 'transport', text: 'Встреча в аэропорту, поездки по области' },
  ],
  stayTypes: ['Квартира', 'Дом', 'Комната', 'Гостевой дом'],
  amenities: [['Wi-Fi', true], ['Кухня', true], ['Стиральная машина', true], ['Балкон', false], ['Парковка', false], ['Можно с детьми', true], ['Можно с животными', false], ['Рабочее место', true]],
  cancel: [
    ['flex', 'Гибкая', 'Бесплатно за 24 часа до заезда'],
    ['mid', 'Обычная', 'Бесплатно за 5 дней до заезда'],
    ['strict', 'Строгая', 'Возврат половины суммы за 14 дней до заезда'],
  ],
  draft: {
    title: 'Двухкомнатная у Верхнего озера',
    address: 'Калининград, улица Тельмана, 12 (пример)',
    text: 'Светлая квартира на третьем этаже, окна на озеро и парк. Спальня с двуспальной кроватью, гостиная с раскладным диваном, кухня-столовая. До центра 15 минут пешком.',
    photos: ['cover-s5-bedroom', 'cover-s5-kitchen', 'cover-s5', 'room', 'villa'],
    panos: [['Гостиная', 'img/pano-s5-living.jpg'], ['Спальня', 'img/pano-s5-bedroom.jpg'], ['Кухня', 'img/pano-s5-kitchen.jpg']],
    price: 4600,
  },
};
