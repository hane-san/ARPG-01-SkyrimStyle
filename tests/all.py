"""npm run check:browser: every browser check, side by side, with what each of them took (D033).
   npm run check:browser -- grid dawn     only those whose name has one of these words in it
CI runs the same files one after another. CHROMIUM_PATH names the browser, as for a single check."""
import sys,time
from kit import ENTRY,side_by_side
# The longest first, so that nothing long is left for the end. The entry check's companions are listed one by one.
jobs=[('entry',['browser-check.py','--alone']),('grid touch',['grid-check.py','touch']),('grid keys',['grid-check.py','keys']),('journey',['journey-check.py']),('watari',['watari-check.py']),
 *ENTRY,('grid wakes',['grid-check.py','wakes']),('grid stroll',['grid-check.py','stroll']),('world',['world-check.py']),('controls',['controls-check.py']),('sky',['sky-check.py'])]
only=sys.argv[1:];chosen=[job for job in jobs if not only or any(word in job[0] for word in only)]
if not chosen:sys.exit('No browser check has that in its name: '+' '.join(only)+'\nThere are: '+', '.join(name for name,_ in jobs))
since=time.monotonic();worst=side_by_side(chosen);print(f'{len(chosen)} browser checks in {time.monotonic()-since:.0f} s');sys.exit(worst)
