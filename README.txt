MIEDERS BELLS  |  Three.js browser prototype

Open index.html in a WebGL-enabled browser. Keep the files together. No server required.
Swipe or use the arrows to browse churches. Hold and drag to rotate, pinch
or scroll to zoom, then choose Enter. Direct church links skip the gallery.
The weather icon changes the sky, time and ambient sounds. Your browser
remembers those choices. Tap once to enable audio after loading a page.
The diagonal arrows hide the controls. Tap the scene or press Escape to return.

Mieders and Ertingen
Press and hold the rope or Hold to pull. Release as the rope rises.
Build momentum by repeating with the swing. Pulling on the return costs energy.
Tap either hammer at rest or during a swing. Ring now adds a powered swing.
Brake damps the motion. Drag elsewhere to orbit, scroll to zoom, ↺ resets the view.

The proportions are inspired by the supplied photograph. The lathed shell is
approximately 95 cm across by 86 cm high. Its calculated mass is about 557 kg
at an assumed bronze density of 8750 kg/m³. The clapper is modeled at 1.9%
of that weight. A coupled two-pendulum model includes inertia, gravity,
damping, rope torque and inelastic clapper contacts. The wheel, stock and
counterweight masses, friction and impact parameters are estimates.
Holding builds force over 0.36 seconds. The rope path and hammer strokes are
animated, and the sound is synthesized. The model is not a surveyed replica.
Background and texture artwork generated for this project.

Dynamics reference: Woodhouse et al., The Dynamics of a Ringing Church Bell
https://doi.org/10.1155/2012/681787
Three.js r160 license in LICENSE-three.txt

Comparison.mp3 plays Hammer I at 0 s, Hammer II at 4 s, then the moving
clapper from 8 s. The browser synthesizes all three in real time using
a shared set of bronze resonances with different excitation strengths,
short impact transients, motion-dependent delay and stereo reflections.
Tuning background: https://www.hibberts.co.uk/basic-principles-of-bell-tuning/

Rendering update

The lightning icon triggers one flash with a cooldown. The daylight view
uses a local half-float reflection probe captured once from the bell, with
prefiltered radiance from the stationary tower and an HDR sky. Moving
parts do not appear in the probe. The mountain view is a background plate.
The HDR sky in light.js is derived from the CC0 Poly Haven panorama
https://polyhaven.com/a/kloofendal_48d_partly_cloudy_puresky
The direct sun is represented separately with a shadow map.

WebGL2 with EXT_color_buffer_float enables the HDR pipeline, screen-space
contact shading, reduced resolution light shafts, temporal resolve, bloom
and velocity-based motion blur. Other contexts use the simpler forward
renderer. Idle scenes stop redrawing after temporal accumulation.
Milan and Lagarde share temporal filtering, ambient contact shading,
bloom and camera and rigid-body motion blur. They reduce internal resolution
under sustained load and recover full detail when the camera settles.
Milan uses static room probes indoors. Reflections omit dynamic subjects.
Rigid groups are batched by material. No physics or sound data is baked.

The two custom hammer models use lower bearings and domed striking faces.
The pivots stay fixed to the left timber sill. A tap during a swing arms
the hammer until the soundbow passes within reach. Only the hammer arm
moves to strike and rebound.
These are original parametric models, not scans of a particular mechanism.

The hammer prime is about 233 Hz. For a brighter sound, clapper modes are transposed eight semitones higher and their gain increased. Clapper level follows both swing energy and contact speed. The direct sound
changes level, brightness and travel time as the mouth turns. Individual
strikes vary in attack and modal balance while retaining the same pitches.

Camera views
Use the menu below Mieders Bells. The arrow resets the current view.
Direct links use ?view=belfry, hammers, wheel, under, floor, outside, spire or inside.
Hammer II favours the low hum while Hammer I emphasizes upper partials.

Model and data credits
The church is a visual approximation. The tower uses an estimated 52.3 m
total height from the highest sampled surface minus ground near the spire.
The finial may extend above this. The simulated axle at 19.8 m approximates
the lower belfry openings. Timber levels, crown, mechanism and wheel are
illustrative. The nave uses a generated sanctuary relief and 3D furnishings.
Foreground buildings that block the church are hidden at low camera angles.

Land Tirol, DGM and DOM, CC BY 4.0
https://www.data.gv.at/datasets/0454f5f3-1d8c-464e-847d-541901eb021a
https://creativecommons.org/licenses/by/4.0/
Local 0.5 m elevation layers sampled for height estimates. The terrain
panorama uses a 40 km DGM extract resampled at 25 m with simulated
land cover, lighting and atmospheric perspective. Sky and foliage are artwork.
Village footprint approximations © OpenStreetMap contributors.
https://www.openstreetmap.org/copyright
The derived building table in village.js is available under ODbL 1.0.
https://opendatacommons.org/licenses/odbl/1-0/

