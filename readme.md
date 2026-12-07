# VocalDuty

An experimental **Pitch-Synchronous Vocal PWM & CZ Phase-Distortion Wave-Shaper** built in [Cmajor](https://cmajor.dev/).

Originally conceived as an attempt to bring synthesizer-style Pulse-Width Modulation (PWM) to vocals, **VocalDuty** extracts glottal excitation cycles via LPC inverse filtering, reshapes them with CZ-style phase distortion and variable duty-cycle gating, and reconstructs the vocal tract formants. Currently better at experimental, glitchy distorted effects as it doesn't sound as musical as i would want. Generated with **Gemini 4 Hydrogen**.

## Features

* **Pitch-Synchronous Vocal PWM & Phase Distortion:** Captures single-cycle glottal excitation grains in real time, applies **Off / Saw / Square** Casio CZ-style phase distortion (`PD Amount`), and modulates pulse width (`PWM Duty` from `5%` to `95%`) with a live waveform scope.
* **YIN Scale-Locked Pitch & LPC Formant Engine:** Tracks vocal pitch (`70–1000 Hz`) with root/scale quantization (`Chromatic`, `Major`, `Minor`), vibrato `Flatten`, and `Retune` slew (`0–100 ms`), paired with a 12th-order LPC analysis/synthesis filter (`Formants`) to preserve or shift vocal character.
* **Unvoiced Consonant Protection:** Splits high frequencies via a 4th-order Linkwitz-Riley crossover (`Split Hz`, `2.5–6.0 kHz`) and blends dry sibilants back in using RMS energy, zero-crossing rate, and periodicity detection (`Consonant`).

## How to Use

1. **Download Cmajor:** Install the Cmajor tools/plugin from [cmajor.dev](https://cmajor.dev/) (or the Cmajor extension in VS Code).
2. **Download the code:** Clone this repository or download and unzip the release files (keep `VocalDuty.cmajorpatch`, `VocalDuty.cmajor`, and `index.js` in the same folder).
3. **Load the patch:** Open `VocalDuty.cmajorpatch` in Cmajor or load it as an audio effect inside the Cmajor plugin in your host/DAW.

## Known Limitations & Notes

* **Experimental / glitchy character:** Rather than clean, traditional vocal PWM, the current DSP behaves much more like an aggressive glottal wave-shaper and glitch processor.
* **Occasional violent chirps:** Rapid pitch-tracking jumps and pitch-synchronous cycle resets can trigger harsh resonant chirps during transitions or unvoiced bursts.
* **Cmajor wrapper format:** Shipped as a raw Cmajor patch rather than a compiled native plugin binary, so standard VST3/CLAP host integration features depend on the Cmajor wrapper (including shared UI window/drag quirks).
* The code is full of typical for AI weird terms, technobabble or general verbosity.

## Roadmap

* Transition to a Hann-windowed STFT spectral analysis and single-cycle vocal wavetable reconstruction engine—eliminating time-domain tracking chirps while enabling cleaner, musical vocal PWM and vocal Hard Sync.
* Export and ship native **VST3** and **CLAP** builds in a future release.
* Add also a sync capability so you can recreate hard sync sound on vocals.
* Making UI more proffesional.

## License

MIT
