# WaterDroper

A small browser game: move a bucket with the left and right arrow keys and catch falling drops for 60 seconds.

- Blue drops are clean water and add one point.
- Brown drops are dirty water and subtract one point (the score never goes below zero).
- The bucket's face reacts when you catch a drop, and the round ends when the timer hits zero.

Open `index.html` in a browser to play. There is no build step.

| File | Role |
| --- | --- |
| `index.html` | Page structure: title, scoreboard, playfield, bucket, and start overlay |
| `style.css` | Layout and the look of the bucket, drops, and overlay |
| `script.js` | Movement, spawning, collision, scoring, and the countdown |
