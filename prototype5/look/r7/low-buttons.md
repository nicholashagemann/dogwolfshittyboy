# Five low buttons: sketches

Not drawn yet: traced by hand from the coordinates in `low-buttons.js`. One character is 2 by 2 units (4 by 4 dots), so characters look taller than they are, and anything smaller than that is rounded. The exact dots of the runner, cup, stone, paw and cross stand as rows in `low-buttons.js`.
`=` is the ledge. Words are 9 or 11 dots high, so they fill two rows here; they are written on one. The low row of 62 by 13 has 6.5 rows; the last half (the end of the ledge) is left out.

## Unholy Union, 108 by 18
a orange, b blue, v violet, p pink; `|` and `][` are rungs. Existing helix, once at each end, nothing behind the word.
```
  .------------------------------------------------.  
 /                                                  \ 
( bbbb  aaaa                              vvvv  pppp )
(b|][|ba|][|a  U n h o l y   U n i o n   v|][|vp|][|p)
(a|][|ab|][|b                            p|][|pv|][|v)
( a][a  b][b                              p][p  v][v )
 \ aa    bb                                pp    vv / 
  '------------------------------------------------'  
   ================================================   
```

## Begin, 108 by 18
O sun, r rays, W runner, n far hill, # near hills. Same scene as the tall one, with a tail added to the runner: at 16 dots high it could be taken for a hill without one.
```
  .------------------------------------------------.  
 /    r   rr   r                                    \ 
(      r      r                              WW      )
(  rr    OOOO    rr   B e g i n        WWWWWWWW      )
(    rr OOOOOO rr                       WWWWWW       )
(n      OOOOOO                nnnnnnnnnWWW   WW      )
 \##################################################/ 
  '------------------------------------------------'  
   ================================================   
```

## Brags, 62 by 13
C cup, h handles. The two gold cups of the tall one, without star, shelf and confetti.
```
 .---------------------------. 
(  hCCh                 hCCh  )
(  hCCh    B r a g s    hCCh  )
(   CC                   CC   )
\_____________________________/
 '===========================' 
```

## Record, 62 by 13
S gravestone, + and | its cross, M moon, * star, w dark grass.
```
 .---------------------------. 
(  SSS                 * ,M.  )
(  S+S    R e c o r d    MMM  )
(  S|S                   'M'* )
\wwwwwwwwwwwwwwwwwwwwwwwwwwwww/
 '===========================' 
```

## How to play, 62 by 13
o toes, P pad, `\ /` the red cross. The dashed arrows are gone: they would run through the word.
```
 .---------------------------. 
(  oo                    \ /  )
( oPPo  How   to   play   X   )
(  PP                    / \  )
\_____________________________/
 '===========================' 
```

## To put them in
- Picture height is the button without its ledge: 216 by 32 and 124 by 22 dots. Free inside line and rim: rows 4 to 27, and 4 to 17.
- Words in the middle, no dark edge needed. Width in dots, in `name` / `small`: Unholy Union 98 / 71, Begin 39 / 30, Brags 42 / 32, Record 52 / 39, How to play 90 / 65.
- The upper two: `name`, as now. The lower three: `small` (size 0.9) for the whole row. How to play in `name` would run over its paw (free: 78 dots); `paintLines` allows 104, so it does not shrink by itself. Brags and Record would fit in `name`, but the row would then have two sizes.
