// Everything the game contains: goods, buildings, levels, decorations, people. Change numbers here to rebalance.
export const ITEMS = {}, BUILD = {}, RECIPES = {};
const item = (id, name, plural, lvl, v = 0) => ITEMS[id] = { id, name, plural, lvl, v };
/* Crops: seconds to grow, how many you pick, what seeds cost */
export const CROPS = {};
const crop = (id, name, plural, lvl, v, secs, n, cost, plot = 'field') => { item(id, name, plural, lvl, v); CROPS[id] = { id, secs, n, cost, plot, lvl }; };
crop('wheat', 'wheat', 'wheat', 1, 2, 20, 2, 0);
crop('carrot', 'carrot', 'carrots', 1, 3, 45, 2, 1);
crop('corn', 'corn', 'corn', 4, 5, 110, 2, 2);
crop('strawberry', 'strawberry', 'strawberries', 6, 7, 200, 2, 3);
crop('apple', 'apple', 'apples', 6, 8, 420, 4, 4, 'orchard');
crop('pumpkin', 'pumpkin', 'pumpkins', 12, 15, 600, 2, 6);
crop('flower', 'bunch of flowers', 'bunches of flowers', 13, 8, 260, 2, 4);
crop('tomato', 'tomato', 'tomatoes', 15, 9, 320, 2, 4);
crop('wood', 'wood', 'wood', 17, 11, 540, 4, 5, 'orchard');
crop('coconut', 'coconut', 'coconuts', 19, 13, 660, 4, 6, 'orchard');

/* Buildings. pen = animals inside. cost in coins. text = one friendly line */
const B = (id, name, lvl, size, cost, text, more = {}) => BUILD[id] = { id, name, lvl, w: size[0], h: size[1], cost, text, ...more };
B('farmhouse', 'Farmhouse', 1, [3, 3], 0, 'Home sweet home.');
B('board', 'Order board', 1, [1, 1], 0, 'See what the townsfolk would like.');
B('coop', 'Chicken coop', 2, [3, 3], 50, 'Feed the hens and collect their eggs.', { make: 1, pen: ['hen', 'hen2', 'hen'], verb: 'Feed' });
B('bakery', 'Bakery', 3, [3, 3], 110, 'Warm bread and cookies.', { make: 1, verb: 'Bake' });
B('barn', 'Cow barn', 4, [4, 4], 220, 'Happy cows give fresh milk.', { make: 1, pen: ['cow', 'cow', 'cow'], verb: 'Feed' });
B('dairy', 'Dairy', 5, [3, 3], 420, 'Turns milk into butter and cheese.', { make: 1, verb: 'Make' });
B('cakeshop', 'Cake shop', 7, [3, 3], 850, 'Cakes, pies and jam.', { make: 1, verb: 'Bake' });
B('sheepfield', 'Sheep field', 8, [4, 4], 950, 'Woolly sheep who love carrots.', { make: 1, pen: ['sheep', 'sheep', 'sheep'], verb: 'Feed' });
B('woolmill', 'Wool mill', 8, [3, 3], 1000, 'Spins wool into yarn.', { make: 1, verb: 'Spin' });
B('market', 'Market stall', 9, [3, 3], 1500, 'Set out goods and customers will buy them.');
B('station', 'Train station', 10, [6, 3], 2200, 'Load the train with goods for faraway towns.', { fixed: [12, 32], chunk: 32 });
B('zoo', 'Animal park', 11, [5, 5], 2600, 'Welcome new animal friends and keep them fed.');
B('festival', 'Festival square', 12, [5, 5], 3000, 'A new festival every month!');
B('hives', 'Beehives', 13, [3, 3], 3200, 'Busy bees turn flowers into honey.', { make: 1, pen: [], verb: 'Give' });
B('harbour', 'Harbour', 14, [3, 3], 3800, 'Catch fish and load the big boat.', { make: 1, verb: 'Catch', fixed: [33, 22], chunk: 23 });
B('pizzeria', 'Pizza kitchen', 15, [3, 3], 4500, 'Pizza, soup and fish supper.', { make: 1, verb: 'Cook' });
B('tailor', 'Tailor', 16, [3, 3], 5200, 'Knits scarves and jumpers.', { make: 1, verb: 'Knit' });
B('toyshop', 'Toy workshop', 17, [3, 3], 6000, 'Teddies and wooden trains.', { make: 1, verb: 'Build' });
B('school', 'School and library', 18, [3, 3], 7000, 'Help with class projects and visit the reading corner.');
B('balloon', 'Balloon launch pad', 19, [3, 3], 8000, 'Fly to Sunny Island!');
B('icecream', 'Ice cream parlour', 19, [3, 3], 6500, 'The coolest place on Sunny Island.', { make: 1, verb: 'Scoop', isle: 1 });
B('field', 'Field', 1, [1, 1], 15, 'Grow crops here.', { many: 1 });
B('orchard', 'Tree plot', 6, [1, 1], 60, 'Grow apple trees and more.', { many: 1 });

