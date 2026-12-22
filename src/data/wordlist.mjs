/**
 * Common English words for misheard and misread text (§11.2). A wrong word is drawn from here,
 * matched by length, or from the text itself. Lowercase, letters only.
 */
export const WORDS = `
a i o
am an as at be by do go he if in is it me my no of on or so to up us we
ace act add age ago aid aim air all and ant any ape arc are arm art ash ask ate awe axe bad bag
ban bar bat bay bed bee beg bet bid big bin bit bog bow box boy bud bug bun bus but buy cab can
cap car cat cow cry cub cup cut dam day den dew did die dig dim dip dog dot dry due dug dun dye
ear eat egg ego elf elk elm end era eve ewe eye fan far fat fed fee few fig fin fir fit fix fly
foe fog for fox fry fun fur gap gas gem get gig god got gum gun gut guy hag ham has hat hay hen
her hew hid him hip his hit hog hop hot how hue hug hum hut ice ill imp ink inn ion ire its ivy
jab jam jar jaw jet jig job jog joy jug keg ken key kid kin kit lab lad lag lap law lay lea led
leg let lid lie lip lit log lot low mad man map mat may men met mid mix mob mod mop mud mug nag
nap net new nil nod nor not now nut oak oar oat odd ode off oft oil old one orb ore our out owe
owl own pad pal pan paw pay pea peg pen pet pie pig pin pit ply pod pop pot pry pub pun pup put
rag ram ran rat raw ray red rib rid rig rim rip rob rod rot row rub rug rum run rut rye sad sag
sap sat saw say sea see set sew she shy sin sip sir sit six ski sky sly sob sod son sow soy spa
spy sty sue sum sun tab tag tan tap tar tax tea ten the thy tie tin tip toe ton too top tow toy
try tub tug two urn use van vat vex via vie vow wad wag war was wax way web wed wet who why wig
win wit woe wok won woo wry yak yam yap yaw yes yet yew you zap zed zip
able ache acre aged also arch area army away axle babe back bait bake bald bale ball band bane
bank bard bare bark barn base bash bath bead beak beam bean bear beat beef been beer bell belt
bend best bias bide bile bill bind bird bite blade blow blue blur boar boat body boil bold bolt
bond bone book boot bore born boss both bout bowl brew brim brow bulk bull bump burn bury bush
busy cage cake calf call calm came camp cane cape card care cart case cask cast cave cell chap
chin chop cite city clad clan claw clay clod club clue coal coat code coil coin cold colt comb
come cone cook cool cope copy cord core cork corn cost coup cove crab crew crop crow cube cult
cure curl cusp cute damp dare dark dart dash date dawn dead deaf deal dear debt deck deed deem
deep deer dell dent deny desk dial dice died diet dine dire dirt disc dish dive dock does dole
done doom door dose dove down drag draw drew drip drop drum dual duck duel duke dull duly dumb
dune dusk dust duty each earl earn ease east easy edge else emit envy epic even ever evil exam
exit face fact fade fail fair fake fall fame fang fare farm fast fate fawn fear feat feed feel
fell felt fern feud file fill film find fine fire firm fish fist five flag flat flaw fled flee
flew flip flow foal foam fold folk fond font food fool foot ford fore fork form fort foul four
fowl free frog from fuel full fume fund fuse gain gait gale game gang gate gave gaze gear gift
gild gilt girl give glad glee glen glow glue gnaw goal goat gold golf gone good gore gown grab
gray grew grey grid grim grin grip grit grow gulf gull gust hail hair half hall halt hand hang
hard hare harm harp hate haul have hawk haze head heal heap hear heat heed heel held helm help
herb herd here hero hide high hike hill hilt hind hint hire hive hold hole holy home hood hoof
hook hope horn hose host hour howl huge hull hung hunt hurl hurt hush hymn idea idle idol inch
iron isle item jade jail jest join joke jolt keel keen keep kelp kept kick kill kind king kiss
kite knee knew knit knob knot know lace lack lady laid lair lake lamb lame lamp land lane lard
last late lava lawn lazy lead leaf leak lean leap left lend lens less levy liar lick life lift
like limb lime limp line link lion list live load loaf loan lock loft lone long look loom loop
lord lore lose loss lost loud love luck lull lump lung lure lurk lush lust mace made maid mail
main make male mall malt mane many mare mark mash mask mass mast mate maze mead meal mean meat
meek meet meld melt mend mere mesh mild mile milk mill mind mine mint mire miss mist moan moat
mock mode mold mole monk mood moon moor more moss most moth move much mule murk muse must mute
myth nail name nape navy near neat neck need nest news next nice nine node none noon norm nose
note noun nude null oath obey odor omen once only onto ooze open oral oven over pace pack pact
page paid pail pain pair pale palm pane park part pass past path pawn peak peal pear peat peel
peer pelt pick pier pike pile pine pink pipe pity plan play plea plot plow ploy plum plus poem
poet pole poll pond pony pool poor pore pork port pose post pour pray prey prod prop pull pulp
pump pure push quay quit race rack raft rage raid rail rain rake ramp rang rank rare rash rate
rave read real reap rear reed reef reek reel rein rely rend rent rest rice rich ride rift ring
riot rise risk rite road roam roar robe rock rode role roll roof room root rope rose rout rove
rude ruin rule rune rung rush rust sack safe saga sage said sail sake sale salt same sand sane
sang sank sash save scar seal seam sear seat sect seed seek seem seen seep self sell send sent
shed ship shoe shop shot show shut sick side sift sigh sign silk sill silt sing sink sire site
size skin skip slab slag slain slam slap slat slay sled slew slid slim slip slit slob slop slot
slow slug slum smog snag snap snow soak soap soar sock soft soil sold sole some song soon soot
sore sort soul soup sour sown span spar spat sped spin spit spot spur stab stag star stay stem
step stew stir stop stub stud such suit sulk sung sunk sure surf swan swap sway swim tack tact
tail take tale talk tall tame tank tape task team tear tell tend tent term test text than that
thaw them then they thin this thou thud thus tick tide tidy tied tier tile till tilt time tint
tiny tire toad toil told toll tomb tone took tool torn toss tour town trap tray tree trek trim
trio trod true tube tuck tune turf turn tusk twig twin type ugly undo unit upon urge used user
vain vale vane vary vase vast veil vein vent verb very vest veto vial vice view vile vine void
vole vote wade wage wail wait wake walk wall wand want ward warm warn warp wary wash wasp wave
wavy weak wear weed week weep weld well went were west what when whim whip whom wick wide wife
wild will wilt wily wind wine wing wink wipe wire wise wish with woke wolf womb wood wool word
wore work worm worn wove wrap wren yard yarn year yell yoke your zeal zero zone
about above abyss actor adept admit adopt adult after again agent agree ahead alarm album alert
alike alive allow alone along aloud altar alter amber amend among ample angel anger angle angry
ankle apart apple apply arena argue arise armor arrow ashen aside asset attic avoid awake award
aware awful bacon badge badly baker basic basin batch beach beard beast began begin begun being
belly below bench berry birch birth black blade blame bland blank blast blaze bleak bleed blend
bless blind blink bliss block blood bloom blown blunt board boast bonus boost booth bound bowel
brace braid brain brand brass brave bread break breed briar brick bride brief bring brink broad
broke brook broom broth brown brush brute build built bunch burst cabin cable camel canal candy
canon cargo carry carve catch cause cease chain chair chalk champ chant charm chart chase cheap
check cheek cheer chess chest chief child chill chime choir chord chose civic civil claim clash
clasp class clean clear clerk click cliff climb cling cloak clock close cloth cloud clove clown
coach coast colon color comet coral couch cough could count court cover crack craft crane crash
crawl crazy cream creed creek creep crest crime crisp crook cross crowd crown crude cruel crush
crust crypt cubic curse curve cycle daily dairy dance dealt death debut decay decoy delay delta
demon dense depot depth devil diary dirty ditch dizzy dodge doing donor doubt dough dozen draft
drain drake drama drank drape dread dream dress dried drift drill drink drive drone drown dwarf
dwell dying eager eagle early earth eaten eight elbow elder elect elite elves empty enemy enjoy
enter entry equal error essay event every exact exile exist extra fable faint fairy faith false
fancy fault feast fence ferry fetch fever fewer field fiend fiery fifth fifty fight final flame
flank flash flask fleet flesh flint float flock flood floor flour fluid flute focus foggy force
forge forth forty forum found frame frank fraud fresh friar front frost froze fruit fully gauge
ghost giant given gland glass gleam glide globe gloom glory glove going goose gorge grace grade
grain grand grant grape grasp grass grave gravy graze great greed green greet grief grill grind
groan groom gross group grove growl grown guard guess guest guide guild guilt habit happy hardy
harsh haste hasty hatch haunt haven heard heart heath heavy hedge hefty hello hence heron hinge
hobby hoist holly honey honor horse hotel hound house hover human humid humor hurry ideal idiot
image imply inner input irony islet issue ivory jewel joint judge juice jumbo knack kneel knife
knock known label labor ladle lance large laser later laugh layer leach learn lease least leave
ledge legal lemon level lever light limit linen liver lobby local lodge lofty logic loose lorry
lower loyal lucky lunar lunch lying magic major maker manor maple march marsh mason match maybe
mayor meant medal media melee mercy merge merit merry metal meter might mimic minor minus mirth
misty model moist money month moral motor motto mound mount mourn mouse mouth moved movie muddy
music naive naked nasty naval nerve never newly niche night noble noise north notch noted novel
nurse nymph oaken occur ocean offer often olive onion onset opera orbit order organ other otter
ought ounce outer owner oxide paint panel panic paper party paste patch pause peace peach pearl
pedal penny peril perch petty phase piano piece pilot pinch pious pitch pixie place plain plane
plank plant plate plaza plead pleat plume plump point poise polar porch pouch pound power press
price pride prime prince print prior prism prize probe prone proof proud prove prowl proxy psalm
pulse punch pupil puppy purse quack quake qualm queen query quest quick quiet quill quilt quite
quota quote radar radio raise rally ranch range rapid raven reach react ready realm rebel refer
reign relax relay relic remit renew repay reply rider ridge rifle right rigid rinse risky rival
river roast robin robot rocky rogue roman rough round route royal rugby ruler rumor rural rusty
sadly saint salad salon sandy satin sauce scale scalp scant scare scarf scene scent scold scone
scope score scorn scout scrap screw scrub seize sense serve setup seven sever shade shady shaft
shake shall shame shape share shark sharp shave shawl sheep sheer sheet shelf shell shield shift
shine shiny shirt shock shore short shout shove shown shrub shrug siege sight sigil silly since
siren sixth sixty skill skull slack slain slate slave sleek sleep slept slice slide slope sloth
small smart smash smell smile smoke snack snake snare sneak snort solar solid solve sonic sorry
sound south space spade spare spark spawn speak spear speed spell spend spent spice spike spill
spine spite split spoil spoke spoon sport spout spray spree squad squid stack staff stage stain
stair stake stale stalk stall stamp stand stare stark start state steal steam steel steep steer
stern stick stiff still sting stink stock stoic stole stone stood stool stoop store stork storm
story stout stove strap straw stray strip stuck study stuff stump stung stunt style sugar suite
sunny super surge swamp swarm swear sweat sweep sweet swell swept swift swine swing sword swore
sworn swung syrup table taken tally talon taste taunt teach teeth tempo tenor tense tenth thank
theft their theme there these thick thief thigh thing think third thorn those three threw throw
thumb thump tidal tiger tight timber timid title toast today token tonic tooth topic torch total
touch tough towel tower toxic trace track tract trade trail train trait tramp trash tread treat
trend trial tribe trick tried troll troop trout truce truck truly trunk trust truth tulip tumor
twice twist tyrant ulcer uncle under undue unify union unite unity until upper upset urban usage
usher usual utter vague valid valor value valve vapor vault venom venue verge verse vigil vigor
villa vinyl viper viral virus visit vital vivid vocal vodka vogue voice voter vouch vowel wager
wagon waist waive waltz waste watch water weary weave wedge weigh weird whale wheat wheel where
which while whirl white whole whose widow width wield witch woken woman women woods world worry
worse worst worth would wound woven wrath wreck wrist write wrong wrote yacht yearn yeast yield
young youth zebra
absent accent accept access accord accuse across action active actual adjust advice afford afraid
agency agenda almost always amount anchor animal annual answer anyone anyway appeal appear archer
arctic armour around arrest arrive artist ascend ashore asleep aspect assert assess assign assist
assume attach attack attain attend august author autumn avenge avenue backup barely barley barrel
basket battle beacon beauty become before behalf behave behind belief belong beside better beware
beyond bishop bitter blight blonde bloody border borrow bosses bother bottle bottom bought bounce
branch breach breath breeze bridge bright broken bronze bubble bucket budget buffer bundle burden
bureau burial burner butter button buying cactus called candle cannon canopy canyon carbon career
carpet carrot castle casual cattle caught cellar cement center centre cereal chance change chapel
charge cheese cherry chorus chosen church cinder circle client climax closed closet cobalt coffee
coffin collar colony column combat comedy coming commit common comply copper corner cotton county
couple course cousin covert coward create credit crisis critic cruise crumbs custom damage dagger
danger daring dealer debate decade decent decide defeat defend define degree demand denial depart
depend deploy desert design desire detail detect device devote differ dinner direct divide divine
doctor dollar domain double dragon drawer driven driver during easily eating editor effect effort
eighty either eleven embark emerge empire employ enable ending endure energy engage engine enough
ensure entire entity equity escape estate ethics exceed except excess excuse exempt exotic expand
expect expert export expose extend extent fabric facing factor fairly fallen family famine famous
farmer father fathom faucet fellow female fender ferret fierce figure filter finder finger finish
fiscal flight flower flying follow forbid forced forest forget formal format former foster fourth
freeze friend fright frozen funnel future galaxy garden garlic gather gender gentle gently giving
glance global goblet golden govern gravel growth guilty guitar hammer handle happen harbor hardly
hatred haven hazard health heaven height helmet herald hermit hidden hollow honest hoping horror
humble hunger hunter hybrid ignore impact import impose income indeed infant inform injury inland
insect inside insist intact intend intent invade invent invest island itself jacket jaguar jersey
jester jigsaw jungle junior kennel kernel kettle kidney killer kindly kingly knight ladder lagoon
lament latter launch lavish lawful lawyer layout leader league leaned legacy legend length lesson
letter liable likely linger liquid listen little living lizard locate locket lonely longer losing
lovely lowest luster luxury maiden mainly making malice manage manner mantle marble margin marine
marked market marrow master matter meadow medium member memory menace mental mentor merely method
middle mighty miller mingle minute mirror misery modern modest moment monkey mortal mostly mother
motion motive murder muscle museum mutter mutual myself narrow nation native nature nearby nearly
neatly needle nephew nestle nettle nobody normal notice notion number object obtain occupy office
offset oppose option orange orchid ordeal origin outfit outlaw output palace parade parcel pardon
parent parish parley parrot patrol patron pebble pencil people pepper period permit person pewter
phrase pickle pigeon pillar pirate planet player please pledge plenty pocket poetry poison police
policy polish polite poorly portal potion powder prayer prefer prince prison profit prompt proper
proven public puddle punish purple pursue puzzle python quench rabbit racing radish random ransom
rarely rather rating reader really reason recall recent record reduce reform refuge refuse regard
regime region relate relief remain remedy remind remote remove render repair repeat report rescue
resent reside resist resort result resume retail retain retire return reveal review revolt reward
riddle ripple ritual robust rocket rotten rubber ruined runner sacred saddle safely safety sailor
salmon sample sanity scarce scheme scholar school scream screen scroll season second secret sector
secure seldom select seller senate senior series sermon server settle severe shadow shield shiver
should shovel shrine shroud signal silent silver simple simply singer single sister sketch slight
smooth soften solely solemn sorrow source speech sphere spider spirit splash spoken spread spring
sprout square stable stance statue status steady stolen strand stream street stress strict strike
string stripe strive stroke strong struck studio stupid sturdy submit subtle suburb sudden suffer
summer summit sunset supper supply surely survey swivel symbol system tablet tackle talent target
temple tenant tender tennis terror thirst thirty thorny though thread threat thrice thrill throat
throne thrown thrust ticket timber tinder tissue toward travel treaty tremor trench tribal tricky
trophy trudge tunnel turtle twelve twenty unable unfair unique unless unlike unlock unrest
update upward useful utmost vacant valley vanish vessel victim viking violet virtue vision visual
volume voyage walnut wander wanted warden warmth wealth weapon weekly weight whisky wicked widely
winter wisdom within wizard wonder wooden worker worthy writer yellow
abandon ability absence academy account achieve acquire address advance adviser against ailment
alchemy already amazing ancient another anxiety anybody anymore apology arrange arrival article
aspired attempt attract average awkward balance banquet baptism bargain barrier battery bearing
because bedroom believe beneath benefit besides between beyond binding blanket blessed blossom
brother brought builder burning cabinet caliber caravan careful carried carrier cascade cathode
caution ceiling central century certain chamber channel chapter charity chicken citizen climate
clothes cluster collect college comfort command comment company compare compass compete complex
concept concern conduct confirm conquer consent consist contact contain content contest context
control convert correct cottage council counsel counter country courage cousins crafted crimson
crystal culture curious current cushion custody cutlass damaged dancing dealing decided decline
default defense deliver density deposit deserve desktop destiny destroy develop diamond digital
dignity discuss disease display distant divided dolphin drawing dressed driving dungeon dynasty
eastern economy edition elderly element embrace emerald emotion emperor endless enforce engaged
enhance enjoyed entered epitome erosion essence evening evident exactly examine example excited
exhibit expense explain explore express extract extreme factory faculty failure fashion feature
federal feeling fiction fifteen fighter finally finance fishing fitness flatter flicker foreign
forever forgive formula fortune forward founder freedom frontal fulfill funeral furnace furious
gallery garment gateway general genuine gesture getting glimpse glitter goddess grammar granite
graphic gravity greater grocery growing habitat halfway handful harbour harmony harvest heading
healthy hearing heavily helpful herself highway himself history holding holiday honesty horizon
hostage housing however hundred hunting husband illness imagine impress improve include incense
initial inquiry insight inspect install instant instead intense invited involve isolate journal
journey justice justify keeping kingdom kitchen knowing lantern largely lasting leading learned
leather lecture legally leisure liberty library license lighter limited lineage logical looking
loyalty machine magical manager mankind mansion massive masters meaning measure medical meeting
mention message mineral minimal minimum miracle missing mission mistake mixture monarch monster
morning musical mystery natural nearest neither nervous network neutral nothing nowhere nuclear
obvious offense officer ominous opening operate opinion optical organic outcome outdoor outrage
outside overall oversee painted painter parking partner passage passion patient pattern payment
peasant penalty pending pension percent perfect perform perhaps phantom picture pilgrim pioneer
plastic popular portion poverty precise predict premier prepare present prevent primary printer
private problem proceed process produce product profile program project promise promote protect
protein protest provide publish purpose pursuit qualify quarter radical railway rainbow reality
realize rebuild receipt receive recover reflect refugee regular related release remains removal
replace request require reserve resolve respect respond restore retreat revenge reverse revival
 roughly routine royalty running sailing satisfy scandal scatter science scratch section
segment serious servant service session setting seventh several shelter sheriff shortly silence
similar sincere skilled slavery society soldier somehow someone speaker special sponsor station
stomach storage strange stretch student subject succeed success suggest summary support suppose
supreme surface surgery survive suspect sustain swallow sweater symptom teacher tension terrain
terrify texture theatre thereby thought through tonight totally touched tourist towards traffic
tragedy trainer transit treated trouble trumpet turning typical uniform unknown unusual upgrade
 utility variety various vehicle venture version veteran victory village vintage violent
virtual visible visitor volcano waiting walking wanting warrior weather website wedding weekend
welcome welfare western whereas whisper whoever widowed willing winning without witness working
worried worship wounded writing written
`.trim().split(/\s+/).filter((w, i, all) => all.indexOf(w) === i);
