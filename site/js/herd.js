// The herd, from the association's own horse list: each horse's photo and the notes kept about it.
// Wording is the list's own, lightly tidied. No owners' names. `line` is only given for horses
// the game has first-hand stories about.
(function () {
  'use strict';
  var OHP = window.OHP = window.OHP || {};
  OHP.herd = [
    { id: 'buckeye', name: 'Buckeye', group: 'Bays', desc: 'Bay Quarter Horse gelding. Arrived April 2023.', line: 'One of the senior horses, probably off a working ranch. Likes a slow day and Smoken Charlie.' },
    { id: 'charlie', name: 'Charlie', group: 'Bays', desc: 'Small bay gelding. No white except a feather on his forehead. Arrived July 2021.' },
    { id: 'charlotte', name: 'Charlotte', group: 'Bays', desc: 'Shagya and Thoroughbred mare. Small star, a trace of white below the nostrils, partial sock on the left fore.' },
    { id: 'chopper', name: 'Chopper', group: 'Bays', desc: 'Dark bay Arabian pony. Slight star. Socklets and pink hooves on the right fore and right hind. Foaled 2006. Arrived June 2011.' },
    { id: 'comet', name: 'Comet', group: 'Bays', desc: 'Dark bay Arab gelding, 15.2 hands, no markings. Arrived 2024.' },
    { id: 'rader', name: 'Rader', group: 'Bays', desc: 'Bay Arabian gelding. Star.' },
    { id: 'santos', name: 'Santos', group: 'Bays', desc: 'Dark bay Lusitano and Morgan gelding, 14.1 hands, foaled 2012. White socks behind. Wide blaze. Arrived December 2021.' },
    { id: 'trinity', name: 'Trinity', group: 'Bays', desc: 'Bay Quarter Horse and Thoroughbred mare. Oval star, off-centre snip, white sock on the right hind. Arrived 2011.' },
    { id: 'cid', name: 'Cid', group: 'Blacks', desc: 'Black Egyptian Arab gelding. Short white socks on both hind legs. Arrived October 2017.' },
    { id: 'iskra', name: 'Iskra', group: 'Blacks', desc: 'Warlander mare. Foaled 2017.', line: 'Filed under Blacks, and looks black in her photo. She is a dapple grey. The movie star of the herd.' },
    { id: 'mylli', name: 'Mylli', group: 'Blacks', desc: 'Black mustang.', line: 'A total rock star. Wears a costume for the Jingle Bell ride, which most horses would not put up with.' },
    { id: 'reyzan', name: 'Reyzan (or Raisin)', group: 'Blacks', desc: 'Arabian gelding. Faded black. Small faint star.' },
    { id: 'amigo', name: 'Amigo', group: 'Buckskins, roans and palominos', desc: 'Roan mustang gelding. Arrived September 2025.' },
    { id: 'shadow', name: 'Shadow', group: 'Buckskins, roans and palominos', desc: 'Blue roan gelding. Arrived September 2023.' },
    { id: 'yuma', name: 'Yuma', group: 'Buckskins, roans and palominos', desc: 'Mustang. Blue roan, bay roan or bay, depending on the time of year. 15 hands. Foaled 2017. Arrived October 2020.' },
    { id: 'whiskey', name: 'Whiskey', group: 'Buckskins, roans and palominos', desc: 'Buckskin gelding. Arrived July 2022.' },
    { id: 'cadillac_maggie', name: 'Cadillac Maggie', group: 'Chestnuts and sorrels', desc: 'Sorrel grade Quarter Horse mare, 14.3 hands, foaled 2011. Star, no other markings. Arrived November 2019.' },
    { id: 'hawkeye', name: 'Hawkeye', group: 'Chestnuts and sorrels', desc: 'Tall chestnut gelding.', line: 'Big, athletic, and devoted to Reya. Has been known to jump a fence to go and see her.' },
    { id: 'little_red_corvette_aka_lyric', name: 'Little Red Corvette, aka Lyric', group: 'Chestnuts and sorrels', desc: 'Chestnut gelding with a star, a tiny blaze and a snip. Foaled 2022. Arrived April 2023.' },
    { id: 'mack', name: 'Mack', group: 'Chestnuts and sorrels', desc: 'Arab gelding, 15.2 hands. Flaxen mane and forelock, but not tail. Star, strip and snip. Coronet on the left fore, white below the pastern on the right fore and right hind. Mane falls to the right. A thin scar through the strip. Arrived 2013.' },
    { id: 'wally', name: 'Wally', group: 'Chestnuts and sorrels', desc: 'Chestnut Arabian with a wide white blaze. Two left socks, both ending just below the knee and hock. Arrived October 2009.' },
    { id: 'grayson', name: 'Grayson', group: 'Greys and whites', desc: 'Flea-bitten grey Quarter Horse gelding. Arrived October 2017.' },
    { id: 'misty', name: 'Misty', group: 'Greys and whites', desc: 'Small grey Quarter Horse mare. Foaled 2016. Arrived March 2022.' },
    { id: 'shasta_perla', name: 'Shasta Perla', group: 'Greys and whites', desc: 'Grey Welsh and Arab mare. Half her muzzle is white, with a dark marking on her forehead and above her right knee, and dark flecking all over. Foaled 2007. Arrived February 2020.' },
    { id: 'chaco', name: 'Chaco', group: 'Paints and pintos', desc: 'Tall sabino gelding. Arrived November 2021.' },
    { id: 'fancy_ivy', name: 'Fancy Ivy', group: 'Paints and pintos', desc: 'Bay tobiano paint mare, 14.2 hands. Foaled about 2007. Arrived April 2024.', line: 'Sweet as apple pie. Right on the line between pony and horse: a fancy pony. Wears boots, because her feet are sensitive.' },
    { id: 'freckles', name: 'Freckles', group: 'Paints and pintos', desc: 'Small brown and white gelding. Arrived September 2023.' },
    { id: 'louie', name: 'Louie', group: 'Paints and pintos', desc: 'Paint Quarter Horse gelding. Foaled 2001. Arrived September 2020.' },
    { id: 'harley', name: 'Harley', group: 'Paints and pintos', desc: 'Tennessee Walker. Palomino tobiano pinto gelding, 14.2 hands. Foaled 2006. Arrived November 2019.' },
    { id: 'reya', name: 'Reya', group: 'Paints and pintos', desc: 'Black and white paint mare. Arrived February 2022.', line: 'A hot tamale: spirited, sensitive, and aware of everything. The other horses treat her as a leader.' },
    { id: 'smoken_charlie', name: 'Smoken Charlie', group: 'Paints and pintos', desc: 'Red dun tobiano and overo paint. Foaled 2004. Arrived March 2023.', line: 'A good, solid, friendly guy who came from a rescue. Best buddy: Buckeye.' }
  ];
})();
