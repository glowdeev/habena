# Speech bubble assets

`outline.svg` is the outline of the speech bubble with the tail on the left.
Its intrinsic size is 305.25 × 107.25: the 303 × 105 bubble plus the 2.25
stroke that extends 1.125 past each edge. The native wrapper sizes the SVG to
the measured bubble, so it grows with the message.

`tail-bottom.svg` is the 30 × 14 tip of the tail-down outline. `tail="bottom"`
draws the body as a bordered view sized by its text and places this tip
unscaled.

The speech bubble uses Nunito Regular. `Nunito.ttf` comes from the
[Google Fonts Nunito family](https://github.com/google/fonts/tree/main/ofl/nunito)
and is loaded locally by the component. Its license is in `OFL.txt`. The
shared typography remains Plus Jakarta Sans.