Ertingen Bells
The middle bell and timber workshop are reconstructed from the supplied
Ertingen noon ringing video. The likely setting is the Glockenscheune
of Richard Metz, documented by Kunstfreunde Donau in the Herbertingen
bulletin (https://www.myeblaettle.de/frontend/catalogs/915481/1/pdf/complete.pdf#page=12).
The barn exterior and surroundings are illustrative. Dimensions, hidden
hammer mounts, lever geometry and mass distribution are estimates.
The synthetic voice uses measured resonances from the middle bell, with
estimated decays and contact weights. The recording is not distributed.
A separate visit describes the 1948 Weule cast iron bells from Burgweiler.
https://www.youtube.com/watch?v=p7XNoAV79fk
The model uses a matte iron finish. High-frequency impact noise is shaped
from short-time spectral measurements of the supplied video.

Lagarde Bells — Saint-Rémy
Tap a lower bell or note to select and push it. Tap again to build speed.
Push adds momentum to the selected bell. Swipe for a directional push.
Push all adds one push to each. Let them coast or use Stop all to brake.
Hammer I (dark) and II (bright) strike the selected bell on its upright pass.
Tap Coronation for four identical descending rounds on the seven upper arch bells.
Fixed bells use a shared tuning reference based on the recorded Do4.
Tap again to cancel or tap a fixed upper bell for a single strike.
The audio uses four individual strikes from the supplied video, retuned and
layered with quieter synthesized resonances. Both hammers share the bell's
pitch. Partial frequencies for seven bells are estimated from the video.
The carillon, headstocks and iron gallery reference the supplied video.
Names, nominal sizes and notes follow the local association inventory.
https://www.carillonsenpaysdoc.fr/fr/carillons/lagarde-eglise-saint-remy
Positions of individual bells, façade details, rotational dynamics, clapper
contacts and synthesized sounds are approximations. The surrounding roads
and building rectangles are derived from OpenStreetMap contributors.
https://www.openstreetmap.org/copyright
The lauragais.js data is available under ODbL 1.0.
https://opendatacommons.org/licenses/odbl/1-0/
Ground elevations, fields, trees, house styles and heights are illustrative.

Auto starts a single performance. Tap again to stop. Mieders uses a
48-second sustained swing. Ertingen follows the two clock hammer runs and noon
swing. Lagarde follows the staggered entries, full peal and upper strikes.
Both start near the first strike. Timing and overlapping strikes are estimates.

Duomo di Milano
Choose Milan for the piazza, west façade, rooftop, nave, high altar and
bell views. The three principal bells are fixed. Tap a bell or its name
to move the clapper. A fourth, smaller bell can be played from Terrace bell.
Auto and Coronation are original demonstrations, not historical performances.

Principal bell diameters, names, dates, locations and nominal notes follow
Federazione Campanari Ambrosiani, https://www.campanariambrosiani.org/duomo.php
The terrace bell dimensions, support frames, architecture, piazza and city
are artistic approximations. Coronation plays Barnaba, Ambrogio and Santa
Maria in six descending rounds, omitting the normally silent terrace bell.
Their modeled strike tones are about 309, 247 and 206 Hz. The exact offsets
from nominal pitch, split resonances, clapper timing and decay are estimates.
The attack uses individual strikes retuned from the supplied Ertingen video.
Each casting adds modeled resonances. Stereo reverb varies between the
square, nave and bell chambers. These are approximations of Milan's acoustics.

Façade and chancel textures by Julian Lupyan, CC0 1.0, used on 3D surfaces.
https://commons.wikimedia.org/wiki/File:Milan_Cathedral,_Fa%C3%A7ade,_2025.jpg
https://commons.wikimedia.org/wiki/File:Chancel_and_Altar_of_Milan_Cathedral.jpg
https://creativecommons.org/publicdomain/zero/1.0/

VALLETTA | St John's Co-Cathedral
Choose St John's Square, Nave, High altar or one of three bell views.
The six southeast and two northwest bells have moving clappers. Clock chimes
use external hammers. Auto and Coronation are simulation patterns. Registers,
timing, geometry and room acoustics are estimates.
Inventory https://towerbells.org/data/MT-VLTSJ.HTM
Ringing https://timesofmalta.com/article/Hobby-has-real-ap-peal-plus-a-very-nice-ring-to-it.524450
Photographic details by Julian Lupyan (CC0), cropped for the 3D surfaces
https://commons.wikimedia.org/wiki/File:Nave_of_St._John%27s_Co-Cathedral.jpg
https://commons.wikimedia.org/wiki/File:Chancel_of_St._John%27s_Co-Cathedral.jpg
https://commons.wikimedia.org/wiki/File:Facade_of_St._John%27s_Co-Cathedral%2C_Valletta%2C_Malta.jpg
Valletta retunes individual stationary strikes and their decays from the
supplied Ertingen video. Each tap starts one recorded voice. The square,
tower and nave use different simulated stereo reverberation. The notes follow
the inventory. The octave choices and acoustic response are illustrative.
Pinto and Carola Francisca share a beam in the model. The exact rack,
clapper travel, mouth diameters and surrounding streets are approximations.
https://www.stjohnscocathedral.com/2025/06/24/new-bell-carola-francisca-cast-for-st-johns-co-cathedral-joining-the-grandmaster-pinto-bell/
https://campaners.com/php/campanes1.php?numer=3370
In the square the visible bell swings to represent activity in its tower.
This is an illustrative animation. The closeups show fixed chime bells
operated by their clappers and separate clock hammers.
