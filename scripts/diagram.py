#!/usr/bin/env python3
"""Writes docs/architecture.svg: how one outside report moves through Yield. Run: python3 scripts/diagram.py"""
from pathlib import Path
from xml.sax.saxutils import escape

W, H = 1280, 800
FONT = "-apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif"
out = []
add = out.append

def container(x, y, w, h, title, fill="#F7F8F9", stroke="#DCDFE4"):
    add(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="12" fill="{fill}" stroke="{stroke}"/>')
    add(f'<text x="{x + 16}" y="{y + 28}" font-size="13" font-weight="700" fill="#44546F" letter-spacing="0.4">{escape(title.upper())}</text>')

def hfor(lines):
    return 60 + 17 * (len(lines) - 1)

def box(x, y, w, h, title, lines, accent="#0C66E4"):
    h = h or hfor(lines)
    add(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="8" fill="#FFFFFF" stroke="#B3B9C4"/>')
    add(f'<rect x="{x}" y="{y + 10}" width="4" height="{h - 20}" rx="2" fill="{accent}"/>')
    add(f'<text x="{x + 16}" y="{y + 24}" font-size="14.5" font-weight="700" fill="#172B4D">{escape(title)}</text>')
    for i, line in enumerate(lines):
        add(f'<text x="{x + 16}" y="{y + 44 + i * 17}" font-size="12.5" fill="#44546F">{escape(line)}</text>')

def arrow(points, label=None, label_at=None):
    # The head is drawn as a triangle at the last point (markers render differently across viewers).
    (ax, ay), (bx, by) = points[-2], points[-1]
    length = ((bx - ax) ** 2 + (by - ay) ** 2) ** 0.5
    ux, uy = (bx - ax) / length, (by - ay) / length
    size, half = 9, 4.5
    base = (bx - ux * size, by - uy * size)
    left = (base[0] - uy * half, base[1] + ux * half)
    right = (base[0] + uy * half, base[1] - ux * half)
    line = points[:-1] + [base]
    d = "M " + " L ".join(f"{px:.1f} {py:.1f}" for px, py in line)
    add(f'<path d="{d}" fill="none" stroke="#626F86" stroke-width="1.6"/>')
    add(f'<polygon points="{bx:.1f},{by:.1f} {left[0]:.1f},{left[1]:.1f} {right[0]:.1f},{right[1]:.1f}" fill="#626F86"/>')
    if label:
        lx, ly = label_at
        add(f'<text x="{lx}" y="{ly}" font-size="11.5" fill="#626F86" text-anchor="middle">{escape(label)}</text>')

add(f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}" font-family="{FONT}">')
add(f'<rect width="{W}" height="{H}" fill="#FFFFFF"/>')
add('<text x="20" y="36" font-size="20" font-weight="700" fill="#172B4D">Yield: one outside report becomes a confirmed vehicle, filings and an answer</text>')

# Columns
container(20, 60, 230, 700, "Comes in")
container(290, 60, 380, 700, "Yield on Forge, inside Jira", fill="#E9F2FF", stroke="#CCE0FF")
container(710, 60, 300, 700, "People decide")
container(1050, 60, 210, 700, "Goes out")

# Comes in
box(40, 104, 190, 0, "Reports", ["Fire, police, City 311 and", "residents write one sentence:", "JSM portal, email or a", "relayed 311 record."], accent="#6A9A23")
box(40, 619, 190, 0, "Vehicle events", ["The fleet's systems call the", "MCP tool record-vehicle-", "event. (The demo fleet is", "synthetic and labelled.)"], accent="#6A9A23")

# Yield
X2, W2 = 310, 340
box(X2, 104, W2, 0, "Trigger and queue consumer", ["Each new report is read in about 10 seconds"])
box(X2, 190, W2, 0, "Read", ["Forge LLM pulls out the facts in the reporter's", "exact words; code checks every quote; rules", "fill gaps; a local geocoder places the corner,", "address or fire station."], accent="#8270DB")
box(X2, 327, W2, 0, "Match", ["Vehicle events near that place and time,", "ranked, each with its reasons"])
box(X2, 430, W2, 0, "Duties", ["NHTSA, DMV and CPUC rules in code, each", "quoted with its deadline. Never the model."])
box(X2, 533, W2, 0, "Stored on the work item", ["Issue properties, searchable with JQL"])
box(X2, 619, W2, 0, "Rovo agent and MCP server", ["Six actions over the same analysis: explain", "a match, draft a reply, list what is due, find", "reports near a place, record a vehicle event", "(which re-checks the open reports)."], accent="#8270DB")
for y1, y2 in [(164, 190), (301, 327), (404, 430), (507, 533)]:
    arrow([(480, y1), (480, y2 - 2)])

# People decide
X3, W3 = 750, 240
box(X3, 104, W3, 0, "Report panel", ["Confirm the vehicle or rule it", "out, correct a fact, undo any", "step. Each fact shows its", "source."])
box(X3, 241, W3, 0, "Reply", ["Edit the draft and send it as", "a JSM reply."])
box(X3, 344, W3, 0, "Filings", ["One sub-task per duty, with its", "due date and the regulator's CSV."])
box(X3, 447, W3, 0, "Filings page", ["Fill the cells only a person", "can answer, download the", "quarterly files, record the", "regulator's reference."])
box(X3, 619, W3, 0, "Rovo chat", ["Ask the Vehicle report desk", "agent about a report or what", "is due. It asks before it", "confirms anything."], accent="#8270DB")
arrow([(870, 215), (870, 239)])
arrow([(750, 190), (734, 190), (734, 382), (748, 382)])
arrow([(870, 421), (870, 445)])

# Goes out
box(1070, 241, 170, 0, "The reporter", ["Gets an answer with", "what was found."], accent="#6A9A23")
box(1070, 455, 170, 0, "Regulators", ["NHTSA, DMV, CPUC.", "A person submits on", "their portals."], accent="#6A9A23")

# Flows between columns
arrow([(230, 134), (308, 134)])
arrow([(230, 674), (308, 674)])
arrow([(650, 563), (690, 563), (690, 150), (748, 150)])
arrow([(750, 674), (652, 674)])
arrow([(990, 279), (1068, 279)])
arrow([(990, 502), (1068, 502)])

add('<text x="20" y="786" font-size="11" fill="#626F86">The model only reads; rules decide duties; a person confirms the vehicle, creates filings, sends the reply and submits. Yield never files and never controls a vehicle.</text>')
add('</svg>')
Path(__file__).resolve().parent.parent.joinpath('docs/architecture.svg').write_text("\n".join(out) + "\n")
print("wrote docs/architecture.svg")
