"use client";
/**
 * Every control in one page (/controls), in the current palette and theme: a developer
 * reference, so its captions are plain English rather than translated strings.
 */
import { useState } from "react";
import {
  BarChart, Button, Calendar, Checkbox, CircularGauge, ColorPicker, Knob, LinearGauge, LineChart, Notification,
  Progress, Radio, Segmented, Slider, TextField, Toggle, VerticalSlider,
} from ".";
import "./gallery.css";

const ICON = {
  globe: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/></svg>',
  pin: '<svg viewBox="0 0 24 24"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>',
  mail: '<svg viewBox="0 0 24 24"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>',
};
const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

function Card({ title, children, wide }: { title: string; children: React.ReactNode; wide?: boolean }) {
  return (
    <section className={`card gallery-card${wide ? " wide" : ""}`}>
      <h3 className="eyebrow">{title}</h3>
      <div className="gallery-body">{children}</div>
    </section>
  );
}

export function Gallery() {
  const [playing, setPlaying] = useState(true);
  const [text, setText] = useState("");
  const [checks, setChecks] = useState([true, false]);
  const [radio, setRadio] = useState("a");
  const [toggles, setToggles] = useState([true, false]);
  const [period, setPeriod] = useState("week");
  const [h, setH] = useState(60);
  const [range, setRange] = useState<[number, number]>([25, 75]);
  const [v, setV] = useState(42);
  const [knob, setKnob] = useState(42);
  const [day, setDay] = useState(0);
  const [color, setColor] = useState("#3a4160");

  return (
    <div className="gallery">
      <header className="gallery-intro">
        <h1>Controls</h1>
        <p className="muted">All controls from <code>src/controls</code> in the current palette and theme (⚙ menu). This page is a reference: remove it if a project does not need it.</p>
      </header>
      <div className="gallery-grid">
        <Card title="Push button">
          <div className="row">
            <Button label={playing ? "Pause" : "Play"} pressed={playing} onClick={() => setPlaying(!playing)} />
            <Button label="Stop" onClick={() => setPlaying(false)} />
            <Button label="Disabled" disabled />
          </div>
          <div className="row">
            <Button label="Secondary" accent="secondary" pressed />
            <Button icon={ICON.globe} accent="secondary" aria-label="Globe" style={{ "--btn-padding": "10px" } as React.CSSProperties} />
            <Button icon={ICON.pin} aria-label="Location" style={{ "--btn-padding": "10px" } as React.CSSProperties} />
            <Button icon={ICON.mail} aria-label="Mail" disabled style={{ "--btn-padding": "10px" } as React.CSSProperties} />
          </div>
        </Card>

        <Card title="Text field">
          <div className="row grow">
            <TextField caption="Text input" placeholder="Type here…" value={text} onChange={setText} />
            <TextField caption="Disabled" placeholder="Disabled" disabled />
          </div>
          <p className="small muted">Value: {text || "—"}</p>
        </Card>

        <Card title="Segmented control">
          <Segmented value={period} onChange={setPeriod}
            options={[{ key: "day", label: "Day" }, { key: "week", label: "Week" }, { key: "month", label: "Month" }]} />
        </Card>

        <Card title="Checkbox · Radio · Toggle">
          <div className="row">
            {["Checked", "Unchecked"].map((label, i) => (
              <Checkbox key={label} label={label} checked={checks[i]} onChange={(c) => setChecks(checks.map((x, j) => (j === i ? c : x)))} />
            ))}
            <Checkbox label="Disabled" disabled />
          </div>
          <div className="row">
            {["a", "b", "c"].map((k) => <Radio key={k} name="gallery-radio" label={`Option ${k.toUpperCase()}`} checked={radio === k} onChange={() => setRadio(k)} />)}
            <Radio label="Disabled" disabled />
          </div>
          <div className="row">
            {["Wi-Fi", "Bluetooth"].map((label, i) => (
              <Toggle key={label} label={label} checked={toggles[i]} onChange={(c) => setToggles(toggles.map((x, j) => (j === i ? c : x)))} />
            ))}
            <Toggle label="Disabled" disabled />
          </div>
        </Card>

        <Card title="Sliders · Progress">
          <div className="row sliders">
            <VerticalSlider label="Value" mode="value" value={v} onChange={setV} />
            <VerticalSlider label="Progress" value={v} onChange={setV} />
            <VerticalSlider label="Range" mode="range" value={range[0]} value2={range[1]} onChange={(a, b) => setRange([a, b])} />
            <div className="col grow">
              <Slider label="Value" mode="value" value={h} onChange={setH} />
              <Slider label="Progress" value={h} onChange={setH} />
              <Slider label="Range" mode="range" value={range[0]} value2={range[1]} onChange={(a, b) => setRange([a, b])} />
              <Slider label="Step 0.1" min={0} max={2} step={0.1} value={h / 50} onChange={(x) => setH(x * 50)} />
              <Progress label="Progress" value={h} />
            </div>
          </div>
        </Card>

        <Card title="Rotary knob">
          <div className="row center">
            <Knob label="Volume" value={knob} onChange={setKnob} />
            <Knob label="Day" mode="enum" values={DAYS} value={day} onChange={setDay} />
          </div>
        </Card>

        <Card title="Gauges">
          <div className="row center">
            <CircularGauge label="Speed" value={knob} segments={10} />
            <CircularGauge label="RPM" value={h} segments={8} growSegments />
          </div>
          <div className="row center">
            <LinearGauge label="Temp" value={knob} direction="vertical" segments={8} />
            <LinearGauge label="Fuel" value={h} direction="vertical" segments={10} growSegments />
            <LinearGauge label="Level" value={v} segments={12} />
          </div>
        </Card>

        <Card title="Notification bar">
          <div className="col">
            <Notification type="note" title="Note" message="This is an informational note." />
            <Notification type="message" title="Message" message="You have 3 new messages." />
            <Notification type="success" title="Success" message="Your changes have been saved." />
            <Notification type="warning" title="Warning" message="Disk space is running low." />
            <Notification type="error" title="Error" message="Connection to server lost." />
          </div>
        </Card>

        <Card title="Charts" wide>
          <div className="charts">
            <BarChart title="Monthly revenue" data={[42, 58, 35, 72, 65, 88, 54]} labels={["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul"]} />
            <LineChart title="Sessions vs bounces" mode="area"
              data={[[120, 145, 160, 180, 210, 195, 230, 250, 220, 240], [40, 55, 50, 60, 70, 65, 80, 90, 75, 85]]}
              labels={["W1", "W2", "W3", "W4", "W5", "W6", "W7", "W8", "W9", "W10"]} />
            <LineChart title="Daily activity" mode="activity"
              data={[[200, 80, 50, 830, 2120, 2850, 3400, 5200, 3800, 1200, 600, 1800, 4500, 3200, 2500, 800, 250]]}
              labels={["0", "", "", "", "", "12", "", "", "24", "", "", "", "", "12", "", "", "48"]} />
          </div>
        </Card>

        <Card title="Calendar">
          <div className="row center">
            <Calendar />
            <Calendar mode="range" value="2026-05-10" end="2026-05-18" />
          </div>
        </Card>

        <Card title="Color picker">
          <div className="row center">
            <ColorPicker value={color} onChange={setColor} />
            <code>{color}</code>
          </div>
        </Card>
      </div>
    </div>
  );
}
