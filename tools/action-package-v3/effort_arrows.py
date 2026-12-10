"""Draw the approved effort directions as tapered, anti-aliased arrows."""
from math import ceil, floor, hypot

from PIL import Image, ImageDraw


def squeeze_cycle(cycles):
    phase = cycles % 1.0
    if phase <= .15 or phase >= .90:
        return 1.0
    if phase < .65:
        t = (.65 - phase) / .50
    else:
        t = (phase - .65) / .25
    return t * t * (3 - 2 * t)


def arrow_motion(frames, repeat_seconds=None):
    rest = min(frame["pulse"] for frame in frames)
    peak = max(frame["pulse"] for frame in frames)
    if peak <= rest:
        raise ValueError("Effort arrows need a varying pulse")
    positions = {}
    advance = 0.0
    hold_start = None
    for frame in frames:
        effort = (frame["pulse"] - rest) / (peak - rest)
        if effort <= 0:
            advance, hold_start = 0.0, None
        elif repeat_seconds and effort >= 1 - 1e-6:
            if hold_start is None:
                hold_start = frame["time"]
            advance = squeeze_cycle((frame["time"] - hold_start) / repeat_seconds)
        elif hold_start is None:
            advance = max(advance, effort)
        positions[frame["frame"]] = (effort, advance)
    return positions


def draw_arrows(image, arrows, fill, outline, effort, advance=1.0, travel=.025):
    if effort <= 0:
        return image

    width, height = image.size
    output = image.copy()
    alpha = round(255 * effort)
    for arrow in arrows:
        x0, y0 = arrow["tail"]
        x1, y1 = arrow["tip"]
        vx, vy = (x1 - x0) * width, (y1 - y0) * height
        length = hypot(vx, vy)
        ux, uy = vx / length, vy / length
        head = min(.028 * width, .30 * length)
        offset = (1 - advance) * travel * width
        tip_x, tip_y = x1 * width - offset * ux, y1 * height - offset * uy

        # Build one tapered edge from the tail to the tip, then mirror it.
        edge = [
            (-length, .0007), (-length * .97, .0024), (-length * .64, .0038),
            (-head * 1.08, .0056), (-head * 1.08, .0114),
            (-head, .0134), (-head * .92, .0131), (0, 0),
        ]
        profile = edge + [(along, -across) for along, across in reversed(edge[:-1])]
        points = [(tip_x + a * ux - b * width * uy, tip_y + a * uy + b * width * ux)
                  for a, b in profile]
        left = floor(min(x for x, _ in points)) - 2
        top = floor(min(y for _, y in points)) - 2
        right = ceil(max(x for x, _ in points)) + 2
        bottom = ceil(max(y for _, y in points)) + 2
        size = (right - left, bottom - top)
        scale = 3
        tile = Image.new("RGBA", (scale * size[0], scale * size[1]))
        path = [((x - left) * scale, (y - top) * scale) for x, y in points]
        ImageDraw.Draw(tile).polygon(path, fill=(*fill, alpha), outline=(*outline, alpha),
                                     width=max(1, round(.0014 * width * scale)))
        output.alpha_composite(tile.resize(size, Image.Resampling.LANCZOS), dest=(left, top))
    return output
