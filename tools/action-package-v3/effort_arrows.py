"""Composite a two-sided effort cue into a rendered action package."""
from math import hypot

from PIL import Image, ImageDraw


def draw_arrows(image, arrows, fill, outline, effort):
    if effort <= 0:
        return image
    width, height = image.size
    layer = Image.new("RGBA", image.size)
    draw = ImageDraw.Draw(layer)
    color = (*fill, round(245 * effort))
    border = (*outline, round(255 * effort))
    for arrow in arrows:
        x0, y0 = arrow["tail"]
        x1, y1 = arrow["tip"]
        start = (x0 * width, y0 * height)
        end = (x1 * width, y1 * height)
        length = hypot(end[0] - start[0], end[1] - start[1])
        ux, uy = (end[0] - start[0]) / length, (end[1] - start[1]) / length
        shaft, head, cap = .0065 * width, .014 * width, .018 * width
        offset = (1 - effort) * .012 * width

        def point(along, across):
            return (end[0] + (along - offset) * ux - across * uy,
                    end[1] + (along - offset) * uy + across * ux)

        silhouette = [point(-length, -shaft), point(-cap, -shaft), point(-cap, -head),
                      point(0, 0), point(-cap, head), point(-cap, shaft),
                      point(-length, shaft)]
        draw.polygon(silhouette, fill=color, outline=border, width=max(1, round(.0023 * width)))
    return Image.alpha_composite(image, layer)