/* Recipes: what goes in, seconds, how many come out. Value is worked out from the ingredients. */
const R = (id, name, plural, at, lvl, inn, secs, n = 1) => { item(id, name, plural, lvl); RECIPES[id] = { id, at, lvl, in: inn, secs, n }; ITEMS[id].v = Math.ceil((Object.entries(inn).reduce((s, [k, q]) => s + ITEMS[k].v * q, 0) * 1.2 + secs / 14) / n); };
R('egg', 'egg', 'eggs', 'coop', 2, { wheat: 2 }, 40);
R('bread', 'loaf of bread', 'loaves of bread', 'bakery', 3, { wheat: 3 }, 60);
R('cookie', 'cookie', 'cookies', 'bakery', 3, { wheat: 2, egg: 1 }, 100);
R('milk', 'carton of milk', 'cartons of milk', 'barn', 4, { wheat: 1, carrot: 1 }, 90);
R('butter', 'butter', 'butter', 'dairy', 5, { milk: 1 }, 110);
R('cheese', 'cheese', 'cheese', 'dairy', 5, { milk: 2 }, 200);
R('cornbread', 'corn muffin', 'corn muffins', 'bakery', 6, { corn: 2, egg: 1 }, 150);
R('jam', 'jar of jam', 'jars of jam', 'cakeshop', 7, { strawberry: 3 }, 180);
R('cake', 'strawberry cake', 'strawberry cakes', 'cakeshop', 7, { wheat: 2, egg: 1, butter: 1, strawberry: 2 }, 300);
R('applepie', 'apple pie', 'apple pies', 'cakeshop', 7, { apple: 3, wheat: 2, butter: 1 }, 270);
R('wool', 'bundle of wool', 'bundles of wool', 'sheepfield', 8, { wheat: 2, carrot: 1 }, 200);
R('yarn', 'ball of yarn', 'balls of yarn', 'woolmill', 8, { wool: 1 }, 150);
R('carrotcake', 'carrot cupcake', 'carrot cupcakes', 'cakeshop', 9, { carrot: 3, wheat: 1, egg: 1 }, 240);
R('pumpkinpie', 'pumpkin pancakes', 'pumpkin pancakes', 'cakeshop', 12, { pumpkin: 1, egg: 1, milk: 1 }, 320);
R('honey', 'jar of honey', 'jars of honey', 'hives', 13, { flower: 2 }, 260);
R('honeycake', 'honey cake', 'honey cakes', 'cakeshop', 13, { honey: 2, wheat: 2, egg: 1 }, 380);
R('fish', 'fish', 'fish', 'harbour', 14, { bread: 1 }, 240, 2);
R('pizza', 'pizza', 'pizzas', 'pizzeria', 15, { wheat: 3, cheese: 1, tomato: 2 }, 420);
R('soup', 'bowl of tomato soup', 'bowls of tomato soup', 'pizzeria', 15, { tomato: 3, carrot: 1 }, 240);
R('fishpie', 'fish supper', 'fish suppers', 'pizzeria', 16, { fish: 2, tomato: 1, butter: 1 }, 400);
R('scarf', 'scarf', 'scarves', 'tailor', 16, { yarn: 2 }, 330);
R('jumper', 'jumper', 'jumpers', 'tailor', 16, { yarn: 3 }, 540);
R('toytrain', 'toy train', 'toy trains', 'toyshop', 17, { wood: 3 }, 420);
R('teddy', 'teddy', 'teddies', 'toyshop', 17, { yarn: 2, wool: 1 }, 540);
R('icecream', 'ice cream', 'ice creams', 'icecream', 19, { milk: 1, strawberry: 2 }, 360);
R('sundae', 'coconut sundae', 'coconut sundaes', 'icecream', 19, { milk: 1, coconut: 2, honey: 1 }, 540);

