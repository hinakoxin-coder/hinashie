#!/usr/bin/env python3
"""Private home-LAN TikTok save helper; run only while needed. No public exposure."""
import argparse
import html
import ipaddress
import pathlib
import re
import secrets
import shutil
import subprocess
import sys
import tempfile
from http.server import BaseHTTPRequestHandler, HTTPServer
from urllib.parse import parse_qs, urlsplit, urlunsplit

HOSTS = {"tiktok.com", "www.tiktok.com", "m.tiktok.com", "vm.tiktok.com", "vt.tiktok.com"}
NETWORKS = [ipaddress.ip_network(n) for n in ("10.0.0.0/8","172.16.0.0/12","192.168.0.0/16","127.0.0.0/8")]
MAX_FILE = 250 * 1024 * 1024

def private_ip(value):
    try:
        ip = ipaddress.IPv4Address(value)
        return any(ip in n for n in NETWORKS)
    except ValueError:
        return False

def video_url(value):
    try:
        u = urlsplit(value.strip())
        if u.scheme != "https" or u.hostname not in HOSTS or u.username or u.password or u.port not in (None,443):
            return None
        path = u.path
        if not (re.fullmatch(r"/@[^/]+/video/\d+/?",path) or re.fullmatch(r"/t/[\w-]+/?",path) or (u.hostname in ("vm.tiktok.com","vt.tiktok.com") and re.fullmatch(r"/[\w-]+/?",path))):
            return None
        return urlunsplit(("https",u.hostname,path,"",""))
    except (ValueError,AttributeError):
        return None

def page(prefill="",message=""):
    return ("""<!doctype html><html lang="ja"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="referrer" content="no-referrer"><title>手帳・スマホ保存</title><style>
    *{box-sizing:border-box}body{margin:0;background:#eef5f8;color:#203550;font:16px system-ui,sans-serif}main{max-width:500px;margin:24px auto;padding:20px}section{background:#fff;padding:24px;border-radius:22px;box-shadow:0 8px 30px #24466012}h1{font-size:24px;margin:0 0 8px}p{line-height:1.6;font-size:14px;color:#496a80}label{display:block;font-weight:700;margin:17px 0 7px}input:not([type=checkbox]){width:100%;border:1px solid #cbdde8;border-radius:11px;padding:13px;font:inherit}button{width:100%;border:0;border-radius:14px;background:#e6a16a;color:#43260f;font:800 16px system-ui;padding:15px;margin-top:20px}a{color:#376981}.warning{color:#a14443}small{display:block;margin-top:14px;line-height:1.6;color:#527181}</style>
    <main><section><h1>TikTok スマホ保存</h1><p>Windows PCで保存処理し、iPhoneへファイルを返します。</p>"""
    + ('<p class="warning">'+html.escape(message)+'</p>' if message else '')
    + """<form method="post" action="/save"><label for="url">動画の共有URL</label><input type="url" id="url" name="url" required maxlength="1800" value="{PREFILL}"><label for="token">PCに表示された接続コード</label><input type="password" name="token" id="token" required maxlength="64" autocomplete="off"><label><input type="checkbox" name="permission" value="yes" required> 自分の動画または保存許可のある動画です</label><button>保存する</button></form><small>処理中はこのページを閉じずに待ってください。完了後はSafariのダウンロードを確認してください。ご自宅の信頼できるWi-Fi内専用。終了したらPC側でCtrl+C。</small></section></main></html>""").replace("{PREFILL}",html.escape(prefill,quote=True)).encode("utf-8")

