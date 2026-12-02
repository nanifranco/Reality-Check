# Image credits

All demo images are stored locally in `src/assets/demo/` so the presentation works offline.
The "AI-modified" versions were made for this prototype with the scripts in `scripts/assets/`
(OpenCV + NumPy compositing, inpainting and colour blending). No generative AI service was used.

| File(s) | Source | License |
| --- | --- | --- |
| `rainbow_original.jpg`, `rainbow_modified.jpg` (rainbow added) | "Meadow" cube map by Emil Persson (Humus), via the [imageio sample images](https://github.com/imageio/imageio-binaries) | CC BY 3.0 |
| `palace_original.jpg`, `palace_modified.jpg` (flood added) | "Swedish Royal Castle" cube map by Emil Persson (Humus), via [three.js examples](https://github.com/mrdoob/three.js/tree/dev/examples/textures/cube) | CC BY 3.0 |
| `human_snow_park.jpg` | "Park3Med" cube map by Emil Persson (Humus), via three.js examples | CC BY 3.0 |
| `crowd_original.jpg`, `crowd_modified.jpg` (people composited from other frames) | `vtest.avi` from [OpenCV sample data](https://github.com/opencv/opencv/tree/4.x/samples/data) | OpenCV sample data (Apache 2.0 repository) |
| `human_hotel.jpg`, `human_aerial.jpg` | `building.jpg`, `aero3.jpg` from OpenCV sample data | OpenCV sample data (Apache 2.0 repository) |
| `beach_original.jpg`, `beach_modified.jpg` (kites/surfers removed) | `image2.jpg` from [TensorFlow Models test images](https://github.com/tensorflow/models/tree/master/research/object_detection/test_images) | Apache 2.0 repository |
| `human_cat.jpg` | "Chelsea" from the imageio / scikit-image sample images | CC0 |
| `ai_dusk_lake.jpg`, `ai_marble.jpg` | Procedurally generated for this project (`scripts/assets/aiart.py`) | Project license |
| `scam_flyer.jpg`, `psa_card.jpg` | Fictional graphics drawn with Pillow for this project | Project license |
| `deepfake_still.jpg`, `deepfake_template.jpg`, `ryu_portrait.jpg`, `ryu_face.jpg` | Illustrated fictional candidate drawn as SVG for this project (not a real person) | Project license |
| `meme_cat.jpg` | "Chelsea" (CC0, see above) with meme text added | CC0 |
| `meme_rally.jpg` | Made from the crowd pair above | As above |

Humus textures: http://www.humus.name — licensed under Creative Commons Attribution 3.0.

If you replace any of these with your own photos, keep each before/after pair at identical
dimensions and framing so Press to Reveal lines up perfectly.