/* Experience needed to finish each level (tuned with tools/bot so the ladder lasts about two months) */
export const XP = [0, 30, 60, 130, 260, 420, 700, 1150, 1700, 2350, 3100, 4000, 5000, 6200, 7600, 9200, 11000, 13000, 15200, 17600];
export const MAXLVL = 20;
export const NEWS = { 1: 'Fields', 2: 'Chicken coop', 3: 'Bakery', 4: 'Cow barn and corn', 5: 'Dairy and new land', 6: 'Strawberries and apple trees', 7: 'Cake shop', 8: 'Sheep and wool mill', 9: 'Market stall', 10: 'Train station', 11: 'Animal park', 12: 'Festival square and pumpkins', 13: 'Beehives and flowers', 14: 'Harbour', 15: 'Pizza kitchen and tomatoes', 16: 'Tailor', 17: 'Toy workshop and woodland trees', 18: 'School and library', 19: 'Hot-air balloon and Sunny Island', 20: 'The Grand Festival' };

/* Decorations: price in stars (s) or coins (c) */
export const DECO = {};
const D = (id, name, lvl, price, w = 1, h = 1, more = {}) => DECO[id] = { id, name, lvl, w, h, ...price, ...more };
const s = n => ({ stars: n }), c = n => ({ coins: n });
D('path', 'Path', 1, c(3), 1, 1, { flat: 1 }); D('flowerred', 'Red flower', 1, s(2)); D('floweryellow', 'Yellow flower', 1, s(2)); D('flowerpurple', 'Purple flower', 1, s(2));
D('bush', 'Bush', 1, s(3)); D('woodfence', 'Fence', 2, c(8), 1, 1, { turn: 'woodfence2' }); D('mushroom', 'Toadstools', 2, s(4)); D('rock', 'Mossy rock', 2, s(3)); D('bench', 'Bench', 3, s(5)); D('logs', 'Log pile', 3, s(4));
D('flowerbed', 'Flower bed', 3, s(8)); D('hedge', 'Hedge', 4, c(20), 1, 1, { turn: 'hedge2' }); D('oak', 'Oak tree', 4, s(6)); D('pine', 'Pine tree', 4, s(6)); D('lantern', 'Lamp post', 4, s(8)); D('scarecrow', 'Scarecrow', 5, s(10)); D('gnome', 'Garden gnome', 5, s(12));
D('autumn', 'Autumn tree', 6, s(8)); D('cart', 'Farm cart', 6, s(12)); D('campfire', 'Campfire', 7, s(10)); D('sunflower', 'Sunflowers', 7, s(12)); D('tent', 'Tent', 8, s(18), 2, 2); D('pond', 'Lily pond', 8, s(24), 2, 2); D('banner', 'Banner', 9, s(10)); D('statue', 'Stone head', 10, s(20));
D('stall', 'Little stall', 10, s(18)); D('obelisk', 'Obelisk', 11, s(22)); D('fountain', 'Fountain', 12, s(35), 2, 2); D('waterwheel', 'Water wheel', 13, s(28)); D('giantberry', 'Giant strawberry', 13, s(24)); D('canoe', 'Canoe', 14, s(16)); D('anchorbuoy', 'Buoy', 14, s(14)); D('palm', 'Palm tree', 15, s(14)); D('giantdonut', 'Giant doughnut', 16, s(30)); D('watermelon', 'Giant watermelon', 17, s(30)); D('birthdaycake', 'Giant cake', 18, s(40)); D('heart', 'Love heart', 6, s(15));
/* festival prizes: only won at the festival, never sold for real money, and every festival comes round again */
for (const [id, n] of [['snowman', 'Snowman'], ['presents', 'Present'], ['blossom', 'Blossom tree'], ['maypole', 'Maypole'], ['jackolantern', 'Pumpkin lantern'], ['xmastree', 'Decorated tree'], ['candycane', 'Candy cane'], ['gingerbread', 'Gingerbread friend'], ['nutcracker', 'Nutcracker'], ['sled', 'Sledge']]) D(id, n, 99, s(12), 1, 1, { prize: 1 });
/* presents from the town: one for each level from 11 to 19, then golden statues for ever after */
export const PATH = [['leafypig', 'Leafy pig'], ['partylights', 'Party lights'], ['gianthoney', 'Giant honey pot'], ['lighthouse', 'Lighthouse'], ['giantpizza', 'Giant pizza'], ['giantyarn', 'Giant ball of yarn'], ['rockinghorse', 'Rocking horse'], ['bookstack', 'Tower of books'], ['rainbow', 'Rainbow']];
export const GOLD = [['goldduck', 'Golden duckling'], ['goldbunny', 'Golden bunny'], ['goldhen', 'Golden hen'], ['goldpug', 'Golden pug'], ['goldpig', 'Golden pig'], ['goldsheep', 'Golden sheep'], ['goldcow', 'Golden cow'], ['goldllama', 'Golden llama'], ['goldreindeer', 'Golden reindeer'], ['goldzebra', 'Golden zebra'], ['goldhorse', 'Golden horse'], ['goldstar', 'Golden star']];
for (const [id, n] of PATH) D(id, n, 99, s(15), 1, 1, { prize: 1 }); for (const [id, n] of GOLD) D(id, n, 99, s(25), 1, 1, { prize: 1 });
export const MARKS = [.25, .5, .75], STARXP = 6000; // where the presents sit on the way to the next level; what a town star takes after level 20
/* houses: people = how many move in. was = the price before houses brought people, so old ones are paid back in full */
['Rose Cottage', 'Bluebell House', 'Orange Cottage', 'Fern House', 'Lavender House', 'Candyfloss Cottage', 'Seaview House', 'Cherry House'].forEach((n, i) => D('house' + i, n, [3, 4, 6, 8, 10, 12, 14, 16][i], c([60, 150, 300, 550, 900, 1400, 2000, 2800][i]), 2, 2, { house: 1, people: [4, 5, 6, 7, 8, 10, 12, 14][i], was: [120, 250, 450, 800, 1300, 1900, 2600, 3400][i] }));
/* how many people the town needs before each building can open */
export const HOMEPOP = 4;
for (const [t, n] of Object.entries({ barn: 8, dairy: 12, cakeshop: 18, sheepfield: 22, woolmill: 22, market: 28, station: 34, zoo: 40, festival: 46, hives: 50, harbour: 56, pizzeria: 64, tailor: 70, toyshop: 78, school: 86, balloon: 94, icecream: 94 })) BUILD[t].pop = n;
/* pets wander round the farm */
[['pug', 'Pug', 4, 20], ['bunny', 'Bunny', 6, 25], ['duck', 'Duckling', 9, 30]].forEach(([id, n, l, p]) => D('pet_' + id, n, l, s(p), 1, 1, { pet: id }));

