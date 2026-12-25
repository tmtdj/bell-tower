THE BELFRY  |  Three.js browser prototype

Open index.html in a WebGL-enabled browser. Keep the files together. No server required.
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
Rigid groups are batched by material. No physics or sound data is baked.

The two custom hammer models use lower bearings and domed striking faces.
The pivots stay fixed to the left timber sill. A tap during a swing arms
the hammer until the soundbow passes within reach. Only the hammer arm
moves to strike and rebound.
These are original parametric models, not scans of a particular mechanism.

The prime is tuned to approximately 233 Hz (B-flat 3). Clapper level follows both swing energy and contact speed. The direct sound
changes level, brightness and travel time as the mouth turns. Individual
strikes vary in attack and modal balance while retaining the same pitches.

Camera views
Use the dropdown below The Belfry. Choose Tower floor for a view up
the ten-storey shaft, or Mieders church for the full exterior. Spire
frames the upper tower. The reset arrow restores the current view.
The exterior is an original 3D interpretation of the supplied Mieders
photograph. Hidden elevations, landscaping and dimensions are estimated.
The ten-storey interior is a simulation, not a survey of Mieders.
Direct links use ?view=belfry, hammers, wheel, under, floor, outside or spire.
Hammer II favours the low hum while Hammer I emphasizes upper partials.

The outdoor view uses generated scenery textures for the distant valley and
foliage. The church and grounds are modeled in Three.js.
