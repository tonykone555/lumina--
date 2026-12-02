#!/usr/bin/env python3
"""Build a bounded batch of private YNOT product film drafts."""
import argparse
import hashlib
import json
import re
import shutil
import subprocess
import tempfile
from pathlib import Path
from urllib.parse import urlparse
from urllib.request import build_opener, HTTPRedirectHandler, Request

from PIL import Image, ImageDraw, ImageFont, ImageOps

ROOT = Path(__file__).resolve().parents[1]
DRAFTS = ROOT / ".product-video-drafts"
PUBLISHED = ROOT / "data/product-motion-published.json"
ASSETS = ROOT / "public/product-motion"
W, H, FPS, SECONDS = 720, 1280, 30, 5
LIMIT = 3
MAX_IMAGE = 8 * 1024 * 1024
STYLE = 1

class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):
        return None

def run(*args):
    return subprocess.run(args, check=True, capture_output=True, text=True, timeout=90).stdout

def ffmpeg(*args):
    return run("ffmpeg", "-v", "error", "-y", *args)

def read_json(path):
    return json.loads(path.read_text(encoding="utf-8"))

def write_json(path, items):
    path.write_text(json.dumps(items, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

def source_image(url):
    u = urlparse(url)
    if (u.scheme, u.netloc) != ("https", "cdn.shopify.com") or not u.path.startswith("/s/files/"):
        raise ValueError("Only Shopify CDN product photos are enabled")
    with build_opener(NoRedirect()).open(Request(url, headers={"User-Agent":"YNOT Product Motion"}), timeout=12) as res:
        data = res.read(MAX_IMAGE + 1)
    if len(data) > MAX_IMAGE:
        raise ValueError("Photo exceeds 8 MiB")
    return data

def verify(mp4):
    data = json.loads(run("ffprobe", "-v", "error", "-show_entries",
                          "stream=codec_name,width,height,codec_type:format=duration",
                          "-of", "json", str(mp4)))
    video = next((s for s in data["streams"] if s["codec_type"] == "video"), None)
    if not video or (video["codec_name"],video["width"],video["height"]) != ("h264",W,H):
        raise ValueError("Expected vertical 720p H.264")
    if abs(float(data["format"]["duration"])-SECONDS) > 0.05:
        raise ValueError("Expected a five-second export")

def font(filename, size):
    return ImageFont.truetype(filename, size)

def stage_photo(source, canvas, overlay, clip):
    source.write_bytes(source_image(clip["image"]))
    with Image.open(source) as raw:
        product = ImageOps.exif_transpose(raw).convert("RGB")
    product.thumbnail((610,700), Image.Resampling.LANCZOS)
    im = Image.new("RGB",(W,H),(235,228,214))
    draw = ImageDraw.Draw(im)
    for y in range(H):
        f = y/H
        draw.line((0,y,W,y), fill=tuple(round(a+(b-a)*f) for a,b in zip((245,238,225),(186,172,151))))
    x,y=(W-product.width)//2,(H-product.height)//2-74
    draw.rounded_rectangle((x-8,y-8,x+product.width+8,y+product.height+8),radius=10,fill=(250,247,239))
    im.paste(product,(x,y))
    im.save(canvas)
    title = Image.new("RGBA",(W,H))
    alpha = Image.new("L",(1,H))
    alpha.putdata([0 if y<820 else round(185*((y-820)/459)**1.2) for y in range(H)])
    title.putalpha(alpha.resize(title.size))
    text = ImageDraw.Draw(title)
    def line(label, y, filename, n, fill, max_width=640):
        f=font(filename,n)
        while text.textlength(label,font=f)>max_width and n>12:
            n -= 2
            f=font(filename,n)
        text.text((W//2,y),label,font=f,anchor="mm",fill=fill)
    sans,serif="DejaVuSans.ttf","DejaVuSerif.ttf"
    line("Y N O T   /   H O M E",990,sans,17,"#f7e9d7")
    text.line((335,1020,385,1020),fill="#f7e9d7",width=1)
    line(clip["title"],1068,serif,59,"#fff9ec")
    line(clip["subtitle"].upper(),1136,sans,19,"#f7e9d7")
    title.save(overlay)

def render(clip, imported=None):
    slug=clip["id"]
    mp4=DRAFTS / (slug+".mp4")
    poster=DRAFTS / (slug+".jpg")
    receipt=DRAFTS / (slug+".json")
    if imported is None and clip["kind"]=="flow":
        return False
    version=hashlib.sha256(json.dumps([STYLE,clip],sort_keys=True).encode()).hexdigest()
    if imported is None and mp4.exists() and poster.exists() and receipt.exists() and read_json(receipt).get("version")==version:
        verify(mp4)
        return True
    DRAFTS.mkdir(exist_ok=True)
    with tempfile.TemporaryDirectory(dir=DRAFTS) as tmp:
        tmp=Path(tmp)
        movie,thumb=tmp/"video.mp4",tmp/"poster.jpg"
        if imported is not None:
            ffmpeg("-i",str(imported),"-map","0:v:0","-vf","scale=720:1280:force_original_aspect_ratio=decrease,pad=720:1280:(ow-iw)/2:(oh-ih)/2,setsar=1",
                   "-an","-t",str(SECONDS),"-c:v","libx264","-pix_fmt","yuv420p","-movflags","+faststart",str(movie))
        else:
            canvas,overlay=tmp/"canvas.png",tmp/"title.png"
            stage_photo(tmp/"photo",canvas,overlay,clip)
            graph="[0:v]scale=1440:2560,zoompan=z='1+0.07*on/149':x='iw/2-iw/zoom/2':y='ih/2-ih/zoom/2':d=150:s=720x1280:fps=30[m];[m][1:v]overlay=0:0,setsar=1"
            ffmpeg("-i",str(canvas),"-i",str(overlay),"-filter_complex_threads","1","-filter_complex",graph,
                   "-an","-t",str(SECONDS),"-c:v","libx264","-pix_fmt","yuv420p","-crf","19","-movflags","+faststart",str(movie))
        verify(movie)
        ffmpeg("-ss","1","-i",str(movie),"-frames:v","1","-q:v","3",str(thumb))
        movie.replace(mp4)
        thumb.replace(poster)
        write_json(receipt,{"version":version,"clip":clip})
    return True

def publish_candidate(clip):
    # Local staging only; committing and deploying this diff is a separate release decision.
    movie=DRAFTS / (clip["id"]+".mp4")
    poster=DRAFTS / (clip["id"]+".jpg")
    receipt=read_json(DRAFTS / (clip["id"]+".json"))
    if receipt["clip"] != clip:
        raise ValueError("Queue changed after rendering; regenerate or re-import before staging")
    verify(movie)
    if not poster.is_file():
        raise ValueError("Missing poster")
    ASSETS.mkdir(exist_ok=True)
    shutil.copyfile(movie,ASSETS / movie.name)
    shutil.copyfile(poster,ASSETS / poster.name)
    current=[p for p in read_json(PUBLISHED) if p["id"] != clip["id"] and p["productId"] != clip["productId"]]
    current.append({**{k:v for k,v in clip.items() if k != "image"}, "referenceImage":clip["image"]})
    write_json(PUBLISHED,current)

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    sub=parser.add_subparsers(dest="action",required=True)
    draft=sub.add_parser("draft")
    draft.add_argument("ids",nargs="*")
    attach=sub.add_parser("import-flow")
    attach.add_argument("id")
    attach.add_argument("file",type=Path)
    stage=sub.add_parser("stage")
    stage.add_argument("id")
    args=parser.parse_args()
    clips=read_json(ROOT / "data/product-motion-queue.json")
    by_id={c["id"]:c for c in clips}
    if len(by_id)!=len(clips) or any(not re.fullmatch(r"[a-z0-9][a-z0-9-]{0,63}",c["id"]) or not re.fullmatch(r"gid://shopify/p/[A-Za-z0-9]{1,60}",c["productId"]) or c["kind"] not in {"flow","photo"} for c in clips):
        parser.error("Invalid or duplicate queue entries")
    if args.action=="draft":
        ids=args.ids or [c["id"] for c in clips if c["kind"]=="photo"][:LIMIT]
        if len(set(ids))!=len(ids) or len(ids)>LIMIT or any(i not in by_id for i in ids):
            parser.error("Choose up to three distinct entries from the queue")
        failed=False
        for cid in ids:
            try: print(("Ready: " if render(by_id[cid]) else "Awaiting Flow import: ")+cid,flush=True)
            except Exception as exc:
                print(f"Draft failed: {cid}: {exc}",flush=True)
                failed=True
        if failed: raise SystemExit(1)
    elif args.id not in by_id:
        parser.error("Unknown queue entry")
    elif args.action=="import-flow":
        if by_id[args.id]["kind"]!="flow": parser.error("Choose a Flow queue entry")
        render(by_id[args.id], args.file.resolve(strict=True))
        print("Flow draft imported; not released")
    else:
        publish_candidate(by_id[args.id])
        print("Staged in the local checkout only; review changes before committing.")

if __name__=="__main__":
    main()
