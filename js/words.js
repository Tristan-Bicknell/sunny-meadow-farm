// Spelling material. Words marked in WORDS come from the statutory Years 3 and 4 list. Tier 0 = gentle, 1 = Year 3, 2 = trickier.
// Each line: word | tier | sentence with ___ where the word goes
export const WORDS = `early|0|We woke up ___ to feed the hens.
earth|0|The worm lives in the ___.
fruit|0|Apples are my favourite ___.
group|0|A ___ of ducks swam past.
heard|0|I ___ the cow say moo.
heart|0|My ___ beats fast when I run.
learn|0|At school we ___ new things.
often|0|We ___ walk to the farm.
answer|0|I know the ___ to that sum.
circle|0|A ___ is a round shape.
island|0|The boat sailed to the ___.
minute|0|There are sixty seconds in a ___.
notice|0|Did you ___ the new lamb?
promise|0|I ___ to water the plants.
arrive|0|The train will ___ at noon.
build|0|Let us ___ a new barn.
appear|0|Stars ___ in the sky at night.
centre|0|The fountain is in the ___ of town.
perhaps|0|Or ___ it will be sunny later.
famous|0|Our cakes are ___ in every town.
history|0|In ___ we learned about castles.
increase|0|To make a number bigger is to ___ it.
decide|0|I cannot ___ which cake to pick.
describe|0|Can you ___ the lost puppy?
guide|0|The ___ showed us round the park.
caught|1|I ___ the ball with one hand.
busy|1|The bees are ___ making honey.
breath|1|Take a deep ___ and blow.
breathe|1|Fish ___ under the water.
address|1|Write the ___ on the envelope.
believe|1|I ___ you can do it!
bicycle|1|I rode my ___ to the shop.
calendar|1|Look at the ___ to see the date.
century|1|One hundred years is a ___.
certain|1|I am ___ that I shut the gate.
complete|1|I need one piece to ___ the jigsaw.
consider|1|Please ___ the other team too.
continue|1|The path will ___ over the hill.
different|1|The two hats are ___ colours.
difficult|1|The puzzle was very ___.
disappear|1|The rabbit made the carrot ___!
eight|1|A spider has ___ legs.
enough|1|Do we have ___ eggs for the cake?
exercise|1|Running is good ___.
experiment|1|We did a science ___ with ice.
extreme|1|It was ___ weather, with huge hailstones.
favourite|1|My ___ animal is the llama.
forward|1|Take one step ___.
grammar|1|We use good ___ when we write.
guard|1|The dog will ___ the sheep.
height|1|We measured the ___ of the sunflower.
imagine|1|Close your eyes and ___ a castle.
important|1|It is ___ to drink water.
interest|1|She has an ___ in trains.
length|1|The ___ of the rope is two metres.
library|1|I borrowed a book from the ___.
material|1|The jumper is made of soft ___.
mention|1|Did he ___ the party?
natural|1|Honey is a ___ food.
naughty|1|The ___ goat ate my hat.
opposite|1|Hot is the ___ of cold.
ordinary|1|It was just an ___ day.
popular|1|Pizza is a ___ dinner.
position|1|She finished in first ___.
possible|1|Is it ___ to jump that high?
potatoes|1|We dug up ___ for dinner.
pressure|1|The tyre needs more air ___.
probably|1|It will ___ rain today.
purpose|1|He did not do it on ___.
quarter|1|I ate a ___ of the pizza.
question|1|Put up your hand to ask a ___.
recent|1|This is a ___ photo of me.
regular|1|A square is a ___ shape.
remember|1|Please ___ to feed the cat.
sentence|1|A ___ starts with a capital letter.
special|1|Today is a ___ day.
straight|1|Draw a ___ line with a ruler.
strange|1|I heard a ___ noise in the barn.
strength|1|The horse has great ___.
suppose|1|I ___ we could share the cake.
surprise|1|The party was a big ___!
therefore|1|It was raining, ___ I took a coat.
thought|1|I ___ of a good idea.
through|1|The train went ___ the tunnel.
various|1|The shop sells ___ kinds of bread.
weight|1|The ___ of the pumpkin was five kilograms.
woman|1|The ___ waved from the boat.
women|1|Two ___ ran the bakery.
actually|2|I ___ like sprouts!
accident|2|I spilled the milk by ___.
accidentally|2|I ___ stepped in a puddle.
actual|2|The model is smaller than the ___ train.
business|2|The bakery is a busy ___.
eighth|2|August is the ___ month.
experience|2|Flying in a balloon was an amazing ___.
knowledge|2|Reading gives you lots of ___.
medicine|2|The doctor gave me ___ for my cough.
occasion|2|A wedding is a special ___.
occasionally|2|We ___ have pancakes for tea.
particular|2|Is there a ___ colour you like?
peculiar|2|The cheese had a ___ smell.
possess|2|To ___ something is to own it.
possession|2|My teddy is my favourite ___.
reign|2|The queen had a long ___.
separate|2|Keep the eggs in a ___ basket.
although|2|We had ice cream, ___ it was cold.
though|2|I like peas, even ___ they are green.`.split('\n').map(l => { const [w, t, s] = l.split('|'); return { w, t: +t, s }; });

