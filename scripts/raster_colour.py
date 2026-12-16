import numpy as np


def linear(rgb):
    value = rgb / 255.0
    return np.where(value <= .04045, value / 12.92, ((value + .055) / 1.055) ** 2.4)


def srgb(value):
    value = np.clip(value, 0, 1)
    return np.uint8(np.round(255 * np.where(value <= .0031308, value * 12.92, 1.055 * value ** (1 / 2.4) - .055)))
