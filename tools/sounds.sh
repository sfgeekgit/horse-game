#!/bin/sh
# Cut the chosen recordings down to the clips the game uses, and set their levels.
#   tools/sounds.sh
# clip <out> <source> <start> <end> <peak dBFS> [extra filters]
set -e
cd "$(dirname "$0")/.."
FF=tools/node_modules/ffmpeg-static/ffmpeg
RAW=assets-src/sounds/raw
OUT=site/audio
mkdir -p "$OUT"
clip() {
  out=$1; src=$2; ss=$3; to=$4; peak=$5; extra=${6:-anull}
  dur=$(awk "BEGIN{printf \"%.3f\", $to - $ss}")
  fo=$(awk "BEGIN{printf \"%.3f\", $dur - 0.09}")
  base="atrim=start=$ss:end=$to,asetpts=PTS-STARTPTS,highpass=f=60,$extra,afade=t=in:d=0.02,afade=t=out:st=$fo:d=0.09"
  max=$($FF -hide_banner -nostats -i "$RAW/$src" -af "$base,volumedetect" -f null - 2>&1 | sed -n 's/.*max_volume: \(-\{0,1\}[0-9.]*\) dB.*/\1/p')
  gain=$(awk "BEGIN{printf \"%.2f\", $peak - ($max)}")
  $FF -hide_banner -loglevel error -y -i "$RAW/$src" -af "$base,volume=${gain}dB,alimiter=limit=0.95" -ac 1 -ar 44100 -b:a 96k "$OUT/$out"
  printf '%-16s from %-34s %5.2fs  peak was %6s dB, gain %+.1f dB\n' "$out" "$src" "$dur" "$max" "$gain"
}
clip nicker.mp3   nicker_1.mp3                 0.0   3.0   -3
clip blow1.mp3    blow_1.mp3                   5.9   7.3   -5
clip blow2.mp3    blow_1.mp3                   17.1  18.5  -5
clip sniff.mp3    blow_2_breathe_eat.mp3       0.1   1.0   -9
clip snort.mp3    snort_alarm_2.mp3            2.4   3.4   -3
clip bell.mp3     bells_sleigh_shakes_2.mp3    0.2   1.5   -4
clip munch.mp3    chew_grass_2.mp3             16.0  24.0  -8
clip amb_day.mp3  amb_day_california_quail_2.mp3 300.0 384.0 -12 "afade=t=in:d=2,afade=t=out:st=82:d=2"
clip whinny.mp3   whinny_1.mp3                 0.0   2.0   -4
clip whinny_far.mp3 whinny_distant_1.mp3       4.3   6.1   -9
clip crunch.mp3   chew_carrot_1.mp3            3.5   6.0   -6
clip walk.mp3     hooves_walk_dirt_1.mp3       1.0   7.0   -9
clip trot.mp3     hooves_walk_dirt_road_3.mp3  30.0  34.0  -8
clip stomp.mp3    hooves_pawing_stomp_1.mp3    6.0   6.5   -8
clip turkey.mp3   turkey_gobble_3.mp3          0.0   2.1   -7
clip bells_loop.mp3 bells_sleigh_loop_90bpm_1.mp3 0.0 10.667 -8
clip owls.mp3     owl_great_horned_4_long.mp3  0.0   60.0  -8 "afade=t=in:d=2,afade=t=out:st=58:d=2"
clip hawk.mp3     hawk_red_tailed_1.mp3        6.0   7.0   -10
clip raven.mp3    raven_3_overhead.mp3         0.5   3.0   -10
clip coyote.mp3   coyote_1_yellowstone_nps.mp3 50.5  58.5  -14 "lowpass=f=3500"
