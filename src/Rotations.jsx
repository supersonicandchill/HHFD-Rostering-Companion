import React, { useState, useRef } from "react";
import { UNIT_DEFS, unitDef, uid, todayStr, daysBetween, getShiftUnit, fmtDateShort, escapeHtml, sortRoster } from "./lib/core.js";
import { getLogoSync } from "./lib/logo.js";
import { C, Btn, base, SectionTitle, Modal, Confirm } from "./ui.jsx";

// A rotation = one position (e.g. "Ladder 23 Tillerman") cycling through a list of crew entries.
// { id, name, color, stationId, unitId, shiftDays, anchorDate, crew:[{id,label,empId}] }
// Entry #1 is up starting on anchorDate and the next entry takes over every `shiftDays` calendar days.
export const DEFAULT_ROTATIONS = [];
const ROTATION_COLORS = ["#D4860B", "#2B3A52", "#3D7A6F", "#8A5500", "#6B4E9B", "#2F6F63", "#B8740A", "#4C5C78", "#7A3D3D", "#5F6475"];

export function getCrewIndexForDate(rot, date) {
  if (!rot.crew || !rot.crew.length || !rot.anchorDate) return null;
  const days = rot.shiftDays || 3;
  const diff = daysBetween(rot.anchorDate, date);
  if (Number.isNaN(diff)) return null;
  const n = rot.crew.length;
  return ((Math.floor(diff / days) % n) + n) % n;
}
export function getCrewMemberForDate(rot, date) {
  const i = getCrewIndexForDate(rot, date);
  return i === null ? null : rot.crew[i] || null;
}
const addDays = (ds, n) => { const d = new Date(ds + "T12:00:00"); d.setDate(d.getDate() + n); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
const entryName = (m, roster) => (m.label || roster.find((e) => e.id === m.empId)?.name || "—");

// Small read-only strip: who is up today / on the selected day (shown on Today and Planner)
export function DayRotationPanel({ rotations, roster, stations, date }) {
  if (!rotations || !rotations.length) return null;
  const items = rotations.map((rot) => {
    const member = getCrewMemberForDate(rot, date);
    const emp = member?.empId ? roster.find((e) => e.id === member.empId) : null;
    const st = stations?.find((s) => s.id === rot.stationId);
    const ap = st?.units?.find((u) => u.id === rot.unitId);
    return { rot, member, emp, st, ap };
  }).filter((x) => x.member);
  if (!items.length) return null;
  return (
    <div style={{ ...base.card, padding: "10px 14px", marginBottom: 14 }}>
      <div style={{ fontSize: 10, fontWeight: 800, color: C.textMuted, textTransform: "uppercase", letterSpacing: 1.2, marginBottom: 8 }}>
        🔄 Crew rotations · {fmtDateShort(date)}
      </div>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        {items.map(({ rot, member, emp, st, ap }) => (
          <div key={rot.id} style={{ background: C.bg2, border: `1px solid ${C.border}`, borderLeft: `4px solid ${rot.color}`, borderRadius: 8, padding: "6px 10px" }}>
            <div style={{ fontSize: 10, fontWeight: 800, color: C.textSub }}>{rot.name || ap?.label || st?.label}</div>
            <div style={{ fontSize: 13, fontWeight: 800, color: C.text }}>{member.label || emp?.name || "—"}</div>
            {emp && member.label && member.label !== emp.name && <div style={{ fontSize: 10, color: C.textSub }}>{emp.name}</div>}
          </div>
        ))}
      </div>
    </div>
  );
}

function printRotations(rotations, roster, stations, anchor) {
  const w = window.open("", "_blank");
  if (!w) { alert("Print blocked — please allow popups for this page and try again."); return; }
  const logo = getLogoSync();
  const today = todayStr();
  const blocks = rotations.map((rot) => {
    const st = stations.find((s) => s.id === rot.stationId);
    const ap = st?.units?.find((u) => u.id === rot.unitId);
    const n = rot.crew.length;
    const idx = getCrewIndexForDate(rot, today);
    const order = rot.crew.map((m, i) => {
      const emp = roster.find((e) => e.id === m.empId);
      const nm = escapeHtml(m.label || emp?.name || "—");
      const sub = emp && m.label && m.label !== emp.name ? ` (${escapeHtml(emp.name)})` : "";
      return `<span class="chip${i === idx ? " now" : ""}">${i + 1}. ${nm}${sub}${i === idx ? " ◀ now" : ""}</span>`;
    }).join("");
    // upcoming hand-offs: next 2 full cycles, capped at 12 rows
    const rows = [];
    const days = rot.shiftDays || 3;
    const startOffset = ((daysBetween(rot.anchorDate, today) % days) + days) % days;
    let d = addDays(today, -startOffset);
    for (let i = 0; i < Math.min(n * 2, 12); i++) {
      const to = addDays(d, days - 1);
      const m = getCrewMemberForDate(rot, d);
      const emp = m?.empId ? roster.find((e) => e.id === m.empId) : null;
      const su = getShiftUnit(anchor, d);
      rows.push(`<tr><td>${escapeHtml(fmtDateShort(d))}${days > 1 ? " – " + escapeHtml(fmtDateShort(to)) : ""}</td><td>${su ? "Unit " + su : ""}</td><td><b>${escapeHtml(m ? m.label || emp?.name || "—" : "—")}</b>${emp && m?.label && m.label !== emp.name ? " (" + escapeHtml(emp.name) + ")" : ""}</td></tr>`);
      d = addDays(d, days);
    }
    return `<div class="rot"><div class="rh"><span class="bar" style="background:${escapeHtml(rot.color)}"></span><b>${escapeHtml(rot.name)}</b>
      <span class="meta">${escapeHtml(st ? st.label : "")}${ap ? " › " + escapeHtml(ap.label) : ""} · every ${days} day${days !== 1 ? "s" : ""} · full cycle ${n * days} days</span></div>
      <div class="chips">${order}</div>
      <table><thead><tr><th>Dates</th><th>On duty</th><th>Up</th></tr></thead><tbody>${rows.join("")}</tbody></table></div>`;
  }).join("");
  w.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>Crew Rotations</title><style>
    @page{size:letter;margin:.5in}
    body{font-family:Arial,Helvetica,sans-serif;color:#111;background:#fff;margin:0;font-size:10pt}
    .top{display:flex;align-items:center;gap:10px;border-bottom:2px solid #111;padding-bottom:6px;margin-bottom:8px}
    h1{font-size:15pt;margin:0}.sub{font-size:9pt;color:#444}
    .rot{border:1px solid #888;border-radius:4px;padding:6px 8px;margin-bottom:8px;break-inside:avoid}
    .rh{display:flex;align-items:center;gap:8px;margin-bottom:4px}.bar{width:5px;height:16px;display:inline-block}
    .meta{font-size:8.5pt;color:#444;margin-left:auto}
    .chip{display:inline-block;border:1px solid #888;border-radius:3px;padding:1px 6px;margin:0 4px 4px 0;font-size:9pt}
    .chip.now{background:#eee;font-weight:bold;border-color:#111}
    table{width:100%;border-collapse:collapse;font-size:8.5pt}th,td{text-align:left;border-top:1px solid #ccc;padding:1px 4px}th{font-size:8pt;color:#444}
  </style></head><body>
    <div class="top">${logo ? `<img src="${logo}" alt="" style="height:36px;width:36px;object-fit:contain"/>` : ""}
      <div><h1>HHFD Crew Rotations</h1><div class="sub">Printed ${escapeHtml(new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" }))}</div></div></div>
    ${blocks || "<p>No rotations built yet.</p>"}
    <script>window.onload=function(){setTimeout(function(){window.print()},250)}<\/script></body></html>`);
  w.document.close();
}

export function RotationsTab({ roster, stations, rotations, setRotations, anchor }) {
  const [editing, setEditing] = useState(null);
  const [del, setDel] = useState(null);
  const [preview, setPreview] = useState(null);
  const today = todayStr();
  const blank = () => ({ id: uid(), name: "", color: ROTATION_COLORS[rotations.length % ROTATION_COLORS.length], stationId: "", unitId: "", shiftDays: 3, anchorDate: today, crew: [] });
  const save = (rot) => { setRotations(rotations.some((r) => r.id === rot.id) ? rotations.map((r) => (r.id === rot.id ? rot : r)) : [...rotations, rot]); setEditing(null); };

  return (
    <div style={{ padding: 14, maxWidth: 900 }}>
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12, flexWrap: "wrap", marginBottom: 14 }}>
        <SectionTitle sub="Each rotation is one position (like “Ladder 23 Tillerman”) handed from crew to crew on a repeating cycle. Build it by dragging names from the roster. Hand-off every 3 days = one full 24/24/24 cycle; 1 day = every shift day; 7 = weekly.">
          🔄 Crew Rotations
        </SectionTitle>
        <div style={{ display: "flex", gap: 8 }}>
          <Btn onClick={() => printRotations(rotations, roster, stations, anchor)} variant="secondary" disabled={!rotations.length}>🖨 Print</Btn>
          <Btn onClick={() => setEditing(blank())} variant="primary">+ New Rotation</Btn>
        </div>
      </div>

      {!rotations.length && (
        <div style={{ ...base.card, border: `2px dashed ${C.borderHi}`, textAlign: "center", padding: "32px 18px" }}>
          <div style={{ fontSize: 14, fontWeight: 800, color: C.text, marginBottom: 6 }}>No rotations yet</div>
          <div style={{ fontSize: 12, color: C.textSub, maxWidth: 440, margin: "0 auto 16px", lineHeight: 1.6 }}>
            Example: “Ladder 23 Tillerman” with three crews, one per shift, handing off every 3 days.
          </div>
          <Btn onClick={() => setEditing(blank())} variant="primary">Create first rotation</Btn>
        </div>
      )}

      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {rotations.map((rot) => {
          const st = stations.find((s) => s.id === rot.stationId);
          const ap = st?.units?.find((u) => u.id === rot.unitId);
          const idx = getCrewIndexForDate(rot, today);
          const cur = idx === null ? null : rot.crew[idx];
          const open = preview === rot.id;
          const days = [];
          if (open) for (let i = 0; i < Math.min(rot.crew.length * 2 * (rot.shiftDays || 3), 42); i++) {
            const ds = addDays(today, i);
            days.push({ ds, m: getCrewMemberForDate(rot, ds), su: getShiftUnit(anchor, ds), first: i === 0 });
          }
          return (
            <div key={rot.id} style={{ ...base.card, padding: 0, overflow: "hidden", borderLeft: `5px solid ${rot.color}` }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 14px", flexWrap: "wrap" }}>
                <div style={{ flex: 1, minWidth: 160 }}>
                  <div style={{ fontSize: 15, fontWeight: 900, color: C.text }}>{rot.name}</div>
                  <div style={{ fontSize: 11, color: C.textSub, marginTop: 2 }}>
                    {st ? st.label : "Any station"}{ap ? ` › ${ap.label}` : ""} · {rot.crew.length} crew · every {rot.shiftDays} day{rot.shiftDays !== 1 ? "s" : ""}
                  </div>
                </div>
                <div style={{ background: C.bg2, border: `1px solid ${C.border}`, borderRadius: 10, padding: "6px 12px", textAlign: "center" }}>
                  <div style={{ fontSize: 9, fontWeight: 800, color: C.textMuted, textTransform: "uppercase", letterSpacing: 1 }}>Today</div>
                  <div style={{ fontSize: 13, fontWeight: 800, color: C.text }}>{cur ? entryName(cur, roster) : "—"}</div>
                </div>
                <div style={{ display: "flex", gap: 6 }}>
                  <Btn onClick={() => setPreview(open ? null : rot.id)} variant="ghost" size="sm">{open ? "▲ Hide" : "📅 Preview"}</Btn>
                  <Btn onClick={() => setEditing({ ...rot, crew: rot.crew.map((c) => ({ ...c })) })} variant="secondary" size="sm">✎ Edit</Btn>
                  <Btn onClick={() => setDel(rot)} variant="danger" size="sm">✕</Btn>
                </div>
              </div>
              <div style={{ padding: "0 14px 12px", display: "flex", gap: 6, flexWrap: "wrap" }}>
                {rot.crew.map((m, i) => {
                  const emp = roster.find((e) => e.id === m.empId);
                  const on = i === idx;
                  return (
                    <span key={m.id} style={{ background: on ? C.accentDim : C.bg2, border: `1px solid ${on ? C.accent : C.border}`, borderRadius: 8, padding: "4px 10px", fontSize: 12, fontWeight: 700, color: C.text }}>
                      {i + 1}. {m.label || emp?.name || "—"}{emp && m.label && m.label !== emp.name ? <span style={{ color: C.textSub, fontWeight: 600 }}> ({emp.name})</span> : null}{on ? " ◀ now" : ""}
                    </span>
                  );
                })}
              </div>
              {open && (
                <div style={{ borderTop: `1px solid ${C.border}`, padding: "10px 14px" }}>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(100px,1fr))", gap: 4 }}>
                    {days.map(({ ds, m, su, first }) => {
                      const ud = su ? unitDef(su) : null;
                      return (
                        <div key={ds} style={{ background: first ? C.accentDim : C.bg2, border: `1px solid ${first ? C.accent : C.border}`, borderRadius: 7, padding: "4px 7px" }}>
                          <div style={{ fontSize: 9, fontWeight: 700, color: C.textSub }}>
                            {new Date(ds + "T12:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                            {ud && <span style={{ marginLeft: 4, fontWeight: 800, color: ud.text }}>U{su}</span>}
                          </div>
                          <div style={{ fontSize: 11, fontWeight: 700, color: C.text }}>{m ? entryName(m, roster) : "—"}</div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {editing && <RotationEditor rotation={editing} roster={roster} stations={stations} anchor={anchor} onSave={save} onClose={() => setEditing(null)} />}
      {del && <Confirm msg={`Delete rotation “${del.name}”?`} yesLabel="Delete" onYes={() => { setRotations(rotations.filter((r) => r.id !== del.id)); setDel(null); }} onNo={() => setDel(null)} />}
    </div>
  );
}

// Build/edit one rotation. Drag a roster name onto a crew slot (links it), or onto the empty drop zone / tap a name (adds a new crew).
// Drag the ⠿ handle to reorder crews; ▲ ▼ buttons work too (reliable on touch).
function RotationEditor({ rotation, roster, stations, anchor, onSave, onClose }) {
  const [name, setName] = useState(rotation.name);
  const [color, setColor] = useState(rotation.color);
  const [stationId, setStationId] = useState(rotation.stationId || "");
  const [unitId, setUnitId] = useState(rotation.unitId || "");
  const [shiftDays, setShiftDays] = useState(String(rotation.shiftDays || 3));
  const [anchorDate, setAnchorDate] = useState(rotation.anchorDate || todayStr());
  const [crew, setCrew] = useState(rotation.crew.map((c) => ({ ...c })));
  const [q, setQ] = useState("");
  const [over, setOver] = useState(null);
  const drag = useRef(null); // { kind: "emp"|"crew", id }

  const sd = parseInt(shiftDays, 10);
  const valid = name.trim() && crew.length > 0 && sd >= 1 && anchorDate;
  const st = stations.find((s) => s.id === stationId);
  const people = sortRoster(roster).filter((e) => !q || e.name.toLowerCase().includes(q.toLowerCase()));
  const used = new Set(crew.map((c) => c.empId).filter(Boolean));

  const addEmp = (e) => setCrew((p) => [...p, { id: uid(), label: e.name, empId: e.id }]);
  const link = (cid, e) => setCrew((p) => p.map((c) => (c.id === cid ? { ...c, empId: e.id, label: c.label || e.name } : c)));
  const upd = (cid, patch) => setCrew((p) => p.map((c) => (c.id === cid ? { ...c, ...patch } : c)));
  const move = (cid, dir) => setCrew((p) => { const i = p.findIndex((c) => c.id === cid); const j = i + dir; if (i < 0 || j < 0 || j >= p.length) return p; const n = [...p]; [n[i], n[j]] = [n[j], n[i]]; return n; });
  const reorder = (fromId, toId) => setCrew((p) => { const a = p.findIndex((c) => c.id === fromId), b = p.findIndex((c) => c.id === toId); if (a < 0 || b < 0 || a === b) return p; const n = [...p]; const [m] = n.splice(a, 1); n.splice(b, 0, m); return n; });

  const start = (kind, id) => (ev) => { drag.current = { kind, id }; try { ev.dataTransfer.setData("text", id); ev.dataTransfer.effectAllowed = "move"; } catch { /* ignore */ } };
  const stop = () => { drag.current = null; setOver(null); };
  const ok = (ev) => ev.preventDefault();
  const dropOnSlot = (cid) => (ev) => {
    ev.preventDefault(); const d = drag.current; stop(); if (!d) return;
    if (d.kind === "emp") { const e = roster.find((x) => x.id === d.id); if (e) link(cid, e); } else reorder(d.id, cid);
  };
  const dropNew = (ev) => { ev.preventDefault(); const d = drag.current; stop(); if (d?.kind === "emp") { const e = roster.find((x) => x.id === d.id); if (e) addEmp(e); } };

  const todayIdx = valid ? getCrewIndexForDate({ crew, shiftDays: sd, anchorDate }, todayStr()) : null;
  const handleSave = () => valid && onSave({ ...rotation, name: name.trim(), color, stationId, unitId, shiftDays: sd, anchorDate, crew });
  const su = getShiftUnit(anchor, anchorDate);

  return (
    <Modal title={rotation.name ? `Edit: ${rotation.name}` : "New crew rotation"} onClose={onClose} width={860}>
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          <div style={{ flex: "2 1 220px" }}>
            <label style={base.lbl}>Rotation name</label>
            <input style={base.input} value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Ladder 23 Tillerman" />
          </div>
          <div style={{ flex: "1 1 150px" }}>
            <label style={base.lbl}>Station (optional)</label>
            <select style={base.input} value={stationId} onChange={(e) => { setStationId(e.target.value); setUnitId(""); }}>
              <option value="">— Any —</option>
              {stations.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
            </select>
          </div>
          {st && (
            <div style={{ flex: "1 1 150px" }}>
              <label style={base.lbl}>Apparatus (optional)</label>
              <select style={base.input} value={unitId} onChange={(e) => setUnitId(e.target.value)}>
                <option value="">— Any —</option>
                {st.units.map((u) => <option key={u.id} value={u.id}>{u.label}</option>)}
              </select>
            </div>
          )}
        </div>

        <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "flex-end" }}>
          <div>
            <label style={base.lbl}>Hand-off every (days)</label>
            <input style={{ ...base.input, width: 110 }} type="number" min={1} max={30} value={shiftDays} onChange={(e) => setShiftDays(e.target.value)} />
            <div style={{ fontSize: 10, color: C.textSub, marginTop: 3 }}>1 = every shift day · 3 = every full 24/24/24 cycle · 7 = weekly</div>
          </div>
          <div>
            <label style={base.lbl}>Crew #1 starts</label>
            <input type="date" style={{ ...base.input, width: 170 }} value={anchorDate} onChange={(e) => setAnchorDate(e.target.value)} />
            <div style={{ fontSize: 10, color: C.textSub, marginTop: 3 }}>{su ? `That day Unit ${su} is on duty` : "Set the shift calendar to see the unit"}</div>
          </div>
          <div>
            <label style={base.lbl}>Color</label>
            <div style={{ display: "flex", gap: 4, flexWrap: "wrap", maxWidth: 190 }}>
              {ROTATION_COLORS.map((c) => (
                <div key={c} onClick={() => setColor(c)} style={{ width: 22, height: 22, borderRadius: 4, background: c, cursor: "pointer", border: `3px solid ${color === c ? C.text : "transparent"}` }} />
              ))}
            </div>
          </div>
          <div style={{ fontSize: 11, color: C.textSub, flex: 1, minWidth: 140 }}>
            {crew.length > 0 && sd >= 1 ? <>Full cycle: <b>{crew.length * sd} days</b>.</> : "Add crews to see the cycle length."}
          </div>
        </div>

        <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "flex-start" }}>
          {/* Roster source */}
          <div style={{ flex: "1 1 240px", minWidth: 0 }}>
            <label style={base.lbl}>Roster · drag, or tap to add</label>
            <input style={{ ...base.input, marginBottom: 6 }} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name" />
            <div style={{ maxHeight: 340, overflowY: "auto", border: `1px solid ${C.border}`, borderRadius: 8, background: C.bg2, padding: 6, display: "flex", flexDirection: "column", gap: 4 }}>
              {people.map((e) => {
                const ud = e.unit ? unitDef(e.unit) : null;
                return (
                  <div key={e.id} draggable onDragStart={start("emp", e.id)} onDragEnd={stop} onClick={() => addEmp(e)}
                    style={{ background: C.bg1, border: `1px solid ${used.has(e.id) ? C.greenBorder : C.border}`, borderRadius: 7, padding: "6px 9px", cursor: "grab", display: "flex", alignItems: "center", gap: 6, fontSize: 12, fontWeight: 700, color: C.text }}>
                    <span style={{ flex: 1 }}>{e.name}</span>
                    <span style={{ fontSize: 10, color: C.textSub }}>{e.rank}</span>
                    {ud && <span style={{ fontSize: 10, fontWeight: 800, color: ud.text }}>U{e.unit}</span>}
                    {used.has(e.id) && <span style={{ fontSize: 10, color: C.green }}>✓</span>}
                  </div>
                );
              })}
              {!people.length && <div style={{ fontSize: 12, color: C.textMuted, padding: 8 }}>No match</div>}
            </div>
          </div>

          {/* Crew order */}
          <div style={{ flex: "1.4 1 300px", minWidth: 0 }}>
            <label style={base.lbl}>Rotation order · #1 is up first</label>
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              {crew.map((m, i) => {
                const emp = roster.find((e) => e.id === m.empId);
                const hot = over === m.id;
                return (
                  <div key={m.id} onDragEnter={ok} onDragOver={(ev) => { ev.preventDefault(); if (over !== m.id) setOver(m.id); }} onDrop={dropOnSlot(m.id)}
                    onDragLeave={(ev) => { if (!ev.currentTarget.contains(ev.relatedTarget)) setOver(null); }}
                    style={{ background: hot ? C.accentDim : C.bg1, border: `1px solid ${hot ? C.accent : i === todayIdx ? C.teal : C.border}`, borderRadius: 9, padding: "7px 9px", display: "flex", gap: 8, alignItems: "center" }}>
                    <span draggable onDragStart={start("crew", m.id)} onDragEnd={stop} title="Drag to reorder" style={{ cursor: "grab", color: C.textSub, fontSize: 16, padding: "0 2px" }}>⠿</span>
                    <div style={{ display: "flex", flexDirection: "column" }}>
                      <button onClick={() => move(m.id, -1)} disabled={i === 0} style={{ background: "none", border: "none", cursor: "pointer", color: C.textSub, fontSize: 11, padding: 0 }}>▲</button>
                      <button onClick={() => move(m.id, 1)} disabled={i === crew.length - 1} style={{ background: "none", border: "none", cursor: "pointer", color: C.textSub, fontSize: 11, padding: 0 }}>▼</button>
                    </div>
                    <span style={{ fontSize: 12, fontWeight: 900, color: C.textSub, width: 18 }}>{i + 1}</span>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <input style={{ ...base.input, padding: "5px 8px", fontSize: 13 }} value={m.label} onChange={(e) => upd(m.id, { label: e.target.value })} placeholder="Label (e.g. A Crew, or a name)" />
                      <div style={{ fontSize: 10, color: emp ? C.green : C.textMuted, marginTop: 2 }}>
                        {emp ? `Linked: ${emp.name}` : "Drop a roster name here to link (optional)"}
                        {emp && <span onClick={() => upd(m.id, { empId: null })} style={{ marginLeft: 8, color: C.red, cursor: "pointer" }}>unlink</span>}
                        {sd >= 1 && <span style={{ marginLeft: 8 }}>· days {i * sd + 1}–{(i + 1) * sd} of {crew.length * sd}</span>}
                      </div>
                    </div>
                    <Btn onClick={() => setCrew((p) => p.filter((c) => c.id !== m.id))} variant="danger" size="sm">✕</Btn>
                  </div>
                );
              })}
              <div onDragEnter={ok} onDragOver={(ev) => { ev.preventDefault(); if (over !== "new") setOver("new"); }} onDrop={dropNew}
                onDragLeave={() => setOver(null)}
                style={{ border: `2px dashed ${over === "new" ? C.accent : C.borderHi}`, background: over === "new" ? C.accentDim : C.bg2, borderRadius: 9, padding: "14px 8px", textAlign: "center", fontSize: 12, color: C.textSub }}>
                Drop a roster name here to add a crew
                <div style={{ marginTop: 6 }}>
                  <Btn onClick={() => setCrew((p) => [...p, { id: uid(), label: "", empId: null }])} variant="ghost" size="sm">+ Blank crew</Btn>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
          <Btn onClick={onClose} variant="ghost">Cancel</Btn>
          <Btn onClick={handleSave} variant="primary" disabled={!valid}>{rotation.name ? "Save changes" : "Create rotation"}</Btn>
        </div>
      </div>
    </Modal>
  );
}
