const phrases=`WYPRAWA|EXPEDITION
Zielony Bór|Greenwood
Złote Wydmy|Golden Dunes
Biały Grzbiet|White Ridge
Żużlowy Jar|Ash Canyon
Zwykły|Normal
Trudny|Hard
Koszmar|Nightmare
Bez końca|Endless
bossów|bosses
GRAJ|PLAY
Talenty|Talents
Kuźnia|Forge
Opcje|Options
Spacja – skok|Space – jump
ślizg|slide
lub przeciągnij kamerę|or drag to look
Dotyk – joystick i przyciski|Touch – joystick and buttons
Zbieraj kryształy i otwieraj skrzynie|Collect crystals and open chests
Rekord|Best
Pokonani|Defeated
Korony|Crowns
Wygrane|Wins
Kometa dostępna przy awansie|Comet unlocked
Kometa za|Comet after
pokonanych|kills
Pieczęć za pierwszego bossa|Seal for first boss
Pieczęć króla|King's seal
SKOK|JUMP
ŚLIZG|SLIDE
SKOCZ LUB UCIEKAJ|JUMP OR RUN
Wróć|Back
Powrót|Back
DRUŻYNA|PARTY
Bohaterowie|Heroes
eliminacji|kills
Dwa pociski na strzał|Two projectiles
i regeneracja|and regeneration
Przebija 3 cele i szybszy unik|Pierces 3 targets and faster dodge
POZIOM|LEVEL
Wybierz dar|Choose a gift
Losuj|Reroll
Pomiń|Skip
Wyklucz|Banish
BROŃ|WEAPON
Zwycięstwo|Victory
Porażka|Defeat
KONIEC|END
Pauza|Paused
Wznów|Resume
Jeszcze raz|Retry
Pokonane duchy|Spirits slain
Pancerz|Armor
Obrażenia|Damage
Krytyk|Critical
Szybkość|Speed
Leczenie|Healing
Szybkostrzelność|Fire rate
Przyciąganie XP|XP magnet
OPCJE|OPTIONS
Ustawienia|Settings
Pole widzenia|Field of view
Czułość|Sensitivity
Grafika|Quality
Dotyk|Touch
Dźwięk|Audio
Pełny ekran|Fullscreen
Bronie|Weapons
Perki|Perks
Relikty|Relics
Rundy|Runs
KRONIKA|RECORDS
ZŁOTO|GOLD
zł|gold
Trwałe ulepszenia|Permanent upgrades
za 5 duchów|per 5 spirits
duchów|spirits
Półksiężyc|Crescent
Piorun|Lightning
Mróz|Frost
Kometa|Comet
Płomień|Flame
Szron|Ice
Jad|Venom
Ładunek|Shock
Krwotok|Bleed
strzała|arrow
wachlarz|fan
wybuch|burst
para|pair
spirala|spiral
Celny strzał|Aimed shot
Salwa|Volley
Krąg|Ring
Eksplozja|Blast
Podwójny cios|Double strike
mocy|power
szybkości|speed
zdrowie|health
magnes|magnet
krytyk|crit
przebicie|pierce
pociski|shots
leczenie|healing
pancerz|armor
Magiczny|Magic
Rzadki|Rare
Epicki|Epic
Legendarny|Legendary
Ołtarz|Altar
Przyjmij|Accept
Skórka|Skin
Prestiż|Prestige
HANDLARZ|MERCHANT
Obóz|Camp
Kup|Buy
Odejdź|Leave
SKARB|TREASURE
Pokonaj|Defeat
Losowy epicki relikt za|Random epic relic for
Masz|You have
Igła|Needle
Iskra|Spark
Wicher|Wind
Korzenie|Roots
Burza|Storm
Pęd|Rush
Wir|Vortex
Co 4. salwa strzela też wokół ciebie|Every fourth volley fires in a circle
obrażeń|damage
pocisk|projectile
szybkostrzelności|fire rate
maks. HP i leczenie o|maximum HP and heal
zasięgu zbierania|pickup range
przebity cel|pierced target
Ostrza krążą wokół bohatera|Orbiting blades
Drugie ostrze|Second blade
Wyładowanie między wrogami|Chain lightning
Łańcuch trafia 3 dodatkowe cele|Chain hits 3 more targets
Fala lodu spowalnia pobliskie duchy|Ice slows nearby spirits
Lód leczy 3 HP|Ice heals 3 HP
Deszcz ognia wokół celu|Fire rains around target
Podwójne obrażenia wybuchu|Double blast damage`.split('\n').map(s=>s.split('|')).sort((a,b)=>b[0].length-a[0].length)
function tr(s){if(cfg.en)for(let [a,b] of phrases)s=s.replaceAll(a,b);return s}
function translate(){
 document.documentElement.lang=cfg.en?'en':'pl';jump.textContent=tr('SKOK')
 if(!cfg.en)return
 let walk=document.createTreeWalker(menu,NodeFilter.SHOW_TEXT)
 while(walk.nextNode())walk.currentNode.nodeValue=tr(walk.currentNode.nodeValue)
}
function language(){cfg.en=!cfg.en;save();home()}
for(const [pl,en] of [
 ['Znak Runo Pieśń Serce Fortuna Wampir Unik','Sign Fleece Song Heart Fortune Vampire Dodge'],
 ['Kieł Liść Medalion Totem Pierścień Róg Pióro Amulet Łuska Kryształ','Fang Leaf Medallion Totem Ring Horn Feather Amulet Scale Crystal'],
 ['ognia wichru życia próżni łowcy kolców czasu echa źródła skały','of_fire of_wind of_life of_void of_hunting of_thorns of_time of_echoes of_springs of_stone']
])pl.split(' ').forEach((a,i)=>phrases.push([a,en.split(' ')[i].replaceAll('_',' ')]))
phrases.push(['Korona','Crown'],['Kapliczka','Shrine'],['furia','fury'],['Zapis niedostępny','Storage unavailable'],['POZ.','LV.'],['moc','power'],['szybkość','speed'],['tempo','rate'])
