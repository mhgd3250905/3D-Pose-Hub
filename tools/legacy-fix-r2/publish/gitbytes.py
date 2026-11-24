"""按 git blob 取仓库文件的原字节（2026-11-22，Windows CRLF 检出修复；旧动作修复 r2 发布照抄 tools/legacy-fix-publish/gitbytes.py，只改 ROOT 层数）。

.gitattributes 是 `* text=auto`：Windows（core.autocrlf=true）检出后，没有 `-text` / `eol=lf` 的文本文件在工作区是 CRLF，
直接读工作区字节算出的 SHA-256 与提交里的（以及线上目录里记录的）不同。本发布要核对 / 记录的仓库文件 SHA（配方、文字稿、
base-r2-v23 夹具、dev 指针原字节）一律按 HEAD 里的 blob 原字节算：与检出方式无关，CRLF / LF 两种检出得到同一个值。
不做去 \\r：有的配方 blob 本身就是 CRLF（如 remaining32-r4 的 h-mountain-climber / h-reverse-lunge），线上记录的 SHA 就是含 \\r 的原字节。

blob(path) 还核对工作区文件与 HEAD 的 blob 内容相同（两边都把 CRLF 当 LF 比，只差行尾不算改动），不同就报错：
工作区有未提交的改动时不能拿 HEAD 的字节冒充。只给仓库里提交过的文本 / JSON 文件用；成片、语音等二进制文件不走这里，仍逐字节读文件。
"""
import hashlib, os, subprocess

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", ".."))


class BlobError(Exception):
    pass


def rel(p):
    a = p if os.path.isabs(p) else os.path.join(ROOT, p)
    return os.path.relpath(os.path.abspath(a), ROOT).replace(os.sep, "/")


def blob(p, rev="HEAD"):
    """HEAD:<p> 的 blob 原字节；p 是仓库相对路径或仓库内绝对路径。"""
    r = rel(p)
    s = subprocess.run(["git", "cat-file", "blob", f"{rev}:{r}"], cwd=ROOT, capture_output=True)
    if s.returncode != 0: raise BlobError(f"{r} 不在 {rev} 提交里（没提交？）")
    b = s.stdout
    if rev == "HEAD":
        try:
            with open(os.path.join(ROOT, r), "rb") as f: w = f.read()
        except OSError as e: raise BlobError(f"{r} 读不到工作区文件：{e}")
        if w != b and w.replace(b"\r\n", b"\n") != b.replace(b"\r\n", b"\n"): raise BlobError(f"{r} 工作区与 HEAD 不同（有未提交的改动）")
    return b


def blob_sha(p, rev="HEAD"):
    return hashlib.sha256(blob(p, rev)).hexdigest()
