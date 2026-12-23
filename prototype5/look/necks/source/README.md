# Necks: one line from back to head

`necks.patch` changes only sprites (`prototype5/*.js`) and holds both rounds. From the repo's root: `patch -p1 < prototype5/look/necks/source/necks.patch`. It works with or without `signature.patch`. `first/` is round one, `new/` is round two. `prototype5/fine/` has round one only.

- **One spine** (`spine` in `beast.js`): the neck starts in the chest, as thick as the body, and ends inside the skull, as high as this very head. So it fits any head on any body. Halfway it is as thick as the slim neck of round one.
- **Where it slims:** a level neck at the throat, a steep one at the withers too (`share`). A head can ask for a dip behind it (`nape`: the mammoth's).
- **Order:** the neck is drawn before the near legs, so it never covers a shoulder. Long coats still hang over the legs.
- **Coats:** a borrowed neck starts in the body's coat and turns into the head's in patches. Long hair runs up to the head.
- **Head:** no line where it meets the neck; the corners at the back of the skull are rounded off.
- **From round one:** hell pig's head higher and its hair shaded; reaper has only its big claws; the tiger's shoulder, ice saber's spots, stink bomb's shoulder and bone eater's ribs. New: the dog's dark back slopes off at the shoulder.

Drawing takes about 3 to 5% longer than round one.