/* Sound-alikes: right word, wrong words, sentence, why */
export const HOMO = `meat|meet|The butcher sells ___.|Meat has "eat" inside it.
meet|meat|Let us ___ at the station.|To meet is to get together with someone.
hear|here|I can ___ the birds sing.|You hear with your ear. Hear has "ear" inside it.
here|hear|Please put the basket ___.|Here is a place, like there and where.
brake|break|Use the ___ to stop your bicycle.|A brake stops a bicycle or car.
break|brake|Be careful not to ___ the eggs.|To break is to smash something.
fair|fare|We went on the rides at the ___.|A fair has rides, and also means treating people equally.
grate|great|Please ___ the cheese for the pizza.|To grate is to rub into tiny pieces.
great|grate|We had a ___ day at the farm.|Great means really good. It has "eat" inside it.
knot|not|Tie a ___ in the rope.|Knot starts with a silent k.
not|knot|I am ___ tired yet.|Not means no.
mail|male|The ___ came with a letter for you.|Mail is letters and parcels.
main|mane|We went in through the ___ gate.|Main means the most important.
mane|main|The horse has a long ___.|A mane is the hair on a horse or lion.
missed|mist|I ran, but I ___ the train.|Missed comes from the word miss.
mist|missed|We could not see through the ___.|Mist is like thin fog.
peace|piece|After the storm there was ___ and quiet.|Peace means calm.
piece|peace|May I have a ___ of pie?|A piece of pie: piece has "pie" inside it.
plain|plane|I like ___ yoghurt with no fruit.|Plain means simple.
plane|plain|The ___ flew above the clouds.|A plane flies.
rain|rein|Take an umbrella in case of ___.|Rain falls from clouds.
seen|scene|Have you ___ my boots?|Seen comes from the word see.
scene|seen|The play has a funny ___ with a duck.|A scene is part of a play or story.
weather|whether|The ___ is sunny today.|Weather is sun, rain and snow. It has "eat" inside it.
whether|weather|I do not know ___ to laugh or cry.|Whether is used for a choice, a bit like "if".
whose|who's|___ hat is this?|Whose asks who something belongs to.
who's|whose|___ coming to the festival?|Who's is short for "who is".
berry|bury|I picked a juicy ___.|A berry is a small fruit.
bury|berry|Squirrels ___ their nuts.|To bury is to put under the ground.
heel|heal|I have a blister on my ___.|Your heel is the back of your foot.
heal|heel|The cut will soon ___.|To heal is to get better, like health.
groan|grown|My bad joke made Dad ___.|A groan is a moaning sound.
grown|groan|The pumpkin has ___ so big!|Grown comes from the word grow.
accept|except|I am happy to ___ your gift.|To accept is to say yes to something.
except|accept|Everyone came ___ Sam.|Except means "but not".
ball|bawl|Throw the ___ to me.|A ball is round and you can throw it.`.split('\n').map(l => { const [w, x, s, y] = l.split('|'); return { w, x, s, y }; });

