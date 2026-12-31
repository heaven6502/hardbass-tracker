/* export_tune.js - takes "Ode an die Freude" out of the tracker, exactly as its export button does, and finds the numbers of the kick and the snare; then the five songs of five_songs/. Called by build.py */
const fs = require('fs'), ROOT = __dirname + '/../', OUT = __dirname + '/eu_flag/', C = require(ROOT + 'core.js');
const version = /const VERSION = '([\d.]+)'/.exec(fs.readFileSync(ROOT + 'hardbass_tracker.html', 'utf8'))[1];
if (process.argv[2]) {       // node export_tune.js folder song song ...: only the tunes of these songs, for compilations/
  for (const key of process.argv.slice(3)) { const song = C.migrate(JSON.parse(fs.readFileSync(ROOT + 'songs.json'))[key] || JSON.parse(fs.readFileSync(ROOT + 'presets.json'))[key]), tune = C.compile(song); if (tune.errors.length) throw Error(tune.errors.join()); fs.writeFileSync(`${process.argv[2]}/${key}_music.inc`, C.incFile(tune, song.title)); }
  process.exit();
}
const S = C.migrate(JSON.parse(fs.readFileSync(ROOT + 'songs.json')).ode), D = C.compile(S); if (D.errors.length) throw Error(D.errors.join());
/* a sound with several notes gets one number for each note; the kick and the snare have one note, so their length finds them */
const number = name => { const s = S.sounds.find(x => x.name === name), hit = D.length.map((n, i) => [n, i]).filter(([n, i]) => i > 1 && n === s.frames); if (hit.length !== 1) throw Error(name + ' is not clear'); return hit[0][1]; };
const write = (f, t) => fs.writeFileSync(OUT + f, t);
write('hardbass_music.inc', C.incFile(D, S.title)); write('hardbass_player.inc', C.playerFile(D, fs.readFileSync(ROOT + 'player.inc', 'utf8')));
write('sound_numbers.inc', `* made by build.py: the numbers of these sounds in the patterns of channel 4\nKICK_SOUND_NUMBER                   = ${number('Kick')}\nSNARE_SOUND_NUMBER                  = ${number('Snare')}\n`);
const { file, header, ...song } = S; song.format = C.formatOf(S);
write('ode_an_die_freude.json.hbs', JSON.stringify({ header: { type: 'Hardbass tracker song', format: song.format, tracker: version, title: S.title, author: S.author }, ...song }));
for (const [key, name] of Object.entries({ coast: 'night_train', ode: 'ode_an_die_freude', breadbin: 'breadbin_heroes', iron: 'iron_planet', clouds: 'above_the_clouds' })) {
  const song = C.migrate(JSON.parse(fs.readFileSync(ROOT + 'songs.json'))[key]), tune = C.compile(song); if (tune.errors.length) throw Error(tune.errors.join());
  fs.writeFileSync(__dirname + `/five_songs/${name}_music.inc`, C.incFile(tune, song.title));
}