export const ZOO = [['pig', 'Rosie the pig', 0, { carrot: 3 }], ['llama', 'Lulu the llama', 1500, { apple: 3 }], ['horse', 'Star the horse', 3000, { apple: 2, carrot: 3 }], ['zebra', 'Ziggy the zebra', 5000, { corn: 4 }], ['reindeer', 'Dash the reindeer', 8000, { carrot: 4, apple: 2 }], ['pug', 'Biscuit the pug', 11000, { milk: 2 }]];

export const PEOPLE = [['Maya', 0], ['Poppy', 1], ['Omar', 2], ['Chef Rosa', 3], ['Farmer Jo', 4], ['Sam', 5], ['Granny Pearl', 6], ['Grandpa Alf', 7], ['Doctor Ivy', 8], ['Captain Finn', 9], ['Leo', 10], ['Hana', 11]];
export const SAYS = ['Please could I have', 'I would love', 'Do you have', 'I am having a picnic. May I have', 'For my birthday tea I need', 'My cousins are visiting! I need', 'I am so hungry. Could I have', 'You have the best farm! I would like'];

/* What people say when you stop for a chat. One list each, in the same order as PEOPLE */
export const CHAT = [
  ['I counted seven butterflies on the way here!', 'My favourite colour is purple. What is yours?', 'I am learning to skip backwards. It is tricky!'],
  ['I painted a picture of your farm. It has a very big sun.', 'I like your boots. They look good for puddles.', 'Did you know a group of sheep is called a flock?'],
  ['I run to the crossroads and back every morning.', 'I once ate four carrots in a row. Crunchy!', 'If you listen carefully, you can hear the sea.'],
  ['I am always thinking about my next recipe.', 'The secret to good bread is waiting for it to rise.', 'A pinch of salt makes a cake taste sweeter. Funny, is it not?'],
  ['You are looking after the farm so well. I am proud of you!', 'Slide your finger over ripe crops to pick them all at once.', 'My hat has been in my family for a hundred years.'],
  ['I helped to build this road, you know.', 'Measure twice and cut once. That is my motto!', 'My hard hat is yellow so that everyone can see me.'],
  ['When I was a girl, this was all trees.', 'Come and hear a story one day. I know hundreds.', 'I am knitting something. It might be a sock. It might not.'],
  ['My moustache tickles when it is windy.', 'I used to drive a steam train. Choo choo!', 'A short nap after lunch keeps you young.'],
  ['Remember to drink some water today.', 'Fresh air and a good laugh are the best medicine.', 'I put a bandage on a teddy this morning. He was very brave.'],
  ['Ahoy! I am looking for buried treasure. Seen any?', 'I have sailed all round this island. Twice!', 'The stars help me find my way at night.'],
  ['I am teaching the ducks to walk in a line.', 'I can say the alphabet backwards. Well, nearly!', 'Race you to the signpost! Oh, you win.'],
  ['The flowers smell lovely today.', 'I am folding a paper bird. It takes twelve folds.', 'I say good morning to every animal I meet.']];
