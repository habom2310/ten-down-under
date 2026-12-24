# Ten Down Under

Ten browser games, each set in a real Australian place at a real Australian moment. Every one plays differently, and all of them work on a phone or a computer.

[![Watch the trailer](media/poster.jpg)](media/ten-down-under.mp4)

**[Watch the trailer](media/ten-down-under.mp4)** (98 seconds, with sound)

## Play

**[Play the games here](https://habom2310.github.io/ten-down-under/)**, on a phone or a computer. Your browser needs WebGL, which current versions of Chrome, Safari, Firefox and Edge have.

To play offline, download the repo (green **Code** button, then **Download ZIP**), unzip it and open `index.html`. There is nothing to install and nothing to load from the internet. Each game is a single HTML file, so you can also send someone just one of them.

## The games

| | Game | How it plays | Place | Moment |
|---|---|---|---|---|
| <img src="media/shots/01-southerly-buster.jpg" width="220"> | **[Southerly Buster](games/01-southerly-buster/index.html)** | Racing. Thread the buoys, surf the swells and fly the kite through three legs. | Sydney to Hobart, NSW to TAS | The Boxing Day yacht race |
| <img src="media/shots/02-penguin-parade.jpg" width="220"> | **[Home by Dark](games/02-penguin-parade/index.html)** | Puzzle. One swipe moves every penguin. Fifteen beaches to solve. | Phillip Island, VIC | The nightly penguin parade |
| <img src="media/shots/03-swoop-season.jpg" width="220"> | **[Swoop Season](games/03-swoop-season/index.html)** | Action. Deliver coffees by bike and time your umbrella to bounce the magpies. | Canberra, ACT | Spring flowers and magpie season |
| <img src="media/shots/04-mob-rules-1932.jpg" width="220"> | **[Mob Rules 1932](games/04-mob-rules-1932/index.html)** | Roguelike. You are the emu. Grow a mob, choose upgrades and flatten a toy army. | Campion, WA | The Great Emu War |
| <img src="media/shots/05-opal-deep.jpg" width="220"> | **[Opal Deep](games/05-opal-deep/index.html)** | Action RPG. Mine, fight, loot and meet the fossil at the bottom. | Coober Pedy, SA | The opal rush |
| <img src="media/shots/06-bin-chicken-run.jpg" width="220"> | **[Bin Chicken Run](games/06-bin-chicken-run/index.html)** | Runner. An ibis, a stolen chip and a dash to the midnight fireworks. | Sydney Harbour, NSW | New Year's Eve |
| <img src="media/shots/07-daintree-defenders.jpg" width="220"> | **[Daintree Defenders](games/07-daintree-defenders/index.html)** | MOBA. Three heroes to choose from, two lanes and one heart tree. | Daintree Rainforest, QLD | The wet season |
| <img src="media/shots/08-bogong.jpg" width="220"> | **[Bogong](games/08-bogong/index.html)** | Side-scroller. Fly a moth to the mountains, gather a swarm and avoid the lights. | Australian Alps, NSW and VIC | The spring moth migration |
| <img src="media/shots/09-spawn-moon.jpg" width="220"> | **[Spawn Moon](games/09-spawn-moon/index.html)** | Exploration. Dive, take photos and be there on the big night. | Great Barrier Reef, QLD | Coral spawning |
| <img src="media/shots/10-top-end-knockout.jpg" width="220"> | **[Top End Knockout](games/10-top-end-knockout/index.html)** | Brawler. A boxing kangaroo wants the crocs to give the cans back. | Darwin, NT | The Beer Can Regatta |

## Controls

On a touch screen, each game shows its own stick and buttons. On a keyboard:

| Game | Keys |
|---|---|
| Southerly Buster | A and D steer, hold Space to fly the kite |
| Home by Dark | Arrows move every penguin, Z undoes a move, R starts again |
| Swoop Season | WASD rides, Space opens the umbrella, Shift sprints |
| Mob Rules 1932 | WASD runs, Space stampedes, 1 to 3 pick upgrades. Kicks are automatic |
| Opal Deep | WASD moves, J or Space swings, K blasts, L bursts, Shift dodges |
| Bin Chicken Run | Left and Right change lane, Up jumps and flaps, Down slides, Space is chip frenzy |
| Daintree Defenders | WASD moves, Space or J attacks, K, L and I use skills |
| Bogong | Hold Space or Up to climb, hold Down to dive |
| Spawn Moon | W and S swim, A and D turn, Space rises, C sinks, J takes a photo, K kicks hard |
| Top End Knockout | WASD moves, J punches, K kicks, Space jumps, L tail spins |

Escape pauses every game.

## The real stories

- **Sydney to Hobart:** the fleet has left Sydney Harbour at 1 pm on Boxing Day since 1945 and sails 628 nautical miles.
- **Phillip Island:** little penguins come ashore every sunset, from a colony of about 40,000.
- **Canberra:** Floriade fills Commonwealth Park with flowers in September and October, the same weeks magpies guard their nests. Only a few birds ever swoop.
- **Campion:** in November and December 1932 soldiers with two Lewis guns were sent against about 20,000 emus, then withdrawn.
- **Coober Pedy:** opal was found here in 1915. The sea reptile at the bottom of the game is a nod to opalised plesiosaur fossils from the area.
- **Sydney Harbour:** New Year's Eve has two fireworks shows, at 9 pm and midnight. White ibis moved into the city from the late 1970s.
- **Daintree:** cassowaries spread the seeds of more than 200 rainforest plants. Feral pigs and yellow crazy ants are real pests in the Wet Tropics.
- **Australian Alps:** bogong moths fly up to 1,000 km each spring to cool mountain caves, and can use the stars as a compass.
- **Great Barrier Reef:** many corals spawn on the same few nights after a full moon between October and December. The wreck in the game is the SS Yongala, lost in 1911.
- **Darwin:** crews have raced boats made from drink cans at Mindil Beach since 1974.

The games themselves are fiction. The characters, animals and courses are invented.

## Change or rebuild a game

You need Node 20 or later.

```sh
npm install
node build.mjs          # rebuild all ten games
node build.mjs 05       # rebuild one
node hub.mjs            # rebuild the front page
```

- `src/engine`: the shared parts (drawing, controls, menus, sound)
- `src/games`: one folder for each game
- `promo`: the code that draws the trailer and its music
- `tools`: test and filming scripts

## Credits

The code, models, sound effects and music here are original and made for this project. No recordings or stock art are used. Third-party parts are listed in [CREDITS.md](CREDITS.md).
