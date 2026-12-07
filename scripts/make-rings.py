from PIL import Image, ImageDraw
import os

SIZE = 64
SS = 8
W = SIZE * SS
base = r"C:\Users\Jie\Projects\raycast-extensions\ai-account-switcher\extension\assets\rings"
GREEN = (48, 209, 88, 255)
YELLOW = (255, 214, 10, 255)
RED = (255, 69, 58, 255)


def color_for(percent):
    if percent >= 50:
        return GREEN
    if percent >= 20:
        return YELLOW
    return RED


def draw_ring(percent, path, color):
    image = Image.new("RGBA", (W, W), (0, 0, 0, 0))
    draw = ImageDraw.Draw(image)
    margin = 5 * SS
    box = (margin, margin, W - margin, W - margin)
    width = 9 * SS
    draw.arc(box, start=-90, end=270, fill=(color[0], color[1], color[2], 55), width=width)
    if percent > 0:
        sweep = min(359.9, 360 * percent / 100)
        draw.arc(box, start=-90, end=-90 + sweep, fill=color, width=width)
    image.resize((SIZE, SIZE), Image.LANCZOS).save(path, "PNG")


for step in range(0, 101, 10):
    draw_ring(step, os.path.join(base, f"ring-{step}.png"), color_for(step))
print("rings regenerated")
