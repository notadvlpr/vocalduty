// ============================================================================
// VocalDuty — Custom Cmajor WebView Interface (Bitwig Studio Ready)
// ============================================================================

export default function createPatchView(patchConnection) {
    const state = {
        PWM_Duty: 0.50,
        PD_Mode: 1,
        PD_Amount: 0.40,
        FormantPreserve: 0.75,
        RetuneSpeed: 0.0,
        PitchFlatten: 0.90,
        RootNote: 0,
        ScaleType: 2,
        ConsonantProtect: 0.85,
        ConsonantFreq: 3800.0,
        DryWet: 1.0
    };

    const listeners = [];
    const uiUpdaters = {};

    const root = document.createElement("div");
    root.className = "vd-root";

    const style = document.createElement("style");
    style.textContent = `
        .vd-root {
            box-sizing: border-box;
            width: 100%;
            height: 100%;
            min-width: 840px;
            min-height: 460px;
            padding: 22px 34px 24px 34px;
            background: #141619;
            color: #e6e8ec;
            font-family: "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
            user-select: none;
            -webkit-user-select: none;
            display: flex;
            flex-direction: column;
            justify-content: space-between;
            gap: 18px;
        }
        .vd-root *, .vd-root *::before, .vd-root *::after {
            box-sizing: border-box;
        }

        /* Row 1: Custom SVG Logo + Centered Live PWM Scope */
        .vd-header {
            display: flex;
            align-items: center;
            justify-content: flex-start;
            gap: 56px;
        }
        .vd-logo-wrap {
            display: flex;
            align-items: center;
            flex-shrink: 0;
        }
        .vd-logo-svg {
            height: 26px;
            width: auto;
            display: block;
        }
        .vd-scope-wrap {
            width: 340px;
            height: 36px;
            background: #1b1e23;
            border-radius: 4px;
            position: relative;
            overflow: hidden;
        }
        .vd-scope-canvas {
            width: 100%;
            height: 100%;
            display: block;
        }

        /* Row 2: PD Shape & Scale Lock Controls */
        .vd-top-controls {
            display: flex;
            align-items: flex-end;
            justify-content: flex-start;
            gap: 44px;
        }
        .vd-control-block {
            display: flex;
            flex-direction: column;
            gap: 8px;
        }
        .vd-pitch-row {
            display: flex;
            align-items: center;
            gap: 8px;
        }

        /* Flat Segmented Switch & Key Selector */
        .vd-seg-bar {
            display: flex;
            background: #1b1e23;
            border-radius: 5px;
            padding: 3px;
            gap: 3px;
        }
        .vd-seg-btn {
            border: none;
            background: transparent;
            color: #8c93a0;
            font-size: 11px;
            font-weight: 700;
            letter-spacing: 0.4px;
            padding: 6px 13px;
            border-radius: 4px;
            cursor: pointer;
            transition: background 0.1s, color 0.1s;
        }
        .vd-seg-btn:hover {
            color: #f3f4f6;
        }
        .vd-seg-btn.active {
            background: #ff3b00;
            color: #141619;
        }
        .vd-select {
            background: #1b1e23;
            color: #ff3b00;
            border: none;
            border-radius: 5px;
            padding: 7px 11px;
            font-size: 11px;
            font-weight: 700;
            cursor: pointer;
            outline: none;
        }
        .vd-select:hover {
            background: #23272e;
        }

        /* Row 3: Primary Hero Knobs (3 Left + 1 Right) */
        .vd-hero-row {
            display: flex;
            align-items: center;
            justify-content: flex-start;
            gap: 84px;
        }
        .vd-hero-group {
            display: flex;
            align-items: center;
            gap: 36px;
        }

        /* Row 4: Secondary Fine Knobs (Bottom Left) */
        .vd-bottom-row {
            display: flex;
            align-items: center;
            justify-content: flex-start;
            gap: 32px;
        }

        /* Flat Solid Circle Knob with Dark Cutout Indicator Dot */
        .vd-knob-wrap {
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 8px;
            cursor: ns-resize;
        }
        .vd-knob-wrap.sm {
            gap: 6px;
            min-width: 64px;
        }
        .vd-knob-svg {
            display: block;
            overflow: visible;
        }
        .vd-knob-disc {
            fill: #ff3b00;
            transition: fill 0.1s ease;
        }
        .vd-knob-wrap:hover .vd-knob-disc {
            fill: #ff4d17;
        }
        .vd-knob-dot {
            fill: #141619;
        }
        .vd-knob-meta {
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 2px;
        }
        .vd-label {
            font-size: 10px;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 0.9px;
            color: #8c93a0;
            text-align: center;
        }
        .vd-val {
            font-size: 11px;
            font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
            font-weight: 600;
            color: #e6e8ec;
            text-align: center;
            line-height: 1.2;
        }
    `;
    root.appendChild(style);

    // Send parameter updates to Cmajor host
    function setParam(id, value) {
        state[id] = value;
        patchConnection.sendEventOrValue(id, value);
        if (uiUpdaters[id]) uiUpdaters[id](value);
        drawWaveform();
    }

    // Subscribe to parameter updates from Cmajor / Bitwig
    function bindParam(id, updater) {
        uiUpdaters[id] = updater;
        const listener = (value) => {
            state[id] = value;
            updater(value);
            drawWaveform();
        };
        patchConnection.addParameterListener(id, listener);
        patchConnection.requestParameterValue(id);
        listeners.push({ id, listener });
    }

    // ------------------------------------------------------------------------
    // Row 1: Custom VOCALDUTY Wordmark (Uniform Cap/Baseline + PWM-Pulse "U")
    // ------------------------------------------------------------------------
    const header = document.createElement("div");
    header.className = "vd-header";
    header.innerHTML = `
        <div class="vd-logo-wrap" aria-label="VocalDuty">
            <svg class="vd-logo-svg" viewBox="0 0 232 30" fill="none" xmlns="http://www.w3.org/2000/svg">
                <!-- V -->
                <path d="M2 3.4L9.5 23.2L17 3.4" stroke="#FF3B00" stroke-width="3.2" stroke-linecap="butt" stroke-linejoin="miter"/>
                <!-- O -->
                <circle cx="35" cy="15" r="10" stroke="#FF3B00" stroke-width="3.2"/>
                <!-- C -->
                <path d="M68.5 7.8C66.6 5.9 64.0 5.0 61.0 5.0C55.2 5.0 51.0 9.4 51.0 15.0C51.0 20.6 55.2 25.0 61.0 25.0C64.0 25.0 66.6 24.1 68.5 22.2" stroke="#FF3B00" stroke-width="3.2" stroke-linecap="butt"/>
                <!-- A -->
                <path d="M76 26.6L83.5 6.8L91 26.6M78.6 19.8H88.4" stroke="#FF3B00" stroke-width="3.2" stroke-linecap="butt" stroke-linejoin="miter"/>
                <!-- L -->
                <path d="M101 3.4V25.0H114" stroke="#FF3B00" stroke-width="3.2" stroke-linecap="butt" stroke-linejoin="miter"/>
                <!-- D -->
                <path d="M123 5.0H130.5C136.5 5.0 140.5 9.2 140.5 15.0C140.5 20.8 136.5 25.0 130.5 25.0H123V5.0Z" stroke="#FF3B00" stroke-width="3.2" stroke-linejoin="miter"/>
                <!-- U (Asymmetric Square PWM Pulse) -->
                <path d="M151 3.4V25.0H167.5V5.0H175.5V26.6" stroke="#FF3B00" stroke-width="3.2" stroke-linecap="butt" stroke-linejoin="miter"/>
                <!-- T -->
                <path d="M184 5.0H201M192.5 5.0V26.6" stroke="#FF3B00" stroke-width="3.2" stroke-linecap="butt"/>
                <!-- Y -->
                <path d="M208.5 3.4L216.5 15.2M224.5 3.4L216.5 15.2V26.6" stroke="#FF3B00" stroke-width="3.2" stroke-linecap="butt" stroke-linejoin="miter"/>
            </svg>
        </div>
        <div class="vd-scope-wrap">
            <canvas class="vd-scope-canvas" width="340" height="36"></canvas>
        </div>
    `;
    root.appendChild(header);

    const canvas = header.querySelector(".vd-scope-canvas");
    const ctx = canvas.getContext("2d");

    function distortPhase(phi, mode, amount) {
        if (mode === 1) {
            const k = 0.5 - 0.45 * amount;
            return phi < k ? (0.5 / k) * phi : 0.5 + (0.5 / (1.0 - k)) * (phi - k);
        } else if (mode === 2) {
            const w = 0.5 * (1.0 - 0.92 * amount);
            if (phi < w) return (0.5 / w) * phi;
            if (phi < 0.5) return 0.5;
            if (phi < 0.5 + w) return 0.5 + (0.5 / w) * (phi - 0.5);
            return 0.999999;
        }
        return phi;
    }

    function drawWaveform() {
        const w = canvas.width;
        const h = canvas.height;
        const midY = h * 0.5;

        ctx.clearRect(0, 0, w, h);

        const mode = Math.round(state.PD_Mode);
        const amount = state.PD_Amount;
        const duty = Math.max(0.05, Math.min(0.95, state.PWM_Duty));

        // Duty cycle window highlight
        ctx.fillStyle = "rgba(255, 59, 0, 0.12)";
        ctx.fillRect(0, 0, (w * 0.5) * duty, h);
        ctx.fillRect(w * 0.5, 0, (w * 0.5) * duty, h);

        // Waveform trace
        ctx.strokeStyle = "#ff3b00";
        ctx.lineWidth = 2;
        ctx.beginPath();

        for (let px = 0; px < w; px++) {
            const linearPhi = ((px / w) * 2.0) % 1.0;
            const phiPd = distortPhase(linearPhi, mode, amount);

            let sample = 0.0;
            if (phiPd < duty) {
                const u = phiPd / duty;
                sample = (1.0 - 2.0 * u) * Math.sin(Math.PI * u);
            }

            const y = midY - sample * (h * 0.42);
            if (px === 0) ctx.moveTo(px, y);
            else ctx.lineTo(px, y);
        }
        ctx.stroke();
    }

    // ------------------------------------------------------------------------
    // Flat Solid-Circle Rotary Knob Builder
    // ------------------------------------------------------------------------
    function createFlatKnob({ id, label, min, max, init, size = 88, format }) {
        const isSmall = size < 60;
        const wrap = document.createElement("div");
        wrap.className = "vd-knob-wrap" + (isSmall ? " sm" : "");

        const cx = size / 2;
        const cy = size / 2;
        const discR = size / 2;
        const dotR = isSmall ? 3.4 : 6.0;
        const dotOffset = isSmall ? 8.5 : 15.0;

        const startAngle = -135;
        const endAngle = 135;

        wrap.innerHTML = `
            <svg class="vd-knob-svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
                <circle class="vd-knob-disc" cx="${cx}" cy="${cy}" r="${discR}"></circle>
                <g class="vd-knob-rotor">
                    <circle class="vd-knob-dot" cx="${cx}" cy="${dotOffset}" r="${dotR}"></circle>
                </g>
            </svg>
            <div class="vd-knob-meta">
                <span class="vd-label">${label}</span>
                <span class="vd-val"></span>
            </div>
        `;

        const rotorEl = wrap.querySelector(".vd-knob-rotor");
        const valEl = wrap.querySelector(".vd-val");

        function render(val) {
            const clamped = Math.max(min, Math.min(max, val));
            const norm = (clamped - min) / (max - min);
            const angle = startAngle + norm * (endAngle - startAngle);
            rotorEl.setAttribute("transform", `rotate(${angle.toFixed(1)} ${cx} ${cy})`);
            valEl.textContent = format(clamped);
        }

        let isDragging = false;
        let startY = 0;
        let startVal = init;

        wrap.addEventListener("pointerdown", (e) => {
            isDragging = true;
            startY = e.clientY;
            startVal = state[id];
            wrap.setPointerCapture(e.pointerId);
        });

        wrap.addEventListener("pointermove", (e) => {
            if (!isDragging) return;
            const sensitivity = e.shiftKey ? 0.001 : 0.005;
            const deltaNorm = (startY - e.clientY) * sensitivity;
            const nextVal = Math.max(min, Math.min(max, startVal + deltaNorm * (max - min)));
            setParam(id, nextVal);
        });

        wrap.addEventListener("pointerup", (e) => {
            isDragging = false;
            wrap.releasePointerCapture(e.pointerId);
        });

        wrap.addEventListener("dblclick", () => setParam(id, init));

        wrap.addEventListener("wheel", (e) => {
            e.preventDefault();
            const step = (max - min) * (e.shiftKey ? 0.005 : 0.025);
            const dir = e.deltaY < 0 ? 1 : -1;
            const nextVal = Math.max(min, Math.min(max, state[id] + dir * step));
            setParam(id, nextVal);
        }, { passive: false });

        bindParam(id, render);
        render(init);
        return wrap;
    }

    // ------------------------------------------------------------------------
    // Flat Segmented Switch Builder
    // ------------------------------------------------------------------------
    function createSegmented({ id, options, init }) {
        const bar = document.createElement("div");
        bar.className = "vd-seg-bar";

        const buttons = options.map((opt, idx) => {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "vd-seg-btn";
            btn.textContent = opt;
            btn.addEventListener("click", () => setParam(id, idx));
            bar.appendChild(btn);
            return btn;
        });

        function render(val) {
            const activeIdx = Math.round(val);
            buttons.forEach((b, idx) => b.classList.toggle("active", idx === activeIdx));
        }

        bindParam(id, render);
        render(init);
        return bar;
    }

    // ------------------------------------------------------------------------
    // Row 2: PD Shape & Scale Lock Controls (Above Big Knobs)
    // ------------------------------------------------------------------------
    const topControls = document.createElement("div");
    topControls.className = "vd-top-controls";

    const pdBlock = document.createElement("div");
    pdBlock.className = "vd-control-block";
    pdBlock.innerHTML = `<span class="vd-label" style="text-align:left">PD Shape</span>`;
    pdBlock.appendChild(createSegmented({
        id: "PD_Mode",
        options: ["Off", "Saw", "Square"],
        init: 1
    }));

    const scaleBlock = document.createElement("div");
    scaleBlock.className = "vd-control-block";
    scaleBlock.innerHTML = `<span class="vd-label" style="text-align:left">Scale Lock</span>`;
    const pitchRow = document.createElement("div");
    pitchRow.className = "vd-pitch-row";

    const noteNames = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
    const rootSelect = document.createElement("select");
    rootSelect.className = "vd-select";
    noteNames.forEach((n, idx) => {
        const opt = document.createElement("option");
        opt.value = idx;
        opt.textContent = n;
        rootSelect.appendChild(opt);
    });
    rootSelect.addEventListener("change", () => setParam("RootNote", Number(rootSelect.value)));
    bindParam("RootNote", (v) => { rootSelect.value = String(Math.round(v)); });

    pitchRow.appendChild(rootSelect);
    pitchRow.appendChild(createSegmented({
        id: "ScaleType",
        options: ["Chrom", "Major", "Minor"],
        init: 2
    }));
    scaleBlock.appendChild(pitchRow);

    topControls.appendChild(pdBlock);
    topControls.appendChild(scaleBlock);
    root.appendChild(topControls);

    // ------------------------------------------------------------------------
    // Row 3: Primary Hero Knobs (PWM Duty, PD Amount, Formants + Dry / Wet)
    // ------------------------------------------------------------------------
    const heroRow = document.createElement("div");
    heroRow.className = "vd-hero-row";

    const mainThree = document.createElement("div");
    mainThree.className = "vd-hero-group";

    mainThree.appendChild(createFlatKnob({
        id: "PWM_Duty",
        label: "PWM Duty",
        min: 0.05,
        max: 0.95,
        init: 0.50,
        size: 88,
        format: (v) => `${Math.round(v * 100)}%`
    }));

    mainThree.appendChild(createFlatKnob({
        id: "PD_Amount",
        label: "PD Amount",
        min: 0.0,
        max: 1.0,
        init: 0.40,
        size: 88,
        format: (v) => `${Math.round(v * 100)}%`
    }));

    mainThree.appendChild(createFlatKnob({
        id: "FormantPreserve",
        label: "Formants",
        min: 0.0,
        max: 1.0,
        init: 0.75,
        size: 88,
        format: (v) => `${Math.round(v * 100)}%`
    }));

    const mixGroup = document.createElement("div");
    mixGroup.className = "vd-hero-group";
    mixGroup.appendChild(createFlatKnob({
        id: "DryWet",
        label: "Dry / Wet",
        min: 0.0,
        max: 1.0,
        init: 1.0,
        size: 88,
        format: (v) => `${Math.round(v * 100)}%`
    }));

    heroRow.appendChild(mainThree);
    heroRow.appendChild(mixGroup);
    root.appendChild(heroRow);

    // ------------------------------------------------------------------------
    // Row 4: Secondary Fine Knobs (Bottom Left)
    // ------------------------------------------------------------------------
    const bottomRow = document.createElement("div");
    bottomRow.className = "vd-bottom-row";

    bottomRow.appendChild(createFlatKnob({
        id: "RetuneSpeed",
        label: "Retune",
        min: 0.0,
        max: 100.0,
        init: 0.0,
        size: 42,
        format: (v) => `${v.toFixed(0)} ms`
    }));

    bottomRow.appendChild(createFlatKnob({
        id: "PitchFlatten",
        label: "Flatten",
        min: 0.0,
        max: 1.0,
        init: 0.90,
        size: 42,
        format: (v) => `${Math.round(v * 100)}%`
    }));

    bottomRow.appendChild(createFlatKnob({
        id: "ConsonantProtect",
        label: "Consonant",
        min: 0.0,
        max: 1.0,
        init: 0.85,
        size: 42,
        format: (v) => `${Math.round(v * 100)}%`
    }));

    bottomRow.appendChild(createFlatKnob({
        id: "ConsonantFreq",
        label: "Split Hz",
        min: 2500.0,
        max: 6000.0,
        init: 3800.0,
        size: 42,
        format: (v) => `${(v / 1000).toFixed(1)}k`
    }));

    root.appendChild(bottomRow);

    drawWaveform();
    return root;
}