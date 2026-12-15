"""Print the local, bilingual speaker cards without third-party assets."""

from browser import ROOT, launch, sync_playwright
import base64, re

with sync_playwright() as pw:
    b = launch(pw)
    p = b.new_page()

    def embed(match):
        file = ROOT / "public" / match.group(1)
        if file.suffix == ".svg":
            # Print the already-local header illustration once at high resolution.
            url = (
                "data:image/svg+xml;base64,"
                + base64.b64encode(file.read_bytes()).decode()
            )
            raster = p.evaluate(
                """async url=>{
              const image = new Image()
              image.src=url
              await image.decode()
              const canvas=document.createElement("canvas")
              canvas.width=1310
              canvas.height=356
              canvas.getContext("2d").drawImage(image,0,0,1310,356)
              return canvas.toDataURL("image/png")
            }""",
                url,
            )
            return "url(" + raster + ")"
        mime = "font/woff2"
        return (
            "url(data:"
            + mime
            + ";base64,"
            + base64.b64encode(file.read_bytes()).decode()
            + ")"
        )

    html = re.sub(
        r"url\('\.\./public/([^']+)'\)",
        embed,
        (ROOT / "docs/presenter.html").read_text(),
    )
    p.set_content(html)
    p.emulate_media(media="print")
    p.evaluate("document.fonts.ready")
    clearances = p.evaluate(
        "Array.from(document.querySelectorAll('section')).map(s=>s.querySelector('footer').getBoundingClientRect().top-s.querySelector('aside').getBoundingClientRect().bottom)"
    )
    print(clearances)
    p.pdf(
        path=ROOT / "docs/Presenter.pdf",
        print_background=True,
        prefer_css_page_size=True,
        tagged=True,
    )
    assert min(clearances) > 4
