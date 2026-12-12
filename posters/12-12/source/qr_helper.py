from PIL import Image
import qrcode

def make_qr(url, size, octocat=False):
    qr = qrcode.QRCode(error_correction=qrcode.constants.ERROR_CORRECT_H, border=2)
    qr.add_data(url)
    qr.make()
    im = qr.make_image(fill_color=(16,42,67), back_color="white").convert("RGB").resize((size, size), Image.NEAREST)
    if octocat:
        mark = Image.open("github-mark.png").convert("RGBA")
        logo = int(size * 0.24)
        mark = mark.resize((logo, logo), Image.LANCZOS)
        pad = int(size * 0.28)
        c = size // 2
        im.paste(Image.new("RGB", (pad, pad), "white"), (c - pad//2, c - pad//2))
        im.paste(mark, (c - logo//2, c - logo//2), mark)
    return im