def serve(bind,port):
    token=secrets.token_urlsafe(12)
    origin=f"http://{bind}:{port}"
    class Handler(BaseHTTPRequestHandler):
        timeout=30
        def log_message(self,*args):
            pass
        def permitted_network(self):
            return private_ip(self.client_address[0]) and self.headers.get("Host")==f"{bind}:{port}"
        def send_html(self,status,content):
            self.send_response(status)
            self.send_header("Content-Type","text/html; charset=utf-8")
            self.send_header("Content-Length",str(len(content)))
            self.send_header("Cache-Control","no-store")
            self.send_header("Referrer-Policy","no-referrer")
            self.send_header("X-Content-Type-Options","nosniff")
            self.send_header("X-Frame-Options","DENY")
            self.send_header("Content-Security-Policy","default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'")
            self.end_headers()
            self.wfile.write(content)
        def do_GET(self):
            if not self.permitted_network():
                return self.send_error(403)
            req=urlsplit(self.path)
            if req.path!="/":
                return self.send_error(404)
            v=parse_qs(req.query).get("url",[""])[0]
            self.send_html(200,page(video_url(v) or ""))
        def do_POST(self):
            if not self.permitted_network() or self.headers.get("Origin",origin)!=origin or self.path!="/save":
                return self.send_error(403)
            if self.headers.get_content_type()!="application/x-www-form-urlencoded":
                return self.send_error(415)
            try: length=int(self.headers.get("Content-Length","0"))
            except ValueError: return self.send_error(400)
            if length<1 or length>8192:
                return self.send_error(400)
            try: form=parse_qs(self.rfile.read(length).decode("utf-8",errors="replace"),max_num_fields=8)
            except ValueError: return self.send_error(400)
            get=lambda key:form.get(key,[""])[0]
            if not secrets.compare_digest(get("token").encode("utf-8"),token.encode("utf-8")):
                return self.send_html(403,page("","接続コードが一致しません。"))
            url=video_url(get("url"))
            if not url or get("permission")!="yes":
                return self.send_html(400,page(url or "","保存が許可されたTikTok動画URLを入力してください。"))
            try:
                with tempfile.TemporaryDirectory(prefix="handbook-save-") as temp:
                    args=[sys.executable,"-m","yt_dlp","--ignore-config","--no-playlist","--no-cache-dir","--restrict-filenames","--merge-output-format","mp4","--max-filesize","250M","--socket-timeout","20","--retries","1","--no-progress","-P",temp,"-o","video.%(ext)s","--",url]
                    print("Processing a TikTok video...",flush=True)
                    proc=subprocess.run(args,stdin=subprocess.DEVNULL,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL,timeout=180,check=False)
                    files=[p for p in pathlib.Path(temp).iterdir() if p.is_file() and p.suffix.lower() in (".mp4",".webm",".mkv",".mov") and 0<p.stat().st_size<=MAX_FILE]
                    if proc.returncode or len(files)!=1:
                        return self.send_html(422,page(url,"保存できませんでした。投稿の保存権限・公開状態・yt-dlpとFFmpegをご確認ください。"))
                    f=files[0]
                    self.send_response(200)
                    self.send_header("Content-Type","application/octet-stream")
                    self.send_header("Content-Disposition",f'attachment; filename="TikTok-{secrets.token_hex(4)}{f.suffix.lower()}"')
                    self.send_header("Content-Length",str(f.stat().st_size))
                    self.send_header("Cache-Control","no-store")
                    self.send_header("X-Content-Type-Options","nosniff")
                    self.end_headers()
                    with f.open("rb") as src: shutil.copyfileobj(src,self.wfile)
                    print("Download sent.",flush=True)
            except subprocess.TimeoutExpired:
                self.send_html(504,page(url,"処理時間が上限に達しました。"))
            except (BrokenPipeError,ConnectionResetError):
                print("Phone disconnected.",flush=True)
    with HTTPServer((bind,port),Handler) as httpd:
        print(f"Open on iPhone: {origin}\nConnection code: {token}\nUse only on trusted home Wi-Fi. Press Ctrl+C to stop.",flush=True)
        try: httpd.serve_forever()
        except KeyboardInterrupt: pass

def main():
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--bind",required=True,help="PC's explicit private LAN IPv4 address (not 0.0.0.0)")
    ap.add_argument("--port",type=int,default=8765)
    args=ap.parse_args()
    if not private_ip(args.bind) or not 1024<=args.port<=65535:
        ap.error("Specify an explicit private IPv4 address and port 1024–65535.")
    serve(args.bind,args.port)

if __name__=="__main__":
    main()