/* Beginnings: prefix, root, sentence, meaning */
export const PRE = `dis|appear|The magician made the coin ___.|dis- makes the opposite
dis|agree|If you think no and I think yes, we ___.|dis- makes the opposite
dis|obey|A good sheepdog does not ___.|dis- makes the opposite
mis|behave|Goats sometimes ___.|mis- means badly or wrongly
mis|spell|Check your work so you do not ___ a word.|mis- means badly or wrongly
mis|lead|A wrong signpost could ___ you.|mis- means badly or wrongly
in|correct|Seven add one is nine? That is ___.|in- can mean not
in|active|The sleepy cat was ___ all day.|in- can mean not
im|possible|It is ___ for a pig to fly.|im- means not, before p or m
im|patient|Leo could not wait. He was ___.|im- means not, before p or m
ir|regular|The wobbly shape was ___.|ir- means not, before r
il|legal|It is ___ to steal.|il- means not, before l
re|fill|Please ___ the water trough.|re- means again
re|turn|I will ___ my book to the library.|re- means again or back
re|appear|After the rain, the sun will ___.|re- means again
sub|marine|The ___ dived deep under the sea.|sub- means under
super|market|We buy pasta at the ___.|super- means above or bigger
super|star|The singer is a ___.|super- means above or bigger
inter|national|The ___ train goes to other countries.|inter- means between
auto|graph|The footballer signed her ___.|auto- means self
anti|clockwise|Turn the tap ___ to open it.|anti- means against
un|happy|The lost lamb was ___.|un- means not
un|lock|Use the key to ___ the gate.|un- does the opposite`.split('\n').map(l => { const [p, r, s, y] = l.split('|'); return { p, r, w: p + r, s, y }; });

/* Endings: root, ending, right word, wrong tries, sentence, rule */
export const SUF = `sad|ly|sadly|saddly,sadley|"I lost my hat," she said ___.|Just add -ly.
usual|ly|usually|usualy,usualley|We ___ have toast for breakfast.|usual + ly keeps both l's.
final|ly|finally|finaly,finalley|The train ___ arrived.|final + ly keeps both l's.
complete|ly|completely|completly,completley|The tank was ___ full.|Keep the e, then add -ly.
happy|ly|happily|happyly,happly|The ducks swam ___.|Change the y to i, then add -ly.
angry|ly|angrily|angryly,angrly|The goose hissed ___.|Change the y to i, then add -ly.
gentle|ly|gently|gentlely,gentley|Stroke the lamb ___.|Change -le to -ly.
simple|ly|simply|simplely,simpley|It is ___ the best cake ever.|Change -le to -ly.
forget|ing|forgetting|forgeting,forgetteing|I keep ___ my gloves.|Double the t, then add -ing.
begin|ing|beginning|begining,beginining|Start at the ___ of the story.|Double the n, then add -ing.
garden|er|gardener|gardenner,gardenar|The ___ planted tulips.|Do not double the n here.
garden|ing|gardening|gardenning,gardning|Grandpa loves ___.|Do not double the n here.
prefer|ed|preferred|prefered,preffered|I ___ the red boots.|Double the r, then add -ed.
limit|ed|limited|limitted,limmited|There is a ___ number of tickets.|Do not double the t here.
danger|ous|dangerous|dangerus,dangeros|Ice on the road is ___.|Just add -ous.
poison|ous|poisonous|poisonus,poisonnous|Some mushrooms are ___.|Just add -ous.
fame|ous|famous|fameous,famus|The ___ baker won a prize.|Drop the e, then add -ous.
courage|ous|courageous|couragous,couragious|The ___ firefighter saved the cat.|Keep the e so the g sounds soft.
inform|ation|information|informasion,informattion|The map has lots of ___.|Just add -ation.
prepare|ation|preparation|prepareation,preperation|A festival takes a lot of ___.|Drop the e, then add -ation.
invent|ion|invention|invension,invensian|The wheel was a clever ___.|The root ends in t, so use -tion.
act|ion|action|acsion,actian|The film was full of ___.|The root ends in t, so use -tion.
music|ian|musician|musition,musicion|The ___ played the violin.|The root ends in c, so use -cian.
magic|ian|magician|magition,magision|The ___ pulled a rabbit from a hat.|The root ends in c, so use -cian.
discuss|ion|discussion|discution,discusion|We had a ___ about our trip.|The root ends in ss, so use -ssion.
treasure||treasure|tresure,treasher|The pirate buried his ___.|The ending is spelt -sure.
measure||measure|mesure,measher|Use a ruler to ___ the line.|The ending is spelt -sure.
picture||picture|pictcher,pickture|I drew a ___ of a cow.|The ending is spelt -ture.
adventure||adventure|advencher,adventcher|The balloon ride was an ___.|The ending is spelt -ture.
creature||creature|creacher,creeture|A strange ___ lives in the pond.|The ending is spelt -ture.`.split('\n').map(l => { const [r, e, w, x, s, y] = l.split('|'); return { r, e, w, x: x.split(','), s, y }; });