/* Things people notice about the town: [building, line] */
export const NOTICE = [['coop', 'The hens were clucking a song this morning.'], ['bakery', 'Mmm! I can smell warm bread from here.'], ['barn', 'One of the cows winked at me. I am sure of it.'], ['dairy', 'I had cheese on toast for breakfast. Delicious!'], ['cakeshop', 'I walked past the cake shop three times today. Just to look!'], ['sheepfield', 'The sheep look so fluffy. Like little clouds!'], ['woolmill', 'I love watching the mill go round and round.'], ['market', 'The market was busy today. Everyone loves your goods.'], ['station', 'I waved at the train and the driver waved back!'], ['zoo', 'I went to say hello to the animals in the park.'], ['festival', 'I cannot wait for the next festival!'], ['hives', 'The bees are busy. I counted ten of them.'], ['harbour', 'I saw a fish jump right out of the water!'], ['pizzeria', 'Pizza for tea tonight. Hooray!'], ['tailor', 'I would love a stripy jumper for winter.'], ['toyshop', 'Have you seen the toy trains? They really roll!'], ['school', 'I borrowed a book about dinosaurs from the library.'], ['balloon', 'I can see the balloon from my window.'], ['icecream', 'Sunny Island has the best ice cream in the world.']];

/* One festival for each month. prize = decoration, wants = kinds of goods */
export const FESTS = [['Snow Festival', 'snowman'], ['Friendship Festival', 'heart'], ['Lamb Festival', 'bunny'], ['Blossom Festival', 'blossom'], ['Maypole Festival', 'maypole'], ['Strawberry Festival', 'giantberry'], ['Seaside Festival', 'canoe'], ['Sunflower Festival', 'sunflower'], ['Harvest Festival', 'scarecrow'], ['Pumpkin Festival', 'jackolantern'], ['Lantern Festival', 'lantern'], ['Winter Festival', 'xmastree']];
export const FESTEXTRA = [['sled'], ['presents'], ['flowerbed'], ['flowerpurple'], ['banner'], ['giantdonut'], ['anchorbuoy'], ['watermelon'], ['cart'], ['campfire'], ['gingerbread'], ['candycane', 'nutcracker']];

/* The map: 6x6 blocks of land, each 6x6 tiles. Block number = column + row * 6 */
export const MAP = { n: 36, chunk: 6, start: [13, 14, 15, 19, 20, 21, 25, 26, 27], roadX: 15, roadY: 21, isle: { x: 46, y: 2, n: 12 } };
export const landCost = n => Math.round(200 * Math.pow(1.24, n) / 10) * 10;
export const FIELD_CAP = l => Math.min(40, 6 + l * 2), ORCH_CAP = l => l < 6 ? 0 : Math.min(18, (l - 5) * 2);
export const START = [['farmhouse', 11, 17], ['board', 14, 20], ['field', 17, 18], ['field', 18, 18], ['field', 19, 18], ['field', 17, 19], ['field', 18, 19], ['field', 19, 19]];
